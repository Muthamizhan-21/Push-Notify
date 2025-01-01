import frappe
from frappe.utils import format_datetime

@frappe.whitelist()
def get(start=0, limit=20):
    
    # Get the current session user's email
    user_email = frappe.session.user
    frappe.logger().debug(f"Session user email: {user_email}")

    # Fetch notifications with database-level filtering and pagination
    notifications = frappe.db.sql(
        """
        SELECT 
            name, title, message, creation, redirect_url, recipients 
        FROM 
            `tabPush Notify` 
        WHERE 
            JSON_CONTAINS(recipients, '"all"') 
            OR JSON_CONTAINS(recipients, %s) 
        ORDER BY 
            creation DESC 
        LIMIT %s OFFSET %s
        """,
        (f'"{user_email}"', limit, start),  # Use parameterized query for safety
        as_dict=True
    )

    frappe.logger().debug(f"Fetched notifications: {notifications}")

    # Prepare the response with formatted data
    filtered_notifications = [
        {
            'title': notification.title,
            'message': notification.message,
            'creation': format_datetime(notification.creation, "yyyy-MM-dd HH:mm"),
            'redirect_url': notification.redirect_url
        }
        for notification in notifications
    ]

    response = {
        'session_user_email': user_email,
        'notifications': filtered_notifications
    }

    frappe.logger().debug(f"Final response: {response}")
    return response