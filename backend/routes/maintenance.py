from flask import g
from config import Config
from database import query
from utils.crud import F, make_crud
from utils.decorators import login_required
from utils.responses import ok


def check_dates(row):
    s, n = row.get("service_date"), row.get("next_service_date")
    if s and n and n < s:
        return "Next service date cannot be before the service date."


bp = make_crud(
    "maintenance", "maintenance", "service record",
    [F("appliance_id", "fk", required=True, fk="appliances", label="Appliance"),
     F("service_date", "date", required=True, label="Service date"),
     F("next_service_date", "date", label="Next service date"),
     F("description", "text"),
     F("cost", "num", default=0)],
    label="description",
    select=("SELECT t.*, a.name AS appliance_name FROM maintenance t "
            "JOIN appliances a ON a.id = t.appliance_id"),
    order="t.service_date DESC, t.id DESC", validate=check_dates,
)

# Only the LATEST record of each appliance counts for "next service" alerts.
LATEST = """
SELECT m.id, m.appliance_id, m.service_date, m.next_service_date, a.name AS appliance_name
FROM maintenance m JOIN appliances a ON a.id = m.appliance_id
WHERE m.user_id = %s AND m.next_service_date IS NOT NULL
  AND m.id = (SELECT m2.id FROM maintenance m2 WHERE m2.appliance_id = m.appliance_id
              ORDER BY m2.service_date DESC, m2.id DESC LIMIT 1)
"""


def maintenance_alerts(uid):
    overdue = query(LATEST + " AND m.next_service_date < CURDATE() ORDER BY m.next_service_date", (uid,))
    upcoming = query(
        LATEST + " AND m.next_service_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL %s DAY)"
                 " ORDER BY m.next_service_date", (uid, Config.MAINTENANCE_DAYS))
    warranty = query(
        "SELECT id, name, brand, warranty_expiry FROM appliances WHERE user_id = %s "
        "AND warranty_expiry IS NOT NULL "
        "AND warranty_expiry BETWEEN DATE_SUB(CURDATE(), INTERVAL 30 DAY) AND DATE_ADD(CURDATE(), INTERVAL %s DAY) "
        "ORDER BY warranty_expiry", (uid, Config.WARRANTY_DAYS))
    return {"overdue": overdue, "upcoming": upcoming, "warranty": warranty}


@bp.get("/alerts")
@login_required
def alerts():
    return ok(maintenance_alerts(g.user_id))
