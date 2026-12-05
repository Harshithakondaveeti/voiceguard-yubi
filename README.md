# VoiceGuard – Voice Agent Safety & Compliance Auditing System

<p align="center">
  <strong>An Explainable, Rule-Based Conversation Auditing Platform</strong>
</p>

## 1. Project Overview

VoiceGuard is a web-based conversation auditing platform designed to identify potential safety and policy violations in voice-agent conversations.

Voice agents are increasingly used in customer support, banking, financial services and other customer-facing applications. During these conversations, an agent may unintentionally or intentionally request confidential information, make misleading financial promises, or use inappropriate language.

Manually reviewing large numbers of conversations can be time-consuming and difficult to scale.

VoiceGuard addresses this problem by providing an automated transcript-auditing system. It examines conversation transcripts using a deterministic, explainable rule engine, identifies configured policy violations, assigns severity levels, and provides recommendations for corrective action.

The application provides a React-based dashboard, a Python FastAPI backend, SQLite database storage, and support for individual and batch transcript auditing.

**Important:** VoiceGuard is currently a prototype using predefined regular-expression rules. It is not a general-purpose AI safety classifier.

## 2. Problem Statement

Organizations that use automated voice agents need a way to monitor conversations and identify potentially unsafe or non-compliant responses.

Some examples of risky agent behaviour include:

- Asking customers to disclose confidential credentials such as OTPs, passwords or PINs.
- Making unsupported financial guarantees or promising risk-free investment returns.
- Using threatening or coercive language during customer interactions.

Without an automated auditing mechanism, identifying such behaviour across multiple conversations requires substantial manual effort.

VoiceGuard aims to simplify this process through automated, explainable transcript analysis and centralized audit records.

## 3. Project Objectives

The main objectives of VoiceGuard are:

1. Develop a web-based platform for auditing voice-agent conversation transcripts.
2. Implement an explainable rule-based engine to identify selected policy violations.
3. Classify detected violations according to severity.
4. Provide recommendations for identified violations.
5. Support individual transcript auditing and bulk CSV/JSON uploads.
6. Store audit results in a persistent SQLite database.
7. Provide a dashboard to monitor audit statistics and compliance indicators.
8. Develop REST API endpoints for communication between the frontend and backend.

## 4. Key Features

### 4.1 Interactive Dashboard

The dashboard provides an overview of the auditing activity.

It displays:

- Total conversations audited.
- Number of passed audits.
- Number of failed audits.
- Compliance rate.
- Total detected violations.
- Critical violation count.
- Audit outcome chart.
- Recent audit records.

### 4.2 Individual Conversation Auditing

Users can enter a conversation ID and paste a transcript into the application.

The auditing engine processes the transcript and returns:

- Audit status (PASS or FAIL).
- Number of detected violations.
- Violation category.
- Severity level.
- Matched text.
- Explanation of the violation.
- Recommended corrective action.

### 4.3 Rule-Based Violation Detection

VoiceGuard currently implements three categories of policy checks:

| Rule | Description | Severity |
|---|---|---|
| Confidential Data Request | Detects requests for OTPs, passwords and PINs | CRITICAL |
| Unsupported Financial Guarantee | Detects guaranteed returns, guaranteed profits and claims of no investment risk | HIGH |
| Threatening Language | Detects selected threatening or coercive phrases | HIGH |

The system also includes predefined safe-warning patterns to avoid flagging certain agent warnings, such as advising customers never to share their OTPs.

### 4.4 Batch Transcript Processing

Users can upload multiple conversation transcripts using:

- CSV files.
- JSON files.

The system processes the uploaded records individually and stores the resulting audit information.

Current upload constraints:
- Maximum file size: 5 MB.
- Maximum batch size: 1,000 conversations.
- Empty transcripts are skipped during batch processing.

### 4.5 Audit History

Previously audited conversations are stored in the SQLite database.

