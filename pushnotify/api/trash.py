import frappe
from datetime import datetime, timedelta

def old_docs():
    """
    Delete documents older than 30 days for a specific Doctype.
    """
    doctype = "Push Notify"  # Replace with the name of your Doctype
    days_to_keep = 30  # Number of days to retain documents

    # Calculate the cutoff date
    cutoff_date = datetime.now() - timedelta(days=days_to_keep)

    # Fetch documents older than the cutoff date
    old_documents = frappe.get_all(
        doctype,
        filters={"creation": ["<", cutoff_date]},
        fields=["name"]  # Only fetch the name to delete the document
    )

    # Loop through and delete the documents
    for doc in old_documents:
        try:
            frappe.delete_doc(doctype, doc["name"], force=True)
            frappe.db.commit()  # Commit changes after each deletion
            frappe.logger().info(f"Deleted {doctype} with name: {doc['name']}")
        except Exception as e:
            frappe.logger().error(f"Failed to delete {doctype} with name: {doc['name']}. Error: {e}")
