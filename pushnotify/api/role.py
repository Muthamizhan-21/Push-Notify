import frappe
from frappe import _

@frappe.whitelist(allow_guest=True)
def check():
    user = frappe.session.user
    email = frappe.get_value("User", user, "email")
    roles = frappe.get_roles(user)
    
    if any(role in roles for role in ["Department Head", "System Manager", "Administrator"]):
        return {"is_admin": 1, "email": email}
    elif "Employee" in roles:
        return {"is_user": 1, "email": email}
    else:
        return {"is_user": 0, "email": email}