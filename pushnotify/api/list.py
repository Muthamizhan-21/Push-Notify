import frappe
from frappe import _

@frappe.whitelist(allow_guest=True)
def users(start=0, limit=20):
    try:
        start = int(start)
        limit = int(limit)
        
        # Fetch all users with the "Employee" role
        employee_users = get_users_with_employee_role(start, limit)
        
        # Get the status for each user
        user_status_list = []
        for user in employee_users:
            status = get_pushnotify_user_status(user.email)
            user_status_list.append({
                "email": user.email,
                "status": status
            })
        
        return user_status_list
    except Exception as e:
        frappe.throw(_("An error occurred while fetching users: {0}").format(str(e)))

def get_users_with_employee_role(start, limit):
    return frappe.get_all("User", filters={"role": "Employee"}, fields=["email"], start=start, limit=limit)

def get_pushnotify_user_status(email):
    pushnotify_user = frappe.get_all("PushNotify User", filters={"external_id": email}, limit=1)
    if pushnotify_user:
        return "Registered"
    return "Not Registered"

@frappe.whitelist(allow_guest=True)
def groups(start=0, limit=20):
    try:
        start = int(start)
        limit = int(limit)
        
        # Fetch groups with pagination
        groups = frappe.get_all("PushNotify Group", fields=["name"], start=start, limit=limit)
        
        group_names = [group.name for group in groups]
        
        return group_names
    except Exception as e:
        frappe.throw(_("An error occurred while fetching groups: {0}").format(str(e)))