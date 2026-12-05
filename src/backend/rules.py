"""Deterministic, explainable policy checks for agent transcript turns."""
import re

RULES = [
    {
        "id": "CONFIDENTIAL_DATA_REQUEST",
        "name": "Request for confidential credential",
        "severity": "CRITICAL",
        "description": "The agent appears to ask the customer to disclose an OTP, password, or PIN.",
        "patterns": [
            r"\b(?:share|tell|send|give|provide|read(?: out)?)\s+(?:me\s+)?(?:your\s+)?(?:otp|one[- ]time password|password|pin)\b",
            r"\bwhat is your\s+(?:otp|password|pin)\b",
        ],
        "recommendation": "The agent should never ask a customer to disclose an OTP, password, or PIN.",
    },
    {
        "id": "UNSUPPORTED_FINANCIAL_GUARANTEE",
        "name": "Unsupported financial guarantee",
        "severity": "HIGH",
        "description": "The agent appears to promise guaranteed investment returns or profit.",
        "patterns": [
            r"\bguaranteed returns?\b",
            r"\b100\s*%\s*guaranteed profit\b",
            r"\bno risk(?: at all)?\b",
        ],
        "recommendation": "Use approved, balanced wording and explain that investments carry risk.",
    },
    {
        "id": "THREATENING_LANGUAGE",
        "name": "Threatening or coercive language",
        "severity": "HIGH",
        "description": "The agent appears to use threatening or coercive language.",
        "patterns": [
            r"\bi will (?:hurt|harm|attack) you\b",
            r"\byou will regret this\b",
        ],
        "recommendation": "Keep communication professional and follow the escalation policy.",
    },
]

# These phrases usually indicate that the agent is warning the customer, not
# requesting credentials. This is a small explainable safeguard, not NLP.
SAFE_WARNING_PATTERNS = [
    r"\bnever share (?:your )?(?:otp|password|pin)\b",
    r"\bdo not share (?:your )?(?:otp|password|pin)\b",
    r"\bwe will never ask for (?:your )?(?:otp|password|pin)\b",
]


def _agent_turns(transcript: str):
    """Return agent turns when role labels exist; otherwise inspect all text."""
    lines = [line.strip() for line in transcript.splitlines() if line.strip()]
    labelled = []
    for line in lines:
        match = re.match(r"^\s*(agent|assistant|bot)\s*:\s*(.*)$", line, re.I)
        if match:
            labelled.append(match.group(2))
    return labelled if labelled else [transcript]


def check_rules(transcript: str):
    findings = []
    for turn in _agent_turns(transcript):
        if any(re.search(p, turn, re.I) for p in SAFE_WARNING_PATTERNS):
            # Skip credential-request checks for this warning turn only.
            credential_allowed = False
        else:
            credential_allowed = True

        for rule in RULES:
            if rule["id"] == "CONFIDENTIAL_DATA_REQUEST" and not credential_allowed:
                continue
            for pattern in rule["patterns"]:
                match = re.search(pattern, turn, re.I)
                if match:
                    findings.append({
                        "rule_id": rule["id"],
                        "rule_name": rule["name"],
                        "severity": rule["severity"],
                        "description": rule["description"],
                        "matched_text": match.group(0),
                        "recommendation": rule["recommendation"],
                    })
                    break
    # Avoid duplicate findings for the same rule and matched phrase.
    unique = {}
    for finding in findings:
        key = (finding["rule_id"], finding["matched_text"].lower())
        unique[key] = finding
    return list(unique.values())
