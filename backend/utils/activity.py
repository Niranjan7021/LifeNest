from database import execute


def log_activity(user_id, action, entity, details=None):
    """Writes one line to activity_logs. Never breaks the main request."""
    try:
        execute(
            "INSERT INTO activity_logs (user_id, action, entity, details) VALUES (%s, %s, %s, %s)",
            (user_id, action, entity, (str(details)[:250] if details else None)),
        )
    except Exception as exc:  # noqa: BLE001
        print("activity log failed:", exc)
