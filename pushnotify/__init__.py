__version__ = '0.0.1'

import frappe 

@frappe.whitelist(allow_guest=True)
def token():
    return frappe.local.session.data.csrf_token