# Problem 4 – AI Voice Agent Safety & Invariant Verification

**Candidate Name:** [Full Name]  
**Institution & Roll Identifier:** [College Name | Roll Number]  
**GitHub Repository Link:** [URL]  
**Target Commit Hash:** [SHA]

## 1. Problem Definition
VoiceGuard audits voice-agent conversation transcripts to identify selected policy risks. The prototype focuses on requests for confidential credentials, unsupported financial guarantees, and threatening language.

## 2. Solution Approach with Use Case
A reviewer enters a transcript or uploads a CSV/JSON batch. The backend applies configured checks, returns PASS/FAIL and explanatory findings, and stores the audit. The reviewer can inspect findings and summary metrics in the dashboard. Deterministic rules were selected for explainability, low operational complexity, and reproducibility.

## 3. User Interface Design
The React dashboard provides summary metrics, a transcript audit form, CSV/JSON upload, audit history, and detailed findings including severity, matched text, and recommendations.

## 4. System Architecture & Technical Approach
React and Vite implement the frontend. FastAPI validates requests and exposes REST endpoints. A modular Python rules engine checks agent turns. SQLite persists audit records. The batch endpoint accepts CSV or JSON, with a 5 MB upload limit and a 1,000-record batch limit.

## 5. Invariants, Concurrency & Edge Conditions
- Empty transcripts are rejected.
- Every accepted audit produces exactly one stored audit record.
- Each finding contains a rule identifier, severity, matched text, and recommendation.
- Batch uploads are limited by file size and record count.
- Tests cover safe warnings, credential requests, financial guarantees, empty input, and API health.
- SQLite serializes writes; production concurrency and load limits require further measurement.

## 6. Empirical Benchmarks & Performance Metrics
[Insert measured test environment, dataset size, throughput, latency percentiles, and test results. Do not enter estimated or fabricated values.]

## 7. Trade-Off Analysis & Scalability Limits
Deterministic rules are fast and explainable but may miss paraphrases and context-dependent violations. SQLite simplifies local execution but is not intended for high-volume distributed workloads. At larger scale, consider a managed relational database, asynchronous batch workers, queue-based ingestion, and expanded contextual policy checks.

## 8. AI Assistance Audit Log
Tools used: [List AI assistants and development tools actually used.]  
Flawed AI-generated suggestion and correction: [Document one real example encountered during development, how it was diagnosed, and the correction. Do not invent an example.]
