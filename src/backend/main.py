
"""VoiceGuard API with continuous audit ingestion."""

import csv
import io
import json
import time

from pathlib import Path

from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from .auditor import audit_conversation
from .database import (
    init_db,
    save_audit,
    list_audits,
    get_audit,
    get_metrics,
)


app = FastAPI(
    title="VoiceGuard API",
    description=(
        "Explainable policy auditing, invariant verification "
        "and continuous transcript monitoring."
    ),
    version="2.0.0",
)


@app.on_event("startup")
def startup():
    """Initialize the database when the API starts."""
    init_db()


# --------------------------------------------------
# REQUEST MODELS
# --------------------------------------------------

class Conversation(BaseModel):
    conversation_id: str = Field(min_length=1, max_length=120)
    transcript: str = Field(min_length=1, max_length=200_000)


class StreamRequest(BaseModel):
    conversations: list[Conversation]


# --------------------------------------------------
# CORE AUDIT PROCESSING
# --------------------------------------------------

def run_and_store(conversation_id, transcript):
    """Audit a transcript and save the result in SQLite."""

    started = time.perf_counter()

    result = audit_conversation(transcript)

    elapsed_ms = round(
        (time.perf_counter() - started) * 1000, 3
    )

    audit_id, created_at = save_audit(
        conversation_id,
        transcript,
        result,
    )

    return {
        "id": audit_id,
        "conversation_id": conversation_id,
        **result,
        "created_at": created_at,
        "processing_time_ms": elapsed_ms,
    }


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "service": "VoiceGuard",
    }


# --------------------------------------------------
# EXISTING INDIVIDUAL AUDIT
# --------------------------------------------------

@app.post("/api/audit")
def audit(data: Conversation):
    try:
        return run_and_store(
            data.conversation_id,
            data.transcript,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )


# --------------------------------------------------
# NEW: CONTINUOUS AUDIT INGESTION
# --------------------------------------------------

@app.post("/api/audit/ingest")
def ingest_conversation(data: Conversation):
    """
    Receive one incoming conversation event,
    audit it immediately and store its result.
    """

    try:
        result = run_and_store(
            data.conversation_id,
            data.transcript,
        )

        return {
            "message": "Conversation received and audited successfully.",
            "ingestion_status": "PROCESSED",
            "audit_result": result,
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )


# --------------------------------------------------
# NEW: SIMULATED CONTINUOUS STREAM
# --------------------------------------------------

@app.post("/api/audit/simulate-stream")
def simulate_stream(data: StreamRequest):
    """
    Simulate multiple incoming conversation events.

    Each conversation is audited and stored sequentially.
    """

    if not data.conversations:
        raise HTTPException(
            status_code=400,
            detail="At least one conversation is required.",
        )

    if len(data.conversations) > 1000:
        raise HTTPException(
            status_code=400,
            detail="Maximum 1000 conversations per stream.",
        )

    results = []

    for conversation in data.conversations:
        try:
            result = run_and_store(
                conversation.conversation_id,
                conversation.transcript,
            )

            results.append(result)

        except ValueError as exc:
            raise HTTPException(
                status_code=400,
                detail=str(exc),
            )

    failed = sum(
        item["status"] == "FAIL"
        for item in results
    )

    passed = len(results) - failed

    return {
        "stream_status": "COMPLETED",
        "total_received": len(results),
        "total_processed": len(results),
        "passed": passed,
        "failed": failed,
        "results": results,
    }


# --------------------------------------------------
# EXISTING CSV AND JSON BATCH AUDIT
# --------------------------------------------------

@app.post("/api/audit/batch")
async def audit_batch(file: UploadFile = File(...)):

    filename = (file.filename or "").lower()

    if not (
        filename.endswith(".csv")
        or filename.endswith(".json")
    ):
        raise HTTPException(
            status_code=400,
            detail="Upload a .csv or .json file.",
        )

    raw = await file.read()

    if len(raw) > 5_000_000:
        raise HTTPException(
            status_code=413,
            detail="File exceeds the 5 MB limit.",
        )

    try:
        decoded = raw.decode("utf-8-sig")

        if filename.endswith(".csv"):
            records = list(
                csv.DictReader(io.StringIO(decoded))
            )
        else:
            parsed = json.loads(decoded)

            records = (
                parsed
                if isinstance(parsed, list)
                else parsed.get("conversations", [])
            )

        if not isinstance(records, list):
            raise ValueError(
                "JSON must be a list or contain a conversations list."
            )

        if len(records) > 1000:
            raise ValueError(
                "A batch can contain at most 1000 conversations."
            )

        output = []

        for index, item in enumerate(records, start=1):

            if not isinstance(item, dict):
                continue

            transcript = str(
                item.get("transcript", "")
            ).strip()

            if not transcript:
                continue

            conversation_id = str(
                item.get("conversation_id")
                or f"UPLOAD-{index}"
            )

            output.append(
                run_and_store(
                    conversation_id,
                    transcript,
                )
            )

        return {
            "processed": len(output),
            "results": output,
        }

    except (
        UnicodeDecodeError,
        json.JSONDecodeError,
        ValueError,
    ) as exc:

        raise HTTPException(
            status_code=400,
            detail=f"Could not process file: {exc}",
        )


# --------------------------------------------------
# AUDIT HISTORY
# --------------------------------------------------

@app.get("/api/audits")
def audits(limit: int = 100):

    if limit < 1 or limit > 500:
        raise HTTPException(
            status_code=400,
            detail="limit must be between 1 and 500.",
        )

    return {
        "results": list_audits(limit)
    }


# --------------------------------------------------
# SINGLE AUDIT DETAILS
# --------------------------------------------------

@app.get("/api/audits/{audit_id}")
def audit_detail(audit_id: int):

    record = get_audit(audit_id)

    if not record:
        raise HTTPException(
            status_code=404,
            detail="Audit record not found.",
        )

    return record


# --------------------------------------------------
# DASHBOARD METRICS
# --------------------------------------------------

@app.get("/api/metrics")
def metrics():
    return get_metrics()


# --------------------------------------------------
# FRONTEND STATIC FILE HOSTING
# --------------------------------------------------

FRONTEND_DIR = (
    Path(__file__).resolve().parents[2]
    / "frontend_dist"
)

if FRONTEND_DIR.exists():

    app.mount(
        "/assets",
        StaticFiles(directory=FRONTEND_DIR / "assets"),
        name="assets",
    )

    @app.get("/{full_path:path}")
    def frontend(full_path: str):

        requested = FRONTEND_DIR / full_path

        if (
            full_path
            and requested.is_file()
            and FRONTEND_DIR in requested.resolve().parents
        ):
            return FileResponse(requested)

        return FileResponse(
            FRONTEND_DIR / "index.html"
        )
