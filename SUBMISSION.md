# VoiceGuard

**Problem:** AI Voice Agent Safety & Invariant Verification

**Candidate:** Kondaveeti Harshitha

**Institution & Roll Identifier:** VIT AP University | 23BCE8691

**GitHub Repository:** https://github.com/Harshithakondaveeti/voiceguard-yubi

**Target Commit SHA:** 16a0bca543212ce1ec23065bfc568957baba8b06

## 1. Problem Definition
VoiceGuard is a prototype safety auditing and invariant verification framework designed to evaluate autonomous voice-agent conversations against predefined safety policies. It detects confidential data requests, unsupported financial guarantees, and threatening language, and generates explainable audit reports. The assignment targets continuous auditing at a scale of 100,000 daily calls.

## 2. Solution Approach with Use Case
Users can submit individual conversation transcripts or upload CSV/JSON files for batch auditing through the VoiceGuard dashboard. The Python backend applies deterministic rule-based checks, evaluates associated safety invariants, and generates PASS/FAIL results with violation details, severity levels, and recommendations. A sequential stream simulation demonstrates processing multiple conversation records.

## 3. User Interface Design
The React-based dashboard provides four main sections: Dashboard, New Audit, Stream Monitor, and Audit History. It displays audit statistics, compliance rate, detected violations, critical findings, charts, transcript results, and invariant verification reports. Users can submit transcripts, upload batch files, simulate sequential processing, and inspect previously stored audits.

## 4. System Architecture & Technical Approach
The application follows a React frontend and FastAPI backend architecture. `App.jsx` manages the dashboard and user interactions, while `api.js` handles API communication using Axios. Under `src/backend/`, `main.py` defines REST endpoints; `rules.py` contains deterministic policy checks; `auditor.py` coordinates transcript auditing; `invariants.py` evaluates three safety invariants; and `database.py` manages SQLite storage of audit records and verification reports.

## 5. Invariants, Concurrency & Edge Conditions
The framework defines three invariants: Confidential Data Protection (INV-001), Financial Claim Safety (INV-002), and Professional Communication (INV-003). Each is reported as SATISFIED or VIOLATED based on associated policy findings. The implementation includes input validation, safe-warning patterns, duplicate finding removal, batch processing, and persistent audit storage. Stream processing is sequential; production-level concurrency is not claimed.

## 6. Empirical Benchmarks & Performance Metrics
The system provides dashboard metrics including total audits, passed and failed checks, compliance rate, total violations, and critical violations. Automated tests cover transcript auditing, API behaviour, and invariant verification. Formal throughput, latency, detection accuracy, and 100,000-call scalability benchmarks have not yet been established.

## 7. Trade-Off Analysis & Scalability Limits
The design prioritizes deterministic and explainable rule-based detection over complex semantic analysis. Regular expressions provide transparent results but may miss context-dependent or indirectly expressed violations. The current implementation analyses text transcripts rather than live audio. Sequential stream simulation does not establish real-time monitoring or production-scale concurrency. Further work is required for event-driven processing, broader invariant coverage, and scalability testing.

## 8. AI Assistance Audit Log
ChatGPT was used for implementation guidance, code review, debugging, invariant verification development, frontend dashboard design, API integration, and documentation. AI assistance also supported troubleshooting Python, React, FastAPI, SQLite, and Git workflows. The candidate is responsible for reviewing the implementation and independently verifying the final results before submission.

---

**Project:** VoiceGuard – AI Voice Agent Safety & Invariant Verification

**Repository:** https://github.com/Harshithakondaveeti/voiceguard-yubi