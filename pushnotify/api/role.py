import frappe
from frappe import _

@frappe.whitelist(allow_guest=False)
def check():
    user = frappe.session.user
    email = frappe.get_value("User", user, "email")
    roles = frappe.get_roles(user)
    desk_theme = frappe.get_value("User", user, "desk_theme")

    # Determine the theme to return
    if desk_theme in ["Dark", "Automatic"]:
        theme = "Dark"
    else:
        theme = "Light"

    # Construct the response based on roles
    if any(role in roles for role in ["Department Head", "System Manager", "Administrator"]):
        return {"is_admin": 1, "email": email, "theme": theme}
    elif "Employee" in roles:
        return {"is_user": 1, "email": email, "theme": theme}
    else:
        return {"is_user": 0, "email": email, "theme": theme}