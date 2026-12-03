import pymysql
from pymysql.cursors import DictCursor
from config import Config


def get_connection():
    return pymysql.connect(
        host=Config.DB_HOST, port=Config.DB_PORT, user=Config.DB_USER,
        password=Config.DB_PASSWORD, database=Config.DB_NAME,
        charset="utf8mb4", cursorclass=DictCursor, autocommit=False,
    )


def query(sql, params=(), one=False):
    """Run a SELECT. Always pass values through `params` (never f-strings)."""
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(sql, params)
            return cur.fetchone() if one else list(cur.fetchall())
    finally:
        conn.close()


def execute(sql, params=()):
    """Run INSERT/UPDATE/DELETE. Returns the new row id (for inserts)."""
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(sql, params)
            conn.commit()
            return cur.lastrowid
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