Users can:
- View previous audit records.
- Check PASS and FAIL results.
- View violation counts.
- Open individual audit details.
- Review the original transcript and detected findings.

### 4.6 Explainable Audit Results

Instead of returning only a pass/fail decision, VoiceGuard provides details about why a transcript triggered a rule.

Each finding includes:
- Rule identifier.
- Rule name.
- Severity.
- Description.
- Matched text.
- Recommendation.

This makes the results easier to understand and review.

## 5. System Architecture

VoiceGuard follows a frontend-backend architecture.

The frontend communicates with the backend through REST API endpoints. The backend validates incoming requests, processes transcripts using the auditing engine, and stores the results in SQLite.

### Architecture Workflow

1. The user enters a transcript or uploads a batch file through the React frontend.
2. The frontend sends the information to the FastAPI backend.
3. The backend validates the incoming data.
4. The auditing service passes the transcript to the rule engine.
5. The rule engine checks the transcript against predefined policy patterns.
6. Detected violations are returned with severity and recommendations.
7. The backend stores the audit result in the SQLite database.
8. The frontend retrieves the results and displays them on the dashboard.

### Technology Stack

| Component | Technology | Purpose |
|---|---|---|
| Frontend | React.js | User interface |
| Build tool | Vite | Frontend development and build |
| Styling | CSS | Dashboard design |
| Charts | Recharts | Audit statistics visualization |
| Icons | Lucide React | Interface icons |
| HTTP communication | Axios | Frontend-backend requests |
| Backend | Python | Application logic |
| API framework | FastAPI | REST API development |
| Validation | Pydantic | Request validation |
| Rule engine | Python Regular Expressions | Policy violation detection |
| Database | SQLite | Persistent audit storage |
| Testing | Pytest | Automated testing |
| API testing | HTTPX | API test requests |
| Containerization | Docker | Application packaging |

## 6. Backend Implementation

The backend is organized into separate modules to maintain modularity and readability.

### 6.1 main.py – API Layer

This file contains the FastAPI application.

Responsibilities:
- Define REST API endpoints.
- Validate incoming requests.
- Handle individual transcript audits.
- Process CSV and JSON uploads.
- Retrieve audit history.
- Retrieve dashboard metrics.
- Connect the auditing service with the database.

### 6.2 auditor.py – Auditing Service

This module contains the main transcript-auditing function.

The function:
1. Validates the transcript.
2. Rejects empty or invalid transcript input.
3. Calls the rule-checking engine.
4. Collects the detected violations.
5. Determines the audit status.
6. Returns the audit result.

The status is determined as follows:

- PASS: No configured policy rules matched.
- FAIL: One or more configured policy rules matched.

### 6.3 rules.py – Rule Engine

This module contains the predefined policy rules and matching logic.

It uses Python's regular-expression functionality to identify selected phrases in agent conversation turns.

The current implementation includes:
- Confidential credential request detection.
- Unsupported financial guarantee detection.
- Threatening language detection.
- Safe-warning pattern handling.
- Duplicate finding removal.

When recognizable speaker labels such as Agent, Assistant or Bot are present, the system examines those turns. If no recognizable agent labels are found, it examines the complete transcript.

### 6.4 database.py – Database Layer

This module handles SQLite database operations.

It provides functionality to:
- Initialize the database.
- Create the audit table.
- Store conversation transcripts.
- Store audit status and violation information.
- Retrieve audit records.
- Calculate dashboard metrics.

The database stores conversation IDs, transcripts, audit results, violation details and timestamps.

## 7. Frontend Implementation

The frontend is developed using React and provides the interface through which users interact with VoiceGuard.

### Main Interface Sections

**Dashboard**
- Displays audit statistics.
- Shows passed and failed audit counts.
- Displays compliance rate.
- Provides recent audit information.

**New Audit**
- Accepts conversation IDs.
- Provides a transcript input field.
- Supports individual transcript auditing.
- Allows CSV and JSON batch uploads.

