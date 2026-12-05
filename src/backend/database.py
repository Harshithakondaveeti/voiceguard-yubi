"""Small SQLite persistence layer."""
import json
import os
import sqlite3
from pathlib import Path
from datetime import datetime, timezone

DB_PATH = os.getenv("VOICEGUARD_DB", str(Path(__file__).resolve().parents[2] / "voiceguard.db"))


def get_connection():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def init_db():
    with get_connection() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS audits (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                conversation_id TEXT NOT NULL,
                transcript TEXT NOT NULL,
                status TEXT NOT NULL,
                violation_count INTEGER NOT NULL,
                violations_json TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)
        conn.execute("CREATE INDEX IF NOT EXISTS idx_audits_created_at ON audits(created_at)")


def save_audit(conversation_id, transcript, result):
    created_at = datetime.now(timezone.utc).isoformat()
    with get_connection() as conn:
        cursor = conn.execute(
            """INSERT INTO audits
            (conversation_id, transcript, status, violation_count, violations_json, created_at)
            VALUES (?, ?, ?, ?, ?, ?)""",
            (conversation_id, transcript, result["status"], result["violation_count"],
             json.dumps(result["violations"]), created_at)
        )
        return cursor.lastrowid, created_at


def list_audits(limit=100):
    with get_connection() as conn:
        rows = conn.execute(
            "SELECT * FROM audits ORDER BY id DESC LIMIT ?", (limit,)
        ).fetchall()
    return [row_to_dict(row, include_transcript=False) for row in rows]


def get_audit(audit_id):
    with get_connection() as conn:
        row = conn.execute("SELECT * FROM audits WHERE id = ?", (audit_id,)).fetchone()
    return row_to_dict(row, include_transcript=True) if row else None


def get_metrics():
    with get_connection() as conn:
        row = conn.execute("""
            SELECT COUNT(*) AS total,
                   SUM(CASE WHEN status = 'PASS' THEN 1 ELSE 0 END) AS passed,
                   SUM(CASE WHEN status = 'FAIL' THEN 1 ELSE 0 END) AS failed,
                   SUM(violation_count) AS violations
            FROM audits
        """).fetchone()
        critical = conn.execute("""
            SELECT COUNT(*) FROM audits, json_each(audits.violations_json)
            WHERE json_extract(json_each.value, '$.severity') = 'CRITICAL'
        """).fetchone()[0]
    total = row["total"] or 0
    passed = row["passed"] or 0
    return {
        "total_audits": total,
        "passed": passed,
        "failed": row["failed"] or 0,
        "total_violations": row["violations"] or 0,
        "critical_violations": critical,
        "compliance_rate": round((passed / total) * 100, 2) if total else 0.0,
    }


def row_to_dict(row, include_transcript=False):
    if row is None:
        return None
    result = {
        "id": row["id"],
        "conversation_id": row["conversation_id"],
        "status": row["status"],
        "violation_count": row["violation_count"],
        "violations": json.loads(row["violations_json"]),
        "created_at": row["created_at"],
    }
    if include_transcript:
        result["transcript"] = row["transcript"]
    return result
