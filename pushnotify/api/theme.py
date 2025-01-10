import frappe
from frappe import _

@frappe.whitelist()
def update(user, theme):
    if theme not in ["Dark", "Light"]:
        frappe.throw(_("Invalid theme value. Must be 'Dark' or 'Light'."))

    user_doc = frappe.get_doc("User", user)
    user_doc.desk_theme = theme
    user_doc.save()
    return {"message": "Theme updated successfully"}
