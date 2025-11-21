import frappe

def welcome(*args, **kwargs):
    # Define title
    title = "Welcome to PushNotify"

    # Extract the user's name from the session email
    session_user_email = frappe.session.user
    user_name = session_user_email.split("@")[0]

    # Define message with the user's name
    message = (
        f"Hi {user_name}! Welcome to the PushNotify Dashboard, your go-to platform for near real-time notifications "
        "from the ERP Portal. Please note that the notifications displayed here are available for 30 days only. "
        "For the best experience, we recommend installing this Progressive Web App (PWA) on your device. On desktop, "
        "simply click the download icon in your browser’s address bar. On mobile, open your browser menu, select Save & Share, "
        "and then Install. Additionally, ensure that audio permissions are enabled in your browser’s site settings to receive sound alerts."
    )

    # Create a new Push Notify document
    new_doc = frappe.get_doc({
        "doctype": "Push Notify",
        "title": title,
        "message": message,
        "recipients": f'["{session_user_email}"]'
    })



    # Insert the new document into the database
    new_doc.insert(ignore_permissions=True)
