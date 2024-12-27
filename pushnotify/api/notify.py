import frappe
import json
import requests
import os
from pathlib import Path
from dotenv import load_dotenv

@frappe.whitelist()
def send_notification(doc, method=None):
    
    try:
        # Load credentials from .env file
        app_path = Path(frappe.get_app_path("pushnotify")).parent
        env_path = app_path / "PushNotify" / ".env"
        if not env_path.exists():
            frappe.throw(f"Could not find .env file at {env_path}")
        load_dotenv(str(env_path))
        
        # Get OneSignal credentials from environment variables
        app_id = os.getenv("VITE_ONESIGNAL_APP_ID")
        rest_api_key = os.getenv("VITE_ONESIGNAL_REST_API_KEY")
        safari_web_id = os.getenv("VITE_ONESIGNAL_SAFARI_WEB_ID")
        
        frappe.logger().debug(f"OneSignal Credentials - App ID: {app_id}, Safari Web ID: {safari_web_id}")
        
        if not all([app_id, rest_api_key, safari_web_id]):
            frappe.throw("OneSignal credentials are not properly configured in .env file")
            
        # Prepare headers
        headers = {
            'Authorization': f'Basic {rest_api_key}',
            'Content-Type': 'application/json'
        }
        
        # Prepare payload for web push notifications
        payload = {
            'app_id': app_id,
            'safari_web_id': safari_web_id,
            'contents': {'en': doc.message},
            'headings': {'en': doc.title},
            'data': {
                'created_by': doc.owner,
                'created_at': str(doc.creation),
                'notification_id': frappe.generate_hash(length=10)
            },
            'web_push_topic': 'pushnotify',  # Helps avoid duplicate notifications
            'chrome_web_icon': 'https://onesignal.com/images/notification_logo.png',  # Default icon
            'chrome_web_badge': 'https://onesignal.com/images/notification_logo.png',  # Badge for notifications
            'firefox_icon': 'https://onesignal.com/images/notification_logo.png',  # Firefox icon
            'url': doc.redirect_url if doc.redirect_url else None,  # Default URL when notification is clicked
            'web_buttons': [{  # Buttons for web notifications
                "id": "open",
                "text": "Open",
                "url": doc.redirect_url,
                "icon": "https://onesignal.com/images/notification_logo.png"
            }] if doc.redirect_url else None,
            'ttl': 259200,  # Time to live - 3 Days
            'priority': 10,  # High priority
            'requires_interaction': True,  # Notification stays until user interacts
            'silent': False,  # Enable sound
            'web_push_type': 'Alert',  # Alert type notification
            'web_push_sound': '/assets/pushnotify/notification.mp3'  # Custom notification sound
        }
        
        # Handle recipients
        try:
            recipients = json.loads(doc.recipients) if doc.recipients else None
            if recipients == 'all':
                payload['included_segments'] = ['All']  # Target all web subscribers
            elif isinstance(recipients, list):
                payload['include_aliases'] = {
                    'external_id': recipients
                }
                payload['target_channel'] = 'push'
            else:
                frappe.throw('Invalid recipients format')
        except json.JSONDecodeError:
            frappe.throw('Invalid JSON format in recipients field')
        
        # Send request
        response = requests.post(
            'https://onesignal.com/api/v1/notifications',
            headers=headers,
            json=payload
        )
        
        # Handle response
        if response.status_code == 200:
            response_data = response.json()
            doc.db_set('response_data', response.text)
            
            # Check for warnings about unsubscribed users
            if 'warnings' in response_data and 'invalid_external_user_ids' in response_data['warnings']:
                doc.db_set('status', 'Partial')
                frappe.db.commit()
                return {
                    "success": True,
                    "message": "Push notification sent with warnings: Some recipients have unsubscribed",
                    "warnings": response_data['warnings']
                }
            else:
                doc.db_set('status', 'Sent')
                frappe.db.commit()
                return {"success": True, "message": "Push notification sent successfully"}
        else:
            doc.db_set('status', 'Failed')
            doc.db_set('response_data', response.text)
            frappe.db.commit()
            return {
                "success": False, 
                "message": f'Failed to send notification. Status: {response.status_code}, Response: {response.text}'
            }
            
    except Exception as e:
        if doc:
            doc.db_set('status', 'Failed')
            doc.db_set('response_data', str(e))
            frappe.db.commit()
        return {"success": False, "message": f'Failed to send push notification: {str(e)}'}
