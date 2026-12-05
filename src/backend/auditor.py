
"""Core transcript auditing and invariant verification service."""

from .rules import check_rules
from .invariants import verify_invariants


def audit_conversation(transcript: str):
    if not isinstance(transcript, str):
        raise ValueError("Transcript must be text.")

    if not transcript.strip():
        raise ValueError("Transcript cannot be empty.")

    # Existing policy violation detection
    violations = check_rules(transcript)

    # New invariant verification
    invariant_report = verify_invariants(transcript)

    return {
        "status": "FAIL" if violations else "PASS",
        "violation_count": len(violations),
        "violations": violations,
        "invariant_report": invariant_report,
    }
