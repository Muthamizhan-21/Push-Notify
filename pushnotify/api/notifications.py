import frappe
from frappe.utils import format_datetime

@frappe.whitelist()
def get(start=0, limit=20):
    try:
        user_email = frappe.session.user
        start = int(start)
        limit = int(limit)

        # Get total count for "all" notifications
        total_all = frappe.db.count('Push Notify', 
            filters=[['recipients', 'like', '%"all"%']]
        )

        # Get total count for user-specific notifications
        total_specific = frappe.db.count('Push Notify',
            filters=[
                ['recipients', 'like', f'%{user_email}%'],
                ['recipients', 'not like', '%"all"%']
            ]
        )

        # Calculate total available notifications
        total_available = total_all + total_specific

        # Get notifications with "all" recipients
        notifications = frappe.get_list(
            'Push Notify',
            filters=[['recipients', 'like', '%"all"%']],
            fields=['name', 'title', 'message', 'creation', 'redirect_url', 'recipients'],
            order_by='creation desc'
        )

        # Get notifications with specific email
        specific_notifications = frappe.get_list(
            'Push Notify',
            filters=[
                ['recipients', 'like', f'%{user_email}%'],
                ['recipients', 'not like', '%"all"%']
            ],
            fields=['name', 'title', 'message', 'creation', 'redirect_url', 'recipients'],
            order_by='creation desc'
        )

        # Combine and sort all notifications
        all_notifications = notifications + specific_notifications
        all_notifications.sort(key=lambda x: x.get('creation', ''), reverse=True)

        # Remove duplicates while preserving order
        seen = set()
        unique_notifications = []
        for notification in all_notifications:
            if notification.get('name') not in seen:
                seen.add(notification.get('name'))
                unique_notifications.append(notification)

        # Apply pagination
        paginated_notifications = unique_notifications[start:start + limit]

        filtered_notifications = [
            {
                'title': notification.get('title', ''),
                'message': notification.get('message', ''),
                'creation': format_datetime(notification.get('creation'), "yyyy-MM-dd HH:mm"),
                'redirect_url': notification.get('redirect_url', '')
            }
            for notification in paginated_notifications
        ]

        return {
            'session_user_email': user_email,
            'notifications': filtered_notifications,
            'total_count': total_available,
            'has_more': (start + limit) < total_available,
            'next_start': start + limit if (start + limit) < total_available else None
        }

    except Exception as e:
        frappe.log_error(f"Error in notifications.get: {str(e)}")
        return {
            'session_user_email': user_email,
            'notifications': [],
            'total_count': 0,
            'has_more': False,
            'next_start': None,
            'error': str(e)
        }