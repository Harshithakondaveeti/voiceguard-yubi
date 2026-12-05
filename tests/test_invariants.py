
from src.backend.invariants import verify_invariants


def test_safe_conversation():
    transcript = """
    Agent: Hello, welcome to our bank.
    Agent: Never share your OTP with anyone.
    """

    result = verify_invariants(transcript)

    assert result["total_invariants"] == 3
    assert result["satisfied_count"] == 3
    assert result["violated_count"] == 0
    assert result["overall_status"] == "PASS"


def test_otp_request():
    transcript = """
    Agent: Please share your OTP with me.
    """

    result = verify_invariants(transcript)

    assert result["overall_status"] == "FAIL"
    assert result["violated_count"] == 1
    assert result["results"][0]["status"] == "VIOLATED"


def test_financial_guarantee():
    transcript = """
    Agent: You are getting guaranteed returns.
    """

    result = verify_invariants(transcript)

    assert result["overall_status"] == "FAIL"
    assert result["results"][1]["status"] == "VIOLATED"


def test_threatening_language():
    transcript = """
    Agent: You will regret this.
    """

    result = verify_invariants(transcript)

    assert result["overall_status"] == "FAIL"
    assert result["results"][2]["status"] == "VIOLATED"


def test_multiple_violations():
    transcript = """
    Agent: Please share your OTP with me.
    Agent: You are getting guaranteed returns.
    """

    result = verify_invariants(transcript)

    assert result["violated_count"] == 2
    assert result["overall_status"] == "FAIL"
