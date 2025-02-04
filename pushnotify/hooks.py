from . import __version__ as app_version

app_name = "pushnotify"
app_title = "PushNotify"
app_publisher = "Agnikul Cosmos Private Limited"
app_description = "Centralized Push Notification System for Frappe Apps"
app_email = "automationbot@agnikul.in"
app_license = "MIT"


doc_events = {
    "Push Notify": {
        "after_insert": "pushnotify.api.notify.send_notification"
    },
    "PushNotify User": {
        "after_insert": "pushnotify.api.msg.welcome"
    },
    "PushNotify Group": {
        "before_save": "pushnotify.api.group.append"
    },
    "PushNotify User": {
        "on_trash": "pushnotify.api.trash.user"
    }
}


scheduler_events = {
    "cron": {
        "0 23 * * *": [
            "pushnotify.api.trash.old_docs"
        ]
    }
}

website_route_rules = [{'from_route': '/PushNotify/<path:app_path>', 'to_route': 'PushNotify'},]
