"""
Reusable CRUD factory used by tasks, notes, reminders, inventory, shopping,
appliances and maintenance. Every query is parameterised and filtered by the
logged-in user's id, so one user can never touch another user's rows.
Column names come from the F(...) definitions in our own code, never from users.
"""
from datetime import datetime
from decimal import Decimal, InvalidOperation
from flask import Blueprint, g, request
from database import execute, query
from utils.activity import log_activity
from utils.decorators import login_required
from utils.responses import fail, ok


class F:
    def __init__(self, name, kind="str", required=False, max=255, choices=None,
                 default=None, min=0, fk=None, label=None):
        self.name, self.kind, self.required, self.max = name, kind, required, max
        self.choices, self.default, self.min, self.fk = choices, default, min, fk
        self.label = label or name.replace("_", " ").capitalize()


def clean_value(f, raw, uid):
    if f.kind == "bool":
        if raw is None:
            return False, None
        if isinstance(raw, bool):
            return raw, None
        if str(raw).lower() in ("1", "0", "true", "false"):
            return str(raw).lower() in ("1", "true"), None
        return None, f"{f.label} must be true or false."
    if raw is None or (isinstance(raw, str) and raw.strip() == ""):
        return (None, f"{f.label} is required.") if f.required else (f.default, None)

    if f.kind in ("str", "text"):
        s = str(raw).strip()
        limit = 5000 if f.kind == "text" and f.max == 255 else f.max
        return (s, None) if len(s) <= limit else (None, f"{f.label} is too long (max {limit} characters).")
    if f.kind in ("int", "num"):
        try:
            d = Decimal(str(raw))
        except InvalidOperation:
            return None, f"{f.label} must be a number."
        if d < f.min or d > Decimal("99999999"):
            return None, f"{f.label} must be between {f.min} and 99999999."
        if f.kind == "int":
            return (int(d), None) if d == d.to_integral_value() else (None, f"{f.label} must be a whole number.")
        return d.quantize(Decimal("0.01")), None
    if f.kind == "date":
        try:
            return datetime.strptime(str(raw)[:10], "%Y-%m-%d").date(), None
        except ValueError:
            return None, f"{f.label} must be a valid date (YYYY-MM-DD)."
    if f.kind == "datetime":
        s = str(raw).replace("T", " ")[:19]
        for fmt in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%d %H:%M"):
            try:
                return datetime.strptime(s, fmt), None
            except ValueError:
                pass
        return None, f"{f.label} must be a valid date and time."
    if f.kind == "enum":
        return (raw, None) if raw in f.choices else (None, f"{f.label} must be one of: {', '.join(f.choices)}.")
    if f.kind == "fk":
        try:
            rid = int(raw)
        except (TypeError, ValueError):
            return None, f"{f.label} is invalid."
        row = query(f"SELECT id FROM {f.fk} WHERE id=%s AND user_id=%s", (rid, uid), one=True)
        return (rid, None) if row else (None, f"{f.label} not found.")
    return None, f"Unsupported field {f.name}."


def clean_payload(fields, data, uid, partial):
    values, errors = {}, []
    for f in fields:
        if partial and f.name not in data:
            continue
        v, err = clean_value(f, data.get(f.name), uid)
        if err:
            errors.append(err)
        else:
            values[f.name] = v
    return values, errors


def make_crud(name, table, noun, fields, label, select=None, order="t.id DESC", validate=None):
    bp = Blueprint(name, __name__, url_prefix=f"/api/{name}")
    base = select or f"SELECT t.* FROM {table} t"

    def fetch_one(rid, uid):
        return query(f"{base} WHERE t.id=%s AND t.user_id=%s", (rid, uid), one=True)

    @bp.get("/")
    @login_required
    def list_all():
        rows = query(f"{base} WHERE t.user_id=%s ORDER BY {order}", (g.user_id,))
        return ok(rows)

    @bp.post("/")
    @login_required
    def create():
        data = request.get_json(silent=True)
        if not isinstance(data, dict):
            return fail("Please send the data as JSON.", 400)
        values, errors = clean_payload(fields, data, g.user_id, partial=False)
        if errors:
            return fail(errors[0], 400, errors)
        msg = validate(values) if validate else None
        if msg:
            return fail(msg, 400)
        cols = list(values)
        sql = f"INSERT INTO {table} (user_id, {', '.join(cols)}) VALUES (%s, {', '.join(['%s'] * len(cols))})"
        new_id = execute(sql, [g.user_id, *values.values()])
        log_activity(g.user_id, "added", noun, values.get(label))
        return ok(fetch_one(new_id, g.user_id), f"{noun.capitalize()} added.", 201)

    @bp.put("/<int:rid>")
    @login_required
    def update(rid):
        existing = fetch_one(rid, g.user_id)
        if not existing:
            return fail(f"{noun.capitalize()} not found.", 404)
        data = request.get_json(silent=True)
        if not isinstance(data, dict):
            return fail("Please send the data as JSON.", 400)
        values, errors = clean_payload(fields, data, g.user_id, partial=True)
        if errors:
            return fail(errors[0], 400, errors)
        if not values:
            return fail("Nothing to update.", 400)
        merged = {**existing, **values}
        msg = validate(merged) if validate else None
        if msg:
            return fail(msg, 400)
        sets = ", ".join(f"{c}=%s" for c in values)
        execute(f"UPDATE {table} SET {sets} WHERE id=%s AND user_id=%s", [*values.values(), rid, g.user_id])
        action = "updated"
        for flag in ("is_completed", "is_purchased"):
            if flag in values:
                action = "completed" if values[flag] else "reopened"
        log_activity(g.user_id, action, noun, merged.get(label))
        return ok(fetch_one(rid, g.user_id), f"{noun.capitalize()} saved.")

    @bp.delete("/<int:rid>")
    @login_required
    def remove(rid):
        existing = fetch_one(rid, g.user_id)
        if not existing:
            return fail(f"{noun.capitalize()} not found.", 404)
        execute(f"DELETE FROM {table} WHERE id=%s AND user_id=%s", (rid, g.user_id))
        log_activity(g.user_id, "deleted", noun, existing.get(label))
        return ok(None, f"{noun.capitalize()} deleted.")

    return bp
