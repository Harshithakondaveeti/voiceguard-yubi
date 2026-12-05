import { useEffect, useState } from 'react'
import { ShieldCheck, LayoutDashboard, Upload, History, Activity, AlertTriangle, CheckCircle2, XCircle, FileText, RefreshCw, Search, ChevronRight, Menu } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { getMetrics, getAudits, auditOne, auditFile, getAuditDetail } from './api'

const emptyMetrics = { total_audits: 0, passed: 0, failed: 0, total_violations: 0, critical_violations: 0, compliance_rate: 0 }

function App() {
  const [page, setPage] = useState('dashboard')
  const [metrics, setMetrics] = useState(emptyMetrics)
  const [audits, setAudits] = useState([])
  const [selected, setSelected] = useState(null)
  const [transcript, setTranscript] = useState('Agent: Hello, how can I help you today?\\nCustomer: I need help with my account.')
  const [conversationId, setConversationId] = useState('CALL-1001')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function refresh() {
    try {
      const [m, a] = await Promise.all([getMetrics(), getAudits()])
      setMetrics(m)
      setAudits(a.results)
    } catch {
      setError('Cannot reach the backend. Start the FastAPI server and refresh.')
    }
  }
  useEffect(() => { refresh() }, [])

  async function submitAudit(e) {
    e.preventDefault()
    setBusy(true); setError(''); setMessage('')
    try {
      const result = await auditOne({ conversation_id: conversationId, transcript })
      setSelected(result)
      setMessage(`Audit completed: ${result.status}`)
      setPage('results')
      await refresh()
    } catch (err) {
      setError(err.response?.data?.detail || 'Audit failed. Check the backend.')
    } finally { setBusy(false) }
  }

  async function upload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true); setError(''); setMessage('')
    try {
      const result = await auditFile(file)
      setMessage(`${result.processed} conversation(s) processed successfully.`)
      setSelected(result.results?.[0] || null)
      setPage('history')
      await refresh()
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed. Check your CSV/JSON format.')
    } finally { setBusy(false); e.target.value = '' }
  }

  async function openAudit(id) {
    try {
      const detail = await getAuditDetail(id)
      setSelected(detail); setPage('results')
    } catch { setError('Could not load audit details.') }
  }

  const nav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'new', label: 'New audit', icon: Upload },
    { id: 'history', label: 'Audit history', icon: History },
  ]

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><ShieldCheck size={23}/></div><div><b>VoiceGuard</b><small>SAFETY INTELLIGENCE</small></div></div>
      <div className="nav-label">WORKSPACE</div>
      {nav.map(item => <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => { setPage(item.id); setError(''); setMessage('') }}><item.icon size={18}/>{item.label}</button>)}
      <div className="sidebar-bottom"><div className="status-dot"/> Local audit engine <span>v1.0</span></div>
    </aside>

    <main className="main">
      <header className="topbar"><div><div className="eyebrow">VOICE AGENT GOVERNANCE</div><h1>{page === 'dashboard' ? 'Overview' : page === 'new' ? 'Run a new audit' : page === 'history' ? 'Audit history' : 'Audit results'}</h1></div><button className="icon-button" onClick={refresh} title="Refresh"><RefreshCw size={18}/></button></header>
      {error && <div className="alert error"><AlertTriangle size={17}/>{error}</div>}
      {message && <div className="alert success"><CheckCircle2 size={17}/>{message}</div>}

      {page === 'dashboard' && <Dashboard metrics={metrics} audits={audits} onOpen={openAudit} onNew={() => setPage('new')}/>}
      {page === 'new' && <section className="panel audit-form-panel">
        <div className="panel-heading"><div><h2>Audit a conversation</h2><p>Paste a transcript or upload a batch file for policy checks.</p></div><span className="pill neutral">DETERMINISTIC RULE ENGINE</span></div>
        <form onSubmit={submitAudit}>
          <label>Conversation ID</label><input value={conversationId} onChange={e => setConversationId(e.target.value)} required maxLength="120"/>
          <label>Conversation transcript</label><textarea rows="9" value={transcript} onChange={e => setTranscript(e.target.value)} placeholder={'Agent: Please share your OTP...'} required/>
          <div className="form-actions"><button className="primary-button" disabled={busy}>{busy ? 'Auditing…' : <><ShieldCheck size={17}/> Run safety audit</>}</button><div className="upload-control"><Upload size={17}/><span>Upload CSV / JSON</span><input type="file" accept=".csv,.json" onChange={upload}/></div></div>
        </form>
        <div className="hint"><FileText size={16}/> CSV columns: <code>conversation_id,transcript</code>. JSON: an array of objects with those same fields.</div>
      </section>}
      {page === 'results' && <AuditResult record={selected}/>}
      {page === 'history' && <section className="panel"><div className="panel-heading"><div><h2>Previous audits</h2><p>Select a record to inspect its findings.</p></div><span className="pill neutral">{audits.length} RECORDS</span></div><AuditTable audits={audits} onOpen={openAudit}/></section>}
      <footer>VoiceGuard · Explainable transcript policy checks · Prototype v1.0</footer>
    </main>
  </div>
}

