import frappe
from frappe import _

@frappe.whitelist()
def users(start=0, limit=20, query=None):
   
    try:
        start = int(start)
        limit = int(limit)

        # Fetch users based on query if provided, otherwise fetch all users
        employee_users = get_users_with_employee_role(start, limit, query)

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
        frappe.throw(_(f"An error occurred while fetching users: {str(e)}"))

def get_users_with_employee_role(start, limit, query=None):

    filters = {"role": "Employee"}
    if query:
        filters["email"] = ["like", f"%{query}%"]

    return frappe.get_all("User", filters=filters, fields=["email"], start=start, limit=limit)

def get_pushnotify_user_status(email):
    
    pushnotify_user = frappe.get_all("PushNotify User", filters={"external_id": email}, limit=1)
    if pushnotify_user:
        return "Registered"
    return "Not Registered"


@frappe.whitelist()
def groups(start=0, limit=20, query=None):
    
    try:
        start = int(start)
        limit = int(limit)

        # Fetch groups based on query if provided, otherwise fetch all groups
        filters = {}
        if query:
            filters["name"] = ["like", f"%{query}%"]

        groups = frappe.get_all("PushNotify Group", fields=["name"], filters=filters, start=start, limit=limit)
        
        group_names = [group.name for group in groups]
        
        return group_names
    except Exception as e:
        frappe.throw(_(f"An error occurred while fetching groups: {str(e)}"))
