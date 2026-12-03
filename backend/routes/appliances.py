from utils.crud import F, make_crud


def check_dates(row):
    p, w = row.get("purchase_date"), row.get("warranty_expiry")
    if p and w and w < p:
        return "Warranty expiry cannot be before the purchase date."


bp = make_crud(
    "appliances", "appliances", "appliance",
    [F("name", required=True, max=120, label="Appliance name"),
     F("brand", max=80),
     F("purchase_date", "date", label="Purchase date"),
     F("warranty_expiry", "date", label="Warranty expiry"),
     F("location", max=80)],
    label="name", order="t.name ASC", validate=check_dates,
)
