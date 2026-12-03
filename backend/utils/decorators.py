from functools import wraps
from flask import g, session
from utils.responses import fail


def login_required(fn):
    """Blocks the route unless a user is logged in; sets g.user_id."""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        uid = session.get("user_id")
        if not uid:
            return fail("Please log in to continue.", 401)
        g.user_id = uid
        return fn(*args, **kwargs)
    return wrapper
