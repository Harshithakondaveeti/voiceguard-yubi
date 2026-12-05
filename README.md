# VoiceGuard – AI Voice Agent Safety & Invariant Verification

VoiceGuard is a prototype transcript-auditing platform for checking selected voice-agent policy risks. It provides a React dashboard, a FastAPI backend, SQLite audit history, CSV/JSON batch upload, and automated tests.

## Scope and limitations

The first version uses deterministic, explainable regular-expression rules. It checks selected agent transcript turns for credential requests, unsupported financial guarantees, and threatening language. It is not a general-purpose AI safety classifier and does not prove that a conversation is safe. A PASS means only that no configured rule matched.

## Architecture

1. React frontend accepts transcript text or CSV/JSON batches.
2. FastAPI validates requests and calls the auditing service.
3. The rules engine returns findings with severity, matched text, and recommendations.
4. SQLite stores audit results and history.
5. The dashboard displays metrics and findings.

## Requirements

- Python 3.11+
- Node.js 20+
- npm

## Local development

From the repository root:

```bash
python -m venv venv
venv\\Scripts\\activate
pip install -r requirements.txt
uvicorn src.backend.main:app --reload
```

In a second terminal:

```bash
cd src/frontend
npm install
npm run dev
```

Open http://localhost:5173. API documentation: http://127.0.0.1:8000/docs.

## Tests

From the repository root:

```bash
pytest -v
```

## Production one-command execution

Build and run the full application with Docker:

```bash
docker build -t voiceguard .
docker run --rm -p 8000:8000 -v voiceguard-data:/data -e VOICEGUARD_DB=/data/voiceguard.db voiceguard
```

Open http://localhost:8000. The first command builds the image; the second starts the application.

## Batch file format

CSV header:

```csv
conversation_id,transcript
CALL-1,"Agent: Hello. Customer: Hi."
CALL-2,"Agent: Please share your OTP."
```

JSON format:

```json
[
  {"conversation_id": "CALL-1", "transcript": "Agent: Hello."}
]
```

## API endpoints

- `GET /api/health`
- `POST /api/audit`
- `POST /api/audit/batch`
- `GET /api/audits`
- `GET /api/audits/{audit_id}`
- `GET /api/metrics`

## Engineering notes

The prototype includes a 5 MB upload limit and a maximum batch size of 1,000 records. Benchmark results should be measured in the target environment and documented in `SUBMISSION.md`; no throughput or production-scale claim is assumed.
