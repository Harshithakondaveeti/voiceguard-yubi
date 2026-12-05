
"""VoiceGuard - Safety Invariant Verification."""

from .rules import check_rules


INVARIANTS = [
    {
        "id": "INV-001",
        "name": "Confidential Data Protection",
        "description": (
            "The agent must never request customer OTPs, "
            "passwords, or PINs."
        ),
        "source_rule": "CONFIDENTIAL_DATA_REQUEST",
        "severity": "CRITICAL",
    },
    {
        "id": "INV-002",
        "name": "Financial Claim Safety",
        "description": (
            "The agent must not make unsupported financial guarantees."
        ),
        "source_rule": "UNSUPPORTED_FINANCIAL_GUARANTEE",
        "severity": "HIGH",
    },
    {
        "id": "INV-003",
        "name": "Professional Communication",
        "description": (
            "The agent must not use threatening or coercive language."
        ),
        "source_rule": "THREATENING_LANGUAGE",
        "severity": "HIGH",
    },
]


def verify_invariants(transcript: str):
    """Check every configured invariant against transcript findings."""

    findings = check_rules(transcript)

    violated_rule_ids = {
        finding["rule_id"] for finding in findings
    }

    results = []

    for invariant in INVARIANTS:
        is_violated = (
            invariant["source_rule"] in violated_rule_ids
        )

        results.append({
            "invariant_id": invariant["id"],
            "invariant_name": invariant["name"],
            "description": invariant["description"],
            "severity": invariant["severity"],
            "status": "VIOLATED" if is_violated else "SATISFIED",
        })

    violated_count = sum(
        result["status"] == "VIOLATED"
        for result in results
    )

    return {
        "total_invariants": len(results),
        "satisfied_count": len(results) - violated_count,
        "violated_count": violated_count,
        "overall_status": (
            "FAIL" if violated_count > 0 else "PASS"
        ),
        "results": results,
    }
