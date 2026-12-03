from utils.crud import F, make_crud

bp = make_crud(
    "shopping", "shopping_list", "shopping item",
    [F("item_name", required=True, max=120, label="Item name"),
     F("quantity", "num", default=1),
     F("unit", max=20, default="pcs"),
     F("is_purchased", "bool")],
    label="item_name", order="t.is_purchased ASC, t.id DESC",
)
