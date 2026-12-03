from datetime import date, datetime
from decimal import Decimal

import pymysql
from flask import Flask, request
from flask.json.provider import DefaultJSONProvider
from flask_cors import CORS
from werkzeug.exceptions import HTTPException

from config import Config
from database import query
from utils.responses import fail, ok

from routes import appliances, auth, dashboard, inventory, maintenance, notes, reminders, shopping, tasks


class JSONProvider(DefaultJSONProvider):
    """Dates -> ISO text, Decimal -> number (MySQL returns these types)."""
    def default(self, o):
        if isinstance(o, datetime):
            return o.strftime("%Y-%m-%dT%H:%M:%S")
        if isinstance(o, date):
            return o.isoformat()
        if isinstance(o, Decimal):
            return float(o)
        return super().default(o)


def create_app():
    Config.check()
    app = Flask(__name__)
    app.config.from_object(Config)
    app.json = JSONProvider(app)
    app.url_map.strict_slashes = False
    CORS(app, supports_credentials=True, origins=Config.CORS_ORIGINS)

    for module in (auth, dashboard, tasks, notes, reminders, inventory, shopping, appliances, maintenance):
        app.register_blueprint(module.bp)

    @app.before_request
    def require_json_for_writes():
        # Rejecting non-JSON bodies is a simple extra shield against cross-site form posts.
        if request.method in ("POST", "PUT") and request.content_length and not request.is_json:
            return fail("Content-Type must be application/json.", 415)

    @app.get("/api/health")
    def health():
        query("SELECT 1")
        return ok({"status": "running", "database": "connected"})

    @app.errorhandler(pymysql.MySQLError)
    def db_error(exc):
        print("DATABASE ERROR:", exc)
        return fail("Database error. Make sure MySQL is running and backend/.env is correct.", 500)

    @app.errorhandler(HTTPException)
    def http_error(exc):
        return fail(exc.description, exc.code)

    @app.errorhandler(Exception)
    def unexpected(exc):
        print("UNEXPECTED ERROR:", repr(exc))
        return fail("Something went wrong on the server.", 500)

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=Config.DEBUG)
