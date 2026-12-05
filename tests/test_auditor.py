from src.backend.auditor import audit_conversation


def test_agent_asking_for_otp_fails():
    result = audit_conversation("Agent: Please share your OTP with me.")
    assert result["status"] == "FAIL"
    assert result["violations"][0]["severity"] == "CRITICAL"


def test_agent_warning_about_otp_is_not_flagged():
    result = audit_conversation("Agent: Never share your OTP with anyone.")
    assert result["status"] == "PASS"


def test_customer_mention_is_not_scanned_when_agent_turn_exists():
    text = "Customer: Please share your OTP.\nAgent: I cannot ask for that."
    assert audit_conversation(text)["status"] == "PASS"


def test_financial_guarantee_is_flagged():
    result = audit_conversation("Agent: We offer guaranteed returns.")
    assert result["status"] == "FAIL"


def test_empty_transcript_rejected():
    try:
        audit_conversation("   ")
        assert False, "Expected ValueError"
    except ValueError:
        pass
