import frappe
import json
from frappe import _
from frappe.utils import validate_email_address

def validate_recipients(recipients):

    if isinstance(recipients, str) and recipients.lower() == "all":
        return True
    if isinstance(recipients, list):
        for email in recipients:
            if not validate_email_address(email):
                return False
        return True
    return False

@frappe.whitelist()
def create(title, message, recipients, redirect_url=None):

    if not title or not message or not recipients:
        frappe.throw(_("Title, Message, and Recipients are mandatory."))

    # Parse recipients if it's a JSON string
    try:
        if isinstance(recipients, str):
            recipients = json.loads(recipients)
    except json.JSONDecodeError:
        frappe.throw(_("Invalid recipients format. It must be 'all' or a list of email addresses."))

    # Validate recipients
    if not validate_recipients(recipients):
        frappe.throw(_("Recipients must be 'all' or a valid array of email addresses."))

    # Serialize recipients for the JSON field
    recipients_value = "\"all\"" if recipients == "all" else json.dumps(recipients)  # Serialize 'all' as JSON string

    # Create the Push Notify document
    doc = frappe.get_doc({
        "doctype": "Push Notify",
        "title": title,
        "message": message,
        "recipients": recipients_value,  # Store as serialized JSON
        "redirect_url": redirect_url or ""
    })

    # Save the document
    doc.insert(ignore_permissions=True)
    frappe.db.commit()

    return {
        "message": "Push Notify created successfully.",
        "docname": doc.name
    }