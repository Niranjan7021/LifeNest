import re
import pymysql
from flask import Blueprint, g, request, session
from werkzeug.security import check_password_hash, generate_password_hash
from database import execute, query
from utils.activity import log_activity
from utils.decorators import login_required
from utils.responses import fail, ok

bp = Blueprint("auth", __name__, url_prefix="/api/auth")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def public_user(uid):
    return query("SELECT id, full_name, email, created_at FROM users WHERE id=%s", (uid,), one=True)


@bp.post("/register")
def register():
    d = request.get_json(silent=True) or {}
    name = str(d.get("full_name", "")).strip()
    email = str(d.get("email", "")).strip().lower()
    password, confirm = str(d.get("password", "")), str(d.get("confirm_password", ""))
    if len(name) < 2 or len(name) > 100:
        return fail("Please enter your full name (2-100 characters).")
    if not EMAIL_RE.match(email) or len(email) > 150:
        return fail("Please enter a valid email address.")
    if len(password) < 8 or not re.search(r"[A-Za-z]", password) or not re.search(r"\d", password):
        return fail("Password must be at least 8 characters and contain a letter and a number.")
    if password != confirm:
        return fail("Passwords do not match.")
    if query("SELECT id FROM users WHERE email=%s", (email,), one=True):
        return fail("An account with this email already exists.", 409)
    try:
        uid = execute("INSERT INTO users (full_name, email, password_hash) VALUES (%s, %s, %s)",
                      (name, email, generate_password_hash(password)))
    except pymysql.err.IntegrityError:
        return fail("An account with this email already exists.", 409)
    session.clear()
    session["user_id"] = uid
    session.permanent = True
    log_activity(uid, "joined", "account", "Welcome to LifeNest")
    return ok(public_user(uid), "Account created. Welcome to LifeNest!", 201)


@bp.post("/login")
def login():
    d = request.get_json(silent=True) or {}
    email, password = str(d.get("email", "")).strip().lower(), str(d.get("password", ""))
    if not email or not password:
        return fail("Please enter your email and password.")
    user = query("SELECT id, password_hash FROM users WHERE email=%s", (email,), one=True)
    if not user or not check_password_hash(user["password_hash"], password):
        return fail("Incorrect email or password.", 401)
    session.clear()
    session["user_id"] = user["id"]
    session.permanent = True
    return ok(public_user(user["id"]), "Welcome back!")


@bp.post("/logout")
def logout():
    session.clear()
    return ok(None, "You have been logged out.")


@bp.get("/me")
@login_required
def me():
    user = public_user(g.user_id)
    if not user:
        session.clear()
        return fail("Please log in to continue.", 401)
    return ok(user)
