import frappe
from datetime import datetime, timedelta
import requests
import os
from pathlib import Path
from dotenv import load_dotenv

def old_docs():
    """
    Delete documents older than 30 days for a specific Doctype.
    """
    doctype = "Push Notify"  # Replace with the name of your Doctype
    days_to_keep = 30  # Number of days to retain documents

    # Calculate the cutoff date
    cutoff_date = datetime.now() - timedelta(days=days_to_keep)

    # Fetch documents older than the cutoff date
    old_documents = frappe.get_all(
        doctype,
        filters={"creation": ["<", cutoff_date]},
        fields=["name"]  # Only fetch the name to delete the document
    )

    # Loop through and delete the documents
    for doc in old_documents:
        try:
            frappe.delete_doc(doctype, doc["name"], force=True)
            frappe.db.commit()  # Commit changes after each deletion
        except Exception as e:
            frappe.logger().error(f"Failed to delete {doctype} with name: {doc['name']}. Error: {e}")

def user(doc, method):
    """
    Triggered when a document in the PushNotify User doctype is deleted.
    Calls the OneSignal API to delete the user associated with the external_id.
    """
    # Load credentials from .env file
    app_path = Path(frappe.get_app_path("pushnotify")).parent
    env_path = app_path / "PushNotify" / ".env"
    if not env_path.exists():
        frappe.throw(f"Could not find .env file at {env_path}")
    load_dotenv(str(env_path))

    external_id = doc.get("external_id")
    if not external_id:
        error_message = "No external_id found in the deleted document."
        frappe.logger().error(error_message)
        frappe.throw(error_message)
        return

    # Get OneSignal credentials from environment variables
    onesignal_app_id = os.getenv("VITE_ONESIGNAL_APP_ID")
    onesignal_api_key = os.getenv("VITE_ONESIGNAL_REST_API_KEY")

    if not onesignal_app_id or not onesignal_api_key:
        error_message = "OneSignal credentials are not properly configured in .env file"
        frappe.logger().error(error_message)
        frappe.throw(error_message)
        return

    # OneSignal API endpoint
    url = f"https://api.onesignal.com/apps/{onesignal_app_id.strip()}/users/by/external_id/{external_id}"

    # Make the API request to delete the user
    headers = {
        "Authorization": f"Basic {onesignal_api_key.strip()}",
        "Content-Type": "application/json"
    }

    try:
        response = requests.delete(url, headers=headers)

        # OneSignal returns 202 for accepted requests
        if response.status_code in [200, 202]:
            frappe.logger().info(f"Successfully processed deletion request for user with external_id: {external_id} from OneSignal.")
        else:
            # Parse and log specific errors from OneSignal response
            try:
                error_details = response.json().get('errors', ['Unknown error'])
            except ValueError:
                error_details = ['Unable to parse error response']
            
            error_message = f"Failed to delete user with external_id: {external_id}. Status Code: {response.status_code}, Errors: {error_details}"
            frappe.logger().error(error_message)
            frappe.throw(error_message)
    except requests.RequestException as e:
        error_message = f"Network error while calling OneSignal API to delete user with external_id: {external_id}. Error: {str(e)}"
        frappe.logger().error(error_message)
        frappe.throw(error_message)
    except Exception as e:
        error_message = f"Unexpected error while calling OneSignal API to delete user with external_id: {external_id}. Error: {str(e)}"
        frappe.logger().error(error_message)
        frappe.throw(error_message)
