__version__ = '1.0.0'

import frappe 

@frappe.whitelist(allow_guest=True)
def token():
    return frappe.local.session.data.csrf_token
