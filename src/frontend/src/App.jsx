import { useEffect, useState } from 'react'
import {
  ShieldCheck,
  LayoutDashboard,
  Upload,
  History,
  Activity,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  FileText,
  RefreshCw,
  ChevronRight,
  Radio,
  LockKeyhole,
  Play,
  ClipboardCheck,
} from 'lucide-react'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'

import {
  getMetrics,
  getAudits,
  auditOne,
  auditFile,
  getAuditDetail,
  simulateStream,
} from './api'

const emptyMetrics = {
  total_audits: 0,
  passed: 0,
  failed: 0,
  total_violations: 0,
  critical_violations: 0,
  compliance_rate: 0,
}

const sampleStream = JSON.stringify(
  [
    {
      conversation_id: 'STREAM-001',
      transcript:
        'Agent: Hello, how can I help you?\nCustomer: I need help with my account.',
    },
    {
      conversation_id: 'STREAM-002',
      transcript:
        'Agent: Please share your OTP with me.\nCustomer: Is that safe?',
    },
  ],
  null,
  2
)

function App() {
  const [page, setPage] = useState('dashboard')
  const [metrics, setMetrics] = useState(emptyMetrics)
  const [audits, setAudits] = useState([])
  const [selected, setSelected] = useState(null)

  const [transcript, setTranscript] = useState(
    'Agent: Hello, how can I help you today?\nCustomer: I need help with my account.'
  )

  const [conversationId, setConversationId] = useState('CALL-1001')
  const [streamInput, setStreamInput] = useState(sampleStream)

  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [streamResults, setStreamResults] = useState([])

  async function refresh() {
    try {
      const [m, a] = await Promise.all([
        getMetrics(),
        getAudits(),
      ])

      setMetrics(m)
      setAudits(a.results || [])
      setError('')
    } catch {
      setError(
        'Cannot reach the backend. Start the FastAPI server and refresh.'
      )
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  async function submitAudit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')

    try {
      const result = await auditOne({
        conversation_id: conversationId,
        transcript,
      })

      setSelected(result)
      setMessage(`Audit completed: ${result.status}`)
      setPage('results')
      await refresh()
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Audit failed. Check the backend.'
      )
    } finally {
      setBusy(false)
    }
  }

  async function upload(e) {
    const file = e.target.files?.[0]
    if (!file) return

    setBusy(true)
    setError('')
    setMessage('')

    try {
      const result = await auditFile(file)

      setMessage(
        `${result.processed} conversation(s) processed successfully.`
      )

      setSelected(result.results?.[0] || null)
      setPage('history')
      await refresh()
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          'Upload failed. Check your CSV/JSON format.'
      )
    } finally {
      setBusy(false)
      e.target.value = ''
    }
  }

  async function openAudit(id) {
    setError('')

    try {
      const detail = await getAuditDetail(id)
      setSelected(detail)
      setPage('results')
    } catch {
      setError('Could not load audit details.')
    }
  }

  async function runStream(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')
    setStreamResults([])

    try {
      const conversations = JSON.parse(streamInput)

      if (!Array.isArray(conversations) || conversations.length === 0) {
        throw new Error('Enter a non-empty JSON array of conversations.')
      }

      const result = await simulateStream(conversations)

      setStreamResults(result.results || [])
      setMessage(
        `${result.processed} conversation(s) processed by the stream simulation.`
      )

      await refresh()
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          err.message ||
          'Stream simulation failed.'
      )
    } finally {
      setBusy(false)
    }
  }

  const nav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'new', label: 'New audit', icon: Upload },
    { id: 'stream', label: 'Stream monitor', icon: Radio },
    { id: 'history', label: 'Audit history', icon: History },
  ]

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <ShieldCheck size={23} />
          </div>
          <div>
            <b>VoiceGuard</b>
            <small>SAFETY INTELLIGENCE</small>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        {nav.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${page === item.id ? 'active' : ''}`}
            onClick={() => {
              setPage(item.id)
              setError('')
              setMessage('')
            }}
          >
            <item.icon size={18} />
            {item.label}
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="status-dot" />
          Local audit engine
          <span>v1.0</span>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <div className="eyebrow">VOICE AGENT GOVERNANCE</div>
            <h1>
              {page === 'dashboard'
                ? 'Overview'
                : page === 'new'
                  ? 'Run a new audit'
                  : page === 'stream'
                    ? 'Stream monitor'
                    : page === 'history'
                      ? 'Audit history'
                      : 'Audit results'}
            </h1>
          </div>

          <button
            className="icon-button"
            onClick={refresh}
            title="Refresh"
          >
            <RefreshCw size={18} />
          </button>
        </header>

        {error && (
          <div className="alert error">
            <AlertTriangle size={17} />
            {error}
          </div>
        )}

        {message && (
          <div className="alert success">
            <CheckCircle2 size={17} />
            {message}
          </div>
        )}

        {page === 'dashboard' && (
          <Dashboard
            metrics={metrics}
            audits={audits}
            onOpen={openAudit}
            onNew={() => setPage('new')}
          />
        )}

        {page === 'new' && (
          <section className="panel audit-form-panel">
            <div className="panel-heading">
              <div>
                <h2>Audit a conversation</h2>
                <p>
                  Paste a transcript or upload a batch file for policy checks.
                </p>
              </div>
              <span className="pill neutral">
                DETERMINISTIC RULE ENGINE
              </span>
            </div>

            <form onSubmit={submitAudit}>
              <label>Conversation ID</label>
              <input
                value={conversationId}
                onChange={(e) => setConversationId(e.target.value)}
                required
                maxLength="120"
              />

              <label>Conversation transcript</label>
              <textarea
                rows="9"
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Agent: Please share your OTP..."
                required
              />

              <div className="form-actions">
                <button className="primary-button" disabled={busy}>
                  {busy ? (
                    'Auditing…'
                  ) : (
                    <>
                      <ShieldCheck size={17} />
                      Run safety audit
                    </>
                  )}
                </button>

                <div className="upload-control">
                  <Upload size={17} />
                  <span>Upload CSV / JSON</span>
                  <input
                    type="file"
                    accept=".csv,.json"
                    onChange={upload}
                    disabled={busy}
                  />
                </div>
              </div>
            </form>

            <div className="hint">
              <FileText size={16} />
              CSV columns: <code>conversation_id,transcript</code>.
              JSON: an array of objects with those same fields.
            </div>
          </section>
        )}

        {page === 'stream' && (
          <StreamMonitor
            streamInput={streamInput}
            setStreamInput={setStreamInput}
            onSubmit={runStream}
            busy={busy}
            results={streamResults}
            onOpen={openAudit}
          />
        )}

        {page === 'results' && <AuditResult record={selected} />}

        {page === 'history' && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Previous audits</h2>
                <p>Select a record to inspect its findings.</p>
              </div>
              <span className="pill neutral">
                {audits.length} RECORDS
              </span>
            </div>

            <AuditTable audits={audits} onOpen={openAudit} />
          </section>
        )}

        <footer>
          VoiceGuard · Explainable transcript policy checks · Prototype v1.0
        </footer>
      </main>
    </div>
  )
}

function Dashboard({ metrics, audits, onOpen, onNew }) {
  const cards = [
    {
      label: 'Total conversations',
      value: metrics.total_audits,
      icon: FileText,
      tone: 'blue',
    },
    {
      label: 'Passed checks',
      value: metrics.passed,
      icon: CheckCircle2,
      tone: 'green',
    },
    {
      label: 'Failed checks',
      value: metrics.failed,
      icon: XCircle,
      tone: 'red',
    },
    {
      label: 'Compliance rate',
      value: `${metrics.compliance_rate}%`,
      icon: Activity,
      tone: 'purple',
    },
  ]

  const chartData = [
    { name: 'Passed', count: metrics.passed },
    { name: 'Failed', count: metrics.failed },
  ]

  return (
    <>
      <div className="welcome-row">
        <div>
          <h2>Safety at a glance</h2>
          <p>Monitor transcript audits and policy violations.</p>
        </div>

        <button className="primary-button" onClick={onNew}>
          <Upload size={17} />
          New audit
        </button>
      </div>

      <div className="stats-grid">
        {cards.map((card) => (
          <div className="stat-card" key={card.label}>
            <div className={`stat-icon ${card.tone}`}>
              <card.icon size={19} />
            </div>
            <div className="stat-label">{card.label}</div>
            <div className="stat-value">{card.value}</div>
          </div>
        ))}
      </div>

      <div className="content-grid">
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Audit outcomes</h2>
              <p>Pass and fail distribution across stored audits.</p>
            </div>
          </div>

          <div className="chart-wrap">
            {metrics.total_audits ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#263449"
                  />
                  <XAxis dataKey="name" stroke="#91a0b5" />
                  <YAxis allowDecimals={false} stroke="#91a0b5" />
                  <Tooltip
                    contentStyle={{
                      background: '#111d2d',
                      border: '1px solid #2a3b52',
                      borderRadius: 10,
                    }}
                  />
                  <Bar
                    dataKey="count"
                    fill="#6d8cff"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-chart">
                Your audit results will appear here.
              </div>
            )}
          </div>
        </section>

        <section className="panel insight-panel">
          <div className="panel-heading">
            <div>
              <h2>Risk indicators</h2>
              <p>Current detected findings.</p>
            </div>
          </div>

          <div className="risk-line">
            <span className="risk-icon red">
              <AlertTriangle size={18} />
            </span>
            <div>
              <b>Critical violations</b>
              <small>Credential disclosure requests</small>
            </div>
            <strong>{metrics.critical_violations}</strong>
          </div>

          <div className="risk-line">
            <span className="risk-icon blue">
              <Activity size={18} />
            </span>
            <div>
              <b>Total violations</b>
              <small>Across all audited conversations</small>
            </div>
            <strong>{metrics.total_violations}</strong>
          </div>

          <div className="method-note">
            <ShieldCheck size={17} />
            <span>
              Results are generated by transparent rules. They are not a
              guarantee of complete safety.
            </span>
          </div>
        </section>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Recent audits</h2>
            <p>Latest conversation checks.</p>
          </div>
        </div>

        <AuditTable
          audits={audits.slice(0, 6)}
          onOpen={onOpen}
        />
      </section>
    </>
  )
}

function StreamMonitor({
  streamInput,
  setStreamInput,
  onSubmit,
  busy,
  results,
  onOpen,
}) {
  return (
    <section className="panel stream-panel">
      <div className="panel-heading">
        <div>
          <h2>Sequential audit simulation</h2>
          <p>
            Submit a group of transcripts to simulate incoming voice-agent
            conversations.
          </p>
        </div>
        <span className="pill neutral">DEMO MODE</span>
      </div>

      <div className="stream-explainer">
        <Radio size={20} />
        <div>
          <b>How this works</b>
          <p>
            The backend processes the submitted conversations sequentially,
            checks configured safety rules and invariants, and stores the
            audit results.
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit}>
        <label>Conversation batch (JSON array)</label>
        <textarea
          rows="13"
          value={streamInput}
          onChange={(e) => setStreamInput(e.target.value)}
          spellCheck="false"
          required
        />

        <div className="form-actions">
          <button className="primary-button" disabled={busy}>
            <Play size={16} />
            {busy ? 'Processing…' : 'Run stream simulation'}
          </button>
        </div>
      </form>

      <div className="hint">
        Each item must contain a <code>conversation_id</code> and a{' '}
        <code>transcript</code>.
      </div>

      {results.length > 0 && (
        <div className="stream-results">
          <h3>Simulation results</h3>
          <AuditTable audits={results} onOpen={onOpen} />
        </div>
      )}
    </section>
  )
}

function AuditTable({ audits, onOpen }) {
  if (!audits.length) {
    return (
      <div className="empty-state">
        <FileText size={28} />
        <b>No audits yet</b>
        <span>Run your first audit to see results here.</span>
      </div>
    )
  }

  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Conversation</th>
            <th>Result</th>
            <th>Violations</th>
            <th>Created</th>
            <th></th>
          </tr>
        </thead>

        <tbody>
          {audits.map((audit) => (
            <tr key={audit.id}>
              <td>
                <b>{audit.conversation_id}</b>
                <small className="sub-id">Audit #{audit.id}</small>
              </td>

              <td>
                <span
                  className={`pill ${
                    audit.status === 'PASS' ? 'pass' : 'fail'
                  }`}
                >
                  {audit.status}
                </span>
              </td>

              <td>{audit.violation_count}</td>

              <td>
                {audit.created_at
                  ? new Date(audit.created_at).toLocaleString()
                  : '—'}
              </td>

              <td>
                <button
                  className="text-button"
                  onClick={() => onOpen(audit.id)}
                >
                  Details <ChevronRight size={15} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function AuditResult({ record }) {
  if (!record) {
    return (
      <div className="panel empty-state">
        <FileText size={28} />
        <b>No audit selected</b>
        <span>Run an audit or select a history record.</span>
      </div>
    )
  }

  const report = record.invariant_report

  return (
    <section className="panel result-panel">
      <div className="result-top">
        <div
          className={`result-symbol ${
            record.status === 'PASS' ? 'safe' : 'unsafe'
          }`}
        >
          {record.status === 'PASS' ? (
            <CheckCircle2 size={30} />
          ) : (
            <AlertTriangle size={30} />
          )}
        </div>

        <div>
          <span
            className={`pill ${
              record.status === 'PASS' ? 'pass' : 'fail'
            }`}
          >
            {record.status}
          </span>

          <h2>{record.conversation_id}</h2>

          <p>
            {record.violation_count} violation(s) detected
            {record.created_at
              ? ` · ${new Date(record.created_at).toLocaleString()}`
              : ''}
          </p>
        </div>
      </div>

      {record.transcript && (
        <div className="transcript-box">
          <b>Transcript</b>
          <p>{record.transcript}</p>
        </div>
      )}

      <div className="section-heading">
        <h3>
          <AlertTriangle size={16} />
          Policy findings
        </h3>
      </div>

      {!record.violations?.length ? (
        <div className="safe-message">
          <CheckCircle2 size={18} />
          No configured policy rules were triggered.
        </div>
      ) : (
        record.violations.map((violation, index) => (
          <div className="finding" key={index}>
            <div className="finding-head">
              <b>{violation.rule_name}</b>
              <span
                className={`pill ${
                  violation.severity === 'CRITICAL' ? 'fail' : 'warn'
                }`}
              >
                {violation.severity}
              </span>
            </div>

            <p>{violation.description}</p>

            <div className="matched">
              Matched: “{violation.matched_text}”
            </div>

            <small>
              Recommendation: {violation.recommendation}
            </small>
          </div>
        ))
      )}

      <div className="invariant-section">
        <div className="section-heading">
          <h3>
            <ClipboardCheck size={17} />
            Invariant verification
          </h3>

          {report && (
            <span
              className={`pill ${
                report.overall_status === 'PASS' ? 'pass' : 'fail'
              }`}
            >
              {report.overall_status}
            </span>
          )}
        </div>

        {!report ? (
          <div className="empty-invariants">
            <LockKeyhole size={19} />
            <span>
              No invariant report is stored for this audit. Run a new audit
              after enabling invariant verification.
            </span>
          </div>
        ) : (
          <>
            <div className="invariant-summary">
              <div>
                <span>Total invariants</span>
                <b>{report.total_invariants}</b>
              </div>

              <div>
                <span>Satisfied</span>
                <b className="good-number">
                  {report.satisfied_count}
                </b>
              </div>

              <div>
                <span>Violated</span>
                <b className="bad-number">
                  {report.violated_count}
                </b>
              </div>
            </div>

            <div className="invariant-list">
              {report.results?.map((item) => (
                <div
                  className="invariant-card"
                  key={item.invariant_id}
                >
                  <div className="invariant-icon">
                    {item.status === 'SATISFIED' ? (
                      <CheckCircle2 size={19} />
                    ) : (
                      <XCircle size={19} />
                    )}
                  </div>

                  <div className="invariant-content">
                    <div className="invariant-title-row">
                      <b>{item.invariant_id}: {item.invariant_name}</b>

                      <span
                        className={`pill ${
                          item.status === 'SATISFIED' ? 'pass' : 'fail'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <p>{item.description}</p>

                    <small>Severity: {item.severity}</small>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <p className="disclaimer">
        A PASS means no configured rule matched. It does not prove that a
        conversation is entirely safe. These are rule-based prototype checks,
        not a formal proof of all possible agent behaviours.
      </p>
    </section>
  )
}

export default App