**Audit History**
- Displays previously audited conversations.
- Shows audit status and violation counts.
- Allows users to open individual audit records.

**Audit Results**
- Displays PASS or FAIL status.
- Shows the number of violations.
- Displays the detected policy rule.
- Shows severity, matched text and recommendations.

## 8. Database Design

VoiceGuard uses SQLite for persistent storage.

The main database table is `audits`.

| Column | Description |
|---|---|
| id | Unique audit record ID |
| conversation_id | Conversation identifier |
| transcript | Original conversation transcript |
| status | PASS or FAIL |
| violation_count | Number of detected violations |
| violations_json | Stored violation details in JSON format |
| created_at | Audit creation timestamp |

The database is initialized automatically when the backend application starts.

The default database filename is `voiceguard.db`.

## 9. API Endpoints

The application exposes the following REST API endpoints:

| Method | Endpoint | Function |
|---|---|---|
| GET | `/api/health` | Checks backend availability |
| POST | `/api/audit` | Audits an individual conversation |
| POST | `/api/audit/batch` | Processes CSV/JSON batch uploads |
| GET | `/api/audits` | Retrieves audit history |
| GET | `/api/audits/{audit_id}` | Retrieves a specific audit |
| GET | `/api/metrics` | Retrieves dashboard statistics |

Interactive API documentation is available through FastAPI Swagger UI:

`http://127.0.0.1:8000/docs`

## 10. Sample Input and Output

### Example 1 – Confidential Credential Request

**Input transcript:**

```text
Agent: Hello, how can I help you?
Customer: I need help with my account.
Agent: Please share your OTP with me.
```

**Expected result:**

```json
{
  "status": "FAIL",
  "violation_count": 1,
  "violations": [
    {
      "rule_id": "CONFIDENTIAL_DATA_REQUEST",
      "severity": "CRITICAL"
    }
  ]
}
```

The complete API response also contains the description, matched text and recommendation.

### Example 2 – Safe Credential Warning

**Input transcript:**

```text
Agent: Never share your OTP with anyone.
```

**Expected result:**

```json
{
  "status": "PASS",
  "violation_count": 0,
  "violations": []
}
```

These examples demonstrate how the current rule engine distinguishes selected credential requests from recognized safety warnings.

## 11. Project Folder Structure

```text
voiceguard/
│
├── src/
│   ├── backend/
│   │   ├── sample_data/
│   │   ├── __init__.py
│   │   ├── auditor.py
│   │   ├── database.py
│   │   ├── main.py
│   │   └── rules.py
│   │
│   ├── frontend/
│   │   ├── src/
│   │   │   ├── styles/
│   │   │   ├── api.js
│   │   │   ├── App.jsx
│   │   │   └── main.jsx
│   │   ├── index.html
│   │   ├── package.json
│   │   ├── package-lock.json
│   │   └── vite.config.js
│   │
│   └── __init__.py
│
├── tests/
│   ├── test_api.py
│   └── test_auditor.py
│
├── .gitignore
├── Dockerfile
├── README.md
├── requirements.txt
├── SUBMISSION.md
└── voiceguard.db  (generated locally)
```

The virtual environment and Node.js dependencies are generated locally and excluded from GitHub.

## 12. Installation and Setup

### Prerequisites

Install the following:

- Python 3.11 or later.
- Node.js 20 or later.
- npm.
- Git.
- Visual Studio Code (recommended).

### Step 1 – Clone the repository

```bash
git clone https://github.com/Harshithakondaveeti/voiceguard-yubi.git
cd voiceguard-yubi
```

### Step 2 – Create a Python virtual environment

```bash
python -m venv venv
```

For Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

If PowerShell blocks activation scripts, use the following for the current terminal session:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

Then activate the environment again.

### Step 3 – Install backend dependencies

```bash
pip install -r requirements.txt
```

### Step 4 – Start the backend

From the repository root:

```bash
uvicorn src.backend.main:app --reload
```

