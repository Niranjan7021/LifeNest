import pymysql
from pathlib import Path
from pymysql.cursors import DictCursor
from config import Config

# Locate the SSL certificate relative to this Python file
BASE_DIR = Path(__file__).resolve().parent
CA_CERT = BASE_DIR / "certs" / "isrgrootx1.pem"


def get_connection():
    return pymysql.connect(
        host=Config.DB_HOST,
        port=int(Config.DB_PORT),
        user=Config.DB_USER,
        password=Config.DB_PASSWORD,
        database=Config.DB_NAME,
        charset="utf8mb4",
        cursorclass=DictCursor,
        autocommit=False,
        ssl={"ca": str(CA_CERT)},
        ssl_verify_cert=True,
        ssl_verify_identity=True
    )


def query(sql, params=(), one=False):
    """Run a SELECT query."""
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(sql, params)
            return cur.fetchone() if one else list(cur.fetchall())
    finally:
        conn.close()


def execute(sql, params=()):
    """Run INSERT, UPDATE or DELETE queries."""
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
