import frappe
from frappe import _
from frappe.utils import cint

def append_device(user_email, device_type, token):
    
    # Validate required arguments
    if not user_email or not device_type or not token:
        frappe.throw(_("Missing required arguments: user_email, device_type, and token are mandatory."))

    # Try to fetch the `PushNotify User` document
    push_notify_user = frappe.get_doc("PushNotify User", {"external_id": user_email}) if frappe.db.exists("PushNotify User", {"external_id": user_email}) else None

    if not push_notify_user:
        # Create a new document if none exists
        push_notify_user = frappe.get_doc({
            "doctype": "PushNotify User",
            "external_id": user_email,
            "registered_devices": []
        })

    # Check if the `registered_devices` child table exceeds 5 entries
    if len(push_notify_user.registered_devices) >= 5:
        frappe.throw(_("Can't register more than 5 devices. Please unregister any existing device."))

    # Append the new device information to the child table
    push_notify_user.append("registered_devices", {
        "device_type": device_type,
        "token": token
    })

    # Save the document
    push_notify_user.save()

    # Commit changes to the database
    frappe.db.commit()

    return {
        "status": "success",
        "message": "Device successfully registered."
    }

@frappe.whitelist()
def device(user_email, device_type, token):
    
    try:
        response = append_device(user_email, device_type, token)
        return response
    except Exception as e:
        frappe.log_error(frappe.get_traceback(), _("Device Registration Error"))
        return {
            "status": "error",
            "message": str(e)
        }