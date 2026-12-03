from utils.crud import F, make_crud

bp = make_crud(
    "inventory", "inventory", "product",
    [F("name", required=True, max=120, label="Product name"),
     F("category", max=60, default="General"),
     F("quantity", "num", required=True),
     F("unit", max=20, default="pcs"),
     F("expiry_date", "date", label="Expiry date"),
     F("min_stock", "num", default=0, label="Minimum stock")],
    label="name", order="t.name ASC",
)
