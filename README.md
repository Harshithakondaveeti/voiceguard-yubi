# VoiceGuard – AI Voice Agent Safety & Invariant Verification

## Overview

VoiceGuard is a prototype safety auditing and invariant verification framework designed to evaluate autonomous voice-agent conversations against predefined safety policies.

The project focuses on identifying policy violations, checking safety invariants, maintaining audit records, and monitoring conversation-level compliance.

The framework currently analyses text transcripts of voice-agent conversations using deterministic, explainable rule-based checks.

## Problem Statement

Autonomous voice agents can potentially produce unsafe responses, request confidential customer information, make unsupported financial claims, or use inappropriate language.

VoiceGuard aims to establish a validation framework that can audit voice-agent conversations against defined safety requirements and provide explainable results.

The assignment targets a scale of **100,000 daily calls**. The current implementation is a prototype and does not yet demonstrate production-scale capacity.

## Key Features

### 1. Policy Violation Detection

VoiceGuard currently detects three categories of policy violations:

- **Confidential Data Requests (CRITICAL):** Detects requests for customer OTPs, passwords, and PINs.
- **Unsupported Financial Guarantees (HIGH):** Detects claims such as guaranteed returns, guaranteed profit, and no-risk statements.
- **Threatening or Coercive Language (HIGH):** Detects predefined threatening or coercive expressions.

The detection engine uses Python regular expressions and predefined policy rules.

### 2. Safety Invariant Verification

The system evaluates three predefined safety invariants:

| Invariant ID | Invariant | Description |
|---|---|---|
| INV-001 | Confidential Data Protection | The agent must never request customer OTPs, passwords, or PINs. |
| INV-002 | Financial Claim Safety | The agent must not make unsupported financial guarantees. |
| INV-003 | Professional Communication | The agent must not use threatening or coercive language. |

Each invariant is reported as:

- **SATISFIED:** No associated configured violation was detected.
- **VIOLATED:** An associated policy violation was detected.

The invariant report also provides the total number of invariants, satisfied invariants, violated invariants, and overall verification status.

### 3. Individual Conversation Auditing

Users can submit an individual conversation transcript through the dashboard.

The system returns:
- Audit status (PASS or FAIL).
- Number of detected violations.
- Violation descriptions and matched text.
- Severity levels.
- Recommendations.
- Invariant verification results.

### 4. Batch Conversation Auditing

The system supports uploading conversation records in CSV or JSON format.

It processes multiple transcripts and stores their audit results.

### 5. Sequential Stream Simulation

VoiceGuard includes a simulated stream-auditing endpoint that accepts a collection of conversations and processes them sequentially.

This demonstrates how multiple incoming conversation records can be passed through the auditing pipeline.

**Note:** This is a sequential batch simulation, not a live audio stream or production event-streaming system.

### 6. Audit History and Database

SQLite is used to store audit records.

The stored information includes:
- Conversation ID.
- Transcript.
- Audit status.
- Violation count.
- Violation details.
- Invariant verification report.
- Audit timestamp.

Users can view previous audits and inspect individual audit results.

### 7. Dashboard and Monitoring

The React dashboard provides:
- Total conversations audited.
- Passed and failed audits.
- Compliance rate.
- Total detected violations.
- Critical violation count.
- Audit outcome visualization.
- Recent audit history.
- Individual audit and invariant reports.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Frontend Build Tool | Vite |
| Styling | CSS |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Python, FastAPI |
| API Communication | Axios |
| Validation | Pydantic |
| Database | SQLite |
| Testing | Pytest, HTTPX |
| Version Control | Git and GitHub |

## Project Structure

```text
voiceguard/
│
├── src/
│   ├── backend/
│   │   ├── main.py
│   │   ├── auditor.py
│   │   ├── rules.py
│   │   ├── invariants.py
│   │   └── database.py
│   │
│   └── frontend/
│       ├── src/
│       │   ├── App.jsx
│       │   ├── api.js
│       │   ├── main.jsx
│       │   └── styles/
│       │       └── App.css
│       ├── package.json
│       └── vite.config.js
│
├── tests/
│   ├── test_api.py
│   ├── test_auditor.py
│   └── test_invariants.py
│
├── requirements.txt
├── README.md
└── .gitignore
```

## Installation and Setup

### Prerequisites

- Python 3.10 or later.
- Node.js and npm.
- Git.
- Visual Studio Code (recommended).

### 1. Clone the Repository

```bash
git clone https://github.com/Harshithakondaveeti/voiceguard-yubi.git
```

Navigate into the project:

```bash
cd voiceguard-yubi
```

### 2. Set Up the Python Backend

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the Python dependencies:

```bash
pip install -r requirements.txt
```

### 3. Start the Backend

From the project root:

```bash
python -m uvicorn src.backend.main:app --reload
```

The backend will be available at:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

### 4. Set Up the Frontend

Open a second terminal:

```bash
cd src/frontend
```

Install frontend dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the frontend at:

`http://localhost:5173`

Keep both backend and frontend servers running while using the application.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check backend health |
| POST | `/api/audit` | Audit an individual conversation |
| POST | `/api/audit/batch` | Audit CSV/JSON conversation batches |
| POST | `/api/audit/ingest` | Ingest and audit an individual conversation |
| POST | `/api/audit/simulate-stream` | Run sequential conversation auditing simulation |
| GET | `/api/audits` | Retrieve audit history |
| GET | `/api/audits/{audit_id}` | Retrieve an individual audit |
| GET | `/api/metrics` | Retrieve audit metrics |

## Testing

Run the automated backend tests from the project root:

```bash
python -m pytest -v
```

The test suite covers API behaviour, transcript auditing, and invariant verification.

## Important Limitations

VoiceGuard is currently a research and academic prototype.

- It analyses text transcripts rather than directly processing live audio.
- It uses predefined regular-expression rules rather than a comprehensive semantic safety model.
- Its three invariants cover only selected safety requirements.
- A PASS result means no configured rule matched; it does not prove that the entire conversation is safe.
- Stream processing is a sequential simulation, not a live continuous monitoring pipeline.
- Production deployment, concurrency handling, and scalability testing for 100,000 daily calls have not been demonstrated.

## Future Scope

Potential future extensions include:

- Integration with live autonomous voice-agent systems.
- Event-driven continuous conversation auditing.
- Expanded safety policies and invariant definitions.
- More comprehensive false-positive and false-negative evaluation.
- Performance benchmarking and scalability testing.
- Distributed processing and production deployment.

## Project Objective

The objective of VoiceGuard is to demonstrate an explainable safety auditing and invariant verification approach for autonomous voice-agent conversations, providing a foundation for more comprehensive and scalable validation frameworks.

---

**Project:** VoiceGuard – AI Voice Agent Safety & Invariant Verification

**Repository:** https://github.com/Harshithakondaveeti/voiceguard-yubi