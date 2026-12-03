from flask import Blueprint, g
from config import Config
from database import query
from routes.maintenance import maintenance_alerts
from utils.decorators import login_required
from utils.responses import ok

bp = Blueprint("dashboard", __name__, url_prefix="/api/dashboard")

STATS_SQL = """
SELECT
 (SELECT COUNT(*) FROM tasks WHERE user_id=%(u)s) AS total_tasks,
 (SELECT COUNT(*) FROM tasks WHERE user_id=%(u)s AND is_completed=1) AS completed_tasks,
 (SELECT COUNT(*) FROM tasks WHERE user_id=%(u)s AND is_completed=0) AS pending_tasks,
 (SELECT COUNT(*) FROM inventory WHERE user_id=%(u)s) AS inventory_items,
 (SELECT COUNT(*) FROM inventory WHERE user_id=%(u)s AND quantity <= min_stock) AS low_stock,
 (SELECT COUNT(*) FROM inventory WHERE user_id=%(u)s AND expiry_date IS NOT NULL AND expiry_date < CURDATE()) AS expired_items,
 (SELECT COUNT(*) FROM inventory WHERE user_id=%(u)s AND expiry_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL %(e)s DAY)) AS expiring_items,
 (SELECT COUNT(*) FROM reminders WHERE user_id=%(u)s AND is_completed=0 AND remind_at >= NOW()) AS upcoming_reminders,
 (SELECT COUNT(*) FROM reminders WHERE user_id=%(u)s AND is_completed=0 AND remind_at < NOW()) AS overdue_reminders,
 (SELECT COUNT(*) FROM appliances WHERE user_id=%(u)s) AS appliances
"""


@bp.get("/")
@login_required
def summary():
    uid = g.user_id
    stats = query(STATS_SQL, {"u": uid, "e": Config.EXPIRY_DAYS}, one=True)
    alerts = maintenance_alerts(uid)
    stats["upcoming_maintenance"] = len(alerts["upcoming"])
    stats["overdue_maintenance"] = len(alerts["overdue"])
    return ok({
        "stats": stats,
        "today_tasks": query(
            "SELECT id, title, priority, due_date FROM tasks WHERE user_id=%s AND is_completed=0 "
            "AND due_date IS NOT NULL AND due_date <= CURDATE() "
            "ORDER BY due_date, FIELD(priority,'High','Medium','Low') LIMIT 6", (uid,)),
        "reminders": query(
            "SELECT id, title, remind_at FROM reminders WHERE user_id=%s AND is_completed=0 "
            "ORDER BY remind_at LIMIT 5", (uid,)),
        "low_stock": query(
            "SELECT id, name, quantity, unit, min_stock FROM inventory WHERE user_id=%s "
            "AND quantity <= min_stock ORDER BY quantity LIMIT 6", (uid,)),
        "expiry": query(
            "SELECT id, name, expiry_date FROM inventory WHERE user_id=%s AND expiry_date IS NOT NULL "
            "AND expiry_date <= DATE_ADD(CURDATE(), INTERVAL %s DAY) ORDER BY expiry_date LIMIT 6",
            (uid, Config.EXPIRY_DAYS)),
        "maintenance": alerts["overdue"][:3] + alerts["upcoming"][:3],
        "warranty": alerts["warranty"][:3],
        "recent": query(
            "SELECT id, action, entity, details, created_at FROM activity_logs WHERE user_id=%s "
            "ORDER BY id DESC LIMIT 8", (uid,)),
    })