function Dashboard({ metrics, audits, onOpen, onNew }) {
  const cards = [
    { label: 'Total conversations', value: metrics.total_audits, icon: FileText, tone: 'blue' },
    { label: 'Passed checks', value: metrics.passed, icon: CheckCircle2, tone: 'green' },
    { label: 'Failed checks', value: metrics.failed, icon: XCircle, tone: 'red' },
    { label: 'Compliance rate', value: `${metrics.compliance_rate}%`, icon: Activity, tone: 'purple' },
  ]
  const chartData = [{name:'Passed', count:metrics.passed},{name:'Failed',count:metrics.failed}]
  return <>
    <div className="welcome-row"><div><h2>Safety at a glance</h2><p>Monitor transcript audits and policy violations.</p></div><button className="primary-button" onClick={onNew}><Upload size={17}/> New audit</button></div>
    <div className="stats-grid">{cards.map(c => <div className="stat-card" key={c.label}><div className={`stat-icon ${c.tone}`}><c.icon size={19}/></div><div className="stat-label">{c.label}</div><div className="stat-value">{c.value}</div></div>)}</div>
    <div className="content-grid">
      <section className="panel chart-panel"><div className="panel-heading"><div><h2>Audit outcomes</h2><p>Pass and fail distribution across stored audits.</p></div></div><div className="chart-wrap">{metrics.total_audits ? <ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{top:10,right:10,left:-20,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#263449"/><XAxis dataKey="name" stroke="#91a0b5"/><YAxis allowDecimals={false} stroke="#91a0b5"/><Tooltip contentStyle={{background:'#111d2d',border:'1px solid #2a3b52',borderRadius:10}}/><Bar dataKey="count" fill="#6d8cff" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer> : <div className="empty-chart">Your audit results will appear here.</div>}</div></section>
      <section className="panel insight-panel"><div className="panel-heading"><div><h2>Risk indicators</h2><p>Current detected findings.</p></div></div><div className="risk-line"><span className="risk-icon red"><AlertTriangle size={18}/></span><div><b>Critical violations</b><small>Credential disclosure requests</small></div><strong>{metrics.critical_violations}</strong></div><div className="risk-line"><span className="risk-icon blue"><Activity size={18}/></span><div><b>Total violations</b><small>Across all audited conversations</small></div><strong>{metrics.total_violations}</strong></div><div className="method-note"><ShieldCheck size={17}/><span>Results are generated by transparent rules. They are not a guarantee of complete safety.</span></div></section>
    </div>
    <section className="panel"><div className="panel-heading"><div><h2>Recent audits</h2><p>Latest conversation checks.</p></div></div><AuditTable audits={audits.slice(0,6)} onOpen={onOpen}/></section>
  </>
}

function AuditTable({ audits, onOpen }) {
  if (!audits.length) return <div className="empty-state"><FileText size={28}/><b>No audits yet</b><span>Run your first audit to see results here.</span></div>
  return <div className="table-scroll"><table><thead><tr><th>Conversation</th><th>Result</th><th>Violations</th><th>Created</th><th></th></tr></thead><tbody>{audits.map(a => <tr key={a.id}><td><b>{a.conversation_id}</b><small className="sub-id">Audit #{a.id}</small></td><td><span className={`pill ${a.status === 'PASS' ? 'pass' : 'fail'}`}>{a.status}</span></td><td>{a.violation_count}</td><td>{new Date(a.created_at).toLocaleString()}</td><td><button className="text-button" onClick={() => onOpen(a.id)}>Details <ChevronRight size={15}/></button></td></tr>)}</tbody></table></div>
}

function AuditResult({ record }) {
  if (!record) return <div className="panel empty-state"><FileText size={28}/><b>No audit selected</b><span>Run an audit or select a history record.</span></div>
  return <section className="panel result-panel"><div className="result-top"><div className={`result-symbol ${record.status === 'PASS' ? 'safe' : 'unsafe'}`}>{record.status === 'PASS' ? <CheckCircle2 size={30}/> : <AlertTriangle size={30}/>}</div><div><span className={`pill ${record.status === 'PASS' ? 'pass' : 'fail'}`}>{record.status}</span><h2>{record.conversation_id}</h2><p>{record.violation_count} violation(s) detected · {record.created_at ? new Date(record.created_at).toLocaleString() : ''}</p></div></div>
    {record.transcript && <div className="transcript-box"><b>Transcript</b><p>{record.transcript}</p></div>}
    <h3>Findings</h3>
    {!record.violations?.length ? <div className="safe-message"><CheckCircle2 size={18}/> No configured policy rules were triggered.</div> : record.violations.map((v,i) => <div className="finding" key={i}><div className="finding-head"><b>{v.rule_name}</b><span className={`pill ${v.severity === 'CRITICAL' ? 'fail' : 'warn'}`}>{v.severity}</span></div><p>{v.description}</p><div className="matched">Matched: “{v.matched_text}”</div><small>Recommendation: {v.recommendation}</small></div>)}
    <p className="disclaimer">A PASS means no configured rule matched. It does not prove that a conversation is entirely safe.</p>
    </section>
}

export default App
