from utils.crud import F, make_crud

bp = make_crud(
    "notes", "notes", "note",
    [F("title", required=True, max=150), F("content", "text", required=True)],
    label="title", order="t.updated_at DESC, t.id DESC",
)