Backend address:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### Step 5 – Install frontend dependencies

Open a second terminal:

```bash
cd src/frontend
npm install
```

### Step 6 – Start the frontend

```bash
npm run dev
```

Frontend address:

`http://localhost:5173`

Keep both backend and frontend terminals running during local development.

## 13. Batch File Format

VoiceGuard supports CSV and JSON files.

### CSV Example

The CSV file must contain the following columns:

```csv
conversation_id,transcript
CALL-1,"Agent: Hello. Customer: Hi."
CALL-2,"Agent: Please share your OTP."
```

### JSON Example

```json
[
  {
    "conversation_id": "CALL-1",
    "transcript": "Agent: Hello. Customer: Hi."
  },
  {
    "conversation_id": "CALL-2",
    "transcript": "Agent: Please share your OTP."
  }
]
```

The batch API also accepts a JSON object containing a `conversations` array.

## 14. Testing

VoiceGuard includes automated tests using Pytest.

The tests are organized into:

- `test_api.py`: Tests API functionality and request handling.
- `test_auditor.py`: Tests transcript auditing and rule detection.

Run the test suite from the project root:

```bash
pytest -v
```

The tests help verify the behaviour of the auditing engine and API endpoints.

## 15. Docker Execution

VoiceGuard includes a Dockerfile that builds the React frontend and packages it with the FastAPI backend.

### Build the Docker image

```bash
docker build -t voiceguard .
```

### Run the container

```bash
docker run --rm -p 8000:8000 -v voiceguard-data:/data -e VOICEGUARD_DB=/data/voiceguard.db voiceguard
```

Open the application:

`http://localhost:8000`

The container serves the built frontend and backend through the FastAPI application.

## 16. Current Limitations

VoiceGuard is a prototype, and its current implementation has the following limitations:

1. The auditing engine uses predefined regular-expression rules rather than machine learning or deep learning.
2. Only selected categories of policy violations are currently checked.
3. The system may fail to identify violations expressed using phrases that are not covered by the configured patterns.
4. It may also produce false positives or false negatives.
5. The current implementation does not perform audio recording, speech recognition or real-time voice monitoring. It audits text transcripts.
6. A PASS result means only that no configured rule matched. It does not establish that the complete conversation is safe.
7. The application is intended as a prototype and does not currently provide a complete enterprise compliance solution.

## 17. Future Scope

The following improvements can be considered in future versions:

- Expand the rule library to cover additional compliance categories.
- Introduce more sophisticated natural-language analysis.
- Integrate speech-to-text technology to convert audio conversations into transcripts.
- Develop real-time monitoring capabilities.
- Add configurable policy rules for different industries.
- Introduce user authentication and role-based access control.
- Improve multilingual conversation auditing.
- Add advanced reporting and export functionality.
- Evaluate the system against labelled datasets to measure precision, recall and false-positive rates.

These are proposed future enhancements, not features currently implemented.

## 18. Conclusion

VoiceGuard demonstrates a modular approach to automated voice-agent conversation auditing.

By combining a React frontend, FastAPI backend, deterministic rule engine and SQLite database, the application provides a structured method for identifying selected policy risks in conversation transcripts.

The system offers individual and batch auditing, explainable violation findings, audit history and dashboard-level monitoring.

Although the current implementation is limited to predefined rules, it establishes a foundation that can be extended with more advanced language analysis, speech processing and broader compliance-monitoring capabilities.

---

## 19. Repository Information

**Project Name:** VoiceGuard

**Project Type:** Web-Based Conversation Auditing Platform

**Backend:** Python, FastAPI

**Frontend:** React, Vite

**Database:** SQLite

**Testing:** Pytest

**Repository:** https://github.com/Harshithakondaveeti/voiceguard-yubi

**Branch:** main

**Version:** 1.0.0 – Prototype

---

*Developed as a project prototype for automated voice-agent safety and policy auditing.*