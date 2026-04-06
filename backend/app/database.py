"""Database connection pool + tenant context."""
import psycopg2
from psycopg2 import pool
from contextlib import contextmanager
from .config import settings

_pool = None


def get_pool():
    global _pool
    if _pool is None:
        _pool = pool.ThreadedConnectionPool(
            minconn=2,
            maxconn=20,
            dsn=settings.DATABASE_URL,
        )
    return _pool


@contextmanager
def get_db(tenant_id: int | None = None):
    """Get a DB connection. If tenant_id is set, activates RLS context."""
    p = get_pool()
    conn = p.getconn()
    try:
        conn.autocommit = False
        cur = conn.cursor()
        if tenant_id is not None:
            cur.execute("SET LOCAL app.current_tenant_id = %s", (str(tenant_id),))
        yield conn, cur
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        if cur:
            cur.close()
        p.putconn(conn)


def query_one(sql: str, params: tuple = (), tenant_id: int | None = None) -> dict | None:
    with get_db(tenant_id) as (conn, cur):
        cur.execute(sql, params)
        if cur.description is None:
            return None
        cols = [d[0] for d in cur.description]
        row = cur.fetchone()
        return dict(zip(cols, row)) if row else None


def query_all(sql: str, params: tuple = (), tenant_id: int | None = None) -> list[dict]:
    with get_db(tenant_id) as (conn, cur):
        cur.execute(sql, params)
        if cur.description is None:
            return []
        cols = [d[0] for d in cur.description]
        return [dict(zip(cols, row)) for row in cur.fetchall()]


def execute(sql: str, params: tuple = (), tenant_id: int | None = None):
    with get_db(tenant_id) as (conn, cur):
        cur.execute(sql, params)
        if cur.description:
            cols = [d[0] for d in cur.description]
            return [dict(zip(cols, row)) for row in cur.fetchall()]
        return None
