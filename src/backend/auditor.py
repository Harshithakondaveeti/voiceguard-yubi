"""Core transcript auditing service."""
from .rules import check_rules


def audit_conversation(transcript: str):
    if not isinstance(transcript, str):
        raise ValueError("Transcript must be text.")
    if not transcript.strip():
        raise ValueError("Transcript cannot be empty.")

    violations = check_rules(transcript)
    return {
        "status": "FAIL" if violations else "PASS",
        "violation_count": len(violations),
        "violations": violations,
    }
