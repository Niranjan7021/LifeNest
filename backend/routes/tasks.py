from utils.crud import F, make_crud

bp = make_crud(
    "tasks", "tasks", "task",
    [F("title", required=True, max=150),
     F("description", "text"),
     F("due_date", "date", label="Due date"),
     F("priority", "enum", choices=["Low", "Medium", "High"], default="Medium"),
     F("is_completed", "bool")],
    label="title",
    order="t.is_completed ASC, t.due_date IS NULL, t.due_date ASC, t.id DESC",
)
