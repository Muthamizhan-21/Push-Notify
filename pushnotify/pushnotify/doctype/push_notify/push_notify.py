# Copyright (c) 2024, Agnikul Cosmos Private Limited and contributors
# For license information, please see license.txt

import frappe
from frappe.model.document import Document

class PushNotify(Document):
    def validate(self):
        """Validate required fields before saving"""
        if not self.title:
            frappe.throw("Title is required for the notification")
        if not self.message:
            frappe.throw("Message content is required for the notification")
        if not self.recipients:
            frappe.throw("Recipients must be specified")
