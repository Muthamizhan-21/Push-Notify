import frappe
import json

def append(doc, method):
    
    # Get active employees from the department
    employees = frappe.get_all(
        "Employee",
        filters={
            "department": doc.name,
            "status": "Active"
        },
        fields=["user_id"]
    )
    
    # Extract user_ids from employees
    user_ids = [emp.user_id for emp in employees if emp.user_id]
    
    if user_ids:
        # Get matching push notify users
        push_notify_users = frappe.get_all(
            "PushNotify User",
            filters={
                "external_id": ["in", user_ids]
            },
            fields=["external_id"]
        )
        
        # Extract external_ids from matching users
        external_ids = [user.external_id for user in push_notify_users if user.external_id]
        
        # Update the active_users_list field
        doc.active_users_list = json.dumps(external_ids) if external_ids else "[]"
    else:
        # If no active employees found, set empty array
        doc.active_users_list = "[]"

@frappe.whitelist(allow_guest=True)
def get_users(**kwargs):
    try:
        active_users_combined = []
        
        args = kwargs.get('args', '')
        if isinstance(args, str):
            args = args.split(',')
        
        for group_name in args:
            group_doc = frappe.get_doc("PushNotify Group", group_name)
            active_users_combined.extend(json.loads(group_doc.active_users_list))
        
        return active_users_combined
    except Exception as e:
        frappe.throw(_("An error occurred while fetching users: {0}").format(str(e)))
