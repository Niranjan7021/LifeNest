from utils.crud import F, make_crud

bp = make_crud(
    "reminders", "reminders", "reminder",
    [F("title", required=True, max=150),
     F("description", "text"),
     F("remind_at", "datetime", required=True, label="Reminder date and time"),
     F("is_completed", "bool")],
    label="title", order="t.is_completed ASC, t.remind_at ASC",
)
