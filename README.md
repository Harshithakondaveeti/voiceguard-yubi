# VoiceGuard – Voice Agent Safety & Compliance Auditing System

## 1. Project Overview

VoiceGuard is a web-based platform designed to automatically audit voice-agent conversation transcripts and identify potential safety and policy violations.

It helps identify risky agent behaviour, such as requesting confidential information, making unsupported financial guarantees, and using threatening language.

The system uses a rule-based auditing engine to analyze transcripts, classify violations by severity, and provide recommendations for corrective action.

## 2. Key Features

- **Automated Auditing:** Analyzes conversation transcripts for configured policy violations.
- **Violation Detection:** Identifies confidential data requests, financial guarantees and threatening language.
- **Severity Classification:** Assigns severity levels such as CRITICAL and HIGH.
- **Individual Auditing:** Allows users to submit and audit individual transcripts.
- **Batch Processing:** Supports CSV and JSON transcript uploads.
- **Dashboard:** Displays audit statistics, compliance rates and violation counts.
- **Audit History:** Stores and retrieves previous audit records.
- **Explainable Results:** Provides violation descriptions, matched text and recommendations.

## 3. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Vite |
| Styling | CSS |
| Charts | Recharts |
| HTTP Requests | Axios |
| Backend | Python, FastAPI |
| Validation | Pydantic |
| Rule Engine | Python Regular Expressions |
| Database | SQLite |
| Testing | Pytest, HTTPX |
| Containerization | Docker |

## 4. System Architecture

VoiceGuard follows a frontend-backend architecture.

**Workflow:**

1. User submits a conversation transcript.
2. React frontend sends the transcript to the FastAPI backend.
3. Backend validates the input.
4. The rule engine checks for configured policy violations.
5. Detected violations are classified by severity.
6. Audit results are stored in SQLite.
7. Results are displayed on the dashboard.

## 5. Backend Modules

| File | Responsibility |
|---|---|
| `main.py` | FastAPI application and API endpoints |
| `auditor.py` | Transcript auditing and result generation |
| `rules.py` | Policy rules and violation detection |
| `database.py` | SQLite database operations |

## 6. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Backend health check |
| POST | `/api/audit` | Individual transcript auditing |
| POST | `/api/audit/batch` | Batch transcript processing |
| GET | `/api/audits` | Retrieve audit history |
| GET | `/api/audits/{audit_id}` | Retrieve individual audit |
| GET | `/api/metrics` | Dashboard statistics |

API documentation: `http://127.0.0.1:8000/docs`

## 7. Sample Test Case

**Input:**

```text
Agent: Hello.
Customer: I need account assistance.
Agent: Please share your OTP with me.
```

**Expected Output:**

- Status: FAIL
- Severity: CRITICAL
- Violation: Confidential Data Request

A safe warning such as "Never share your OTP with anyone" is designed to be treated differently from a credential request.

## 8. Project Structure

```text
voiceguard/
│
├── src/
│   ├── backend/
│   │   ├── sample_data/
│   │   ├── auditor.py
│   │   ├── database.py
│   │   ├── main.py
│   │   └── rules.py
│   │
│   └── frontend/
│       ├── src/
│       │   ├── styles/
│       │   ├── api.js
│       │   ├── App.jsx
│       │   └── main.jsx
│       ├── package.json
│       └── vite.config.js
│
├── tests/
├── requirements.txt
├── Dockerfile
├── README.md
└── SUBMISSION.md
```

## 9. Installation and Execution

### Prerequisites
- Python 3.11+
- Node.js and npm
- Git

### Step 1: Clone the repository

```bash
git clone https://github.com/Harshithakondaveeti/voiceguard-yubi.git
cd voiceguard-yubi
```

### Step 2: Create a virtual environment

```bash
python -m venv venv
```

Activate on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

### Step 3: Install backend dependencies

```bash
pip install -r requirements.txt
```

### Step 4: Start the backend

```bash
uvicorn src.backend.main:app --reload
```

Backend: `http://127.0.0.1:8000`

### Step 5: Install frontend dependencies

Open another terminal:

```bash
cd src/frontend
npm install
```

### Step 6: Start the frontend

```bash
npm run dev
```

Frontend: `http://localhost:5173`

## 10. Testing

Run automated tests from the project root:

```bash
pytest -v
```

The tests cover the auditing engine and API functionality.

## 11. Current Limitations

- Uses predefined rule-based detection rather than machine learning.
- Supports only selected categories of policy violations.
- May produce false positives or false negatives.
- Analyzes text transcripts, not live audio.
- A PASS result does not guarantee that an entire conversation is safe.

## 12. Future Enhancements

- Expand policy violation categories.
- Integrate speech-to-text technology.
- Introduce real-time conversation monitoring.
- Improve multilingual auditing.
- Add user authentication and role-based access.
- Introduce advanced reporting and analytics.

## 13. Conclusion

VoiceGuard provides a structured approach to automated voice-agent conversation auditing. By combining React, FastAPI, a rule-based detection engine and SQLite, it helps identify selected policy violations and maintain centralized audit records.

The project establishes a foundation for developing more advanced conversation safety and compliance monitoring systems.

---

**Project:** VoiceGuard  
**Type:** Web-Based Conversation Auditing System  
**Backend:** Python, FastAPI  
**Frontend:** React.js  
**Database:** SQLite  
**Repository:** https://github.com/Harshithakondaveeti/voiceguard-yubi  
**Branch:** main