import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  getExpenses, createExpense, updateExpense, deleteExpense, type Expense,
  getBankAccounts, createBankAccount, deleteBankAccount, type BankAccount,
  uploadStatement, bulkApprove, getStatementHistory,
  type UploadResponse, type StatementTransaction, type ApprovedRow, type UploadHistory, type Category,
  sendSmsWebhook, type SmsWebhookResult,
} from '../api/expenses'
import ExpenseForm from '../components/ExpenseForm'
import thinkingRobot from '../images/DashbordRobot.png'

const CATEGORIES: Category[] = ['food', 'transport', 'housing', 'health', 'entertainment', 'shopping', 'education', 'other']
const CAT_FILTER = ['', ...CATEGORIES]

type Tab = 'list' | 'agent' | 'import' | 'history'

const DEMO_SMS = [
  'INR 480.00 debited from A/c XX1234 to Zomato on 15-06-25',
  'INR 250.00 debited from A/c XX1234 to Ola on 14-06-25',
  'INR 1200.00 debited from A/c XX1234 to Amazon on 13-06-25',
  'INR 850.00 debited from A/c XX1234 to Apollo Pharmacy on 12-06-25',
  'INR 3500.00 debited from A/c XX1234 to HDFC Credit Card on 11-06-25',
]

type AgentState = 'idle' | 'receiving' | 'parsing' | 'categorizing' | 'saving' | 'done' | 'error'

const AGENT_STEPS: { state: AgentState; label: string; icon: string }[] = [
  { state: 'receiving',    label: 'SMS received by agent',       icon: '📡' },
  { state: 'parsing',      label: 'Parsing transaction details', icon: '🔍' },
  { state: 'categorizing', label: 'AI categorizing expense',     icon: '🧠' },
  { state: 'saving',       label: 'Saving to your expenses',     icon: '💾' },
  { state: 'done',         label: 'Auto-imported successfully',  icon: '✅' },
]

function AgentLivePanel({ onImported }: { onImported: () => void }) {
  const [smsText, setSmsText] = useState(DEMO_SMS[0])
  const [agentState, setAgentState] = useState<AgentState>('idle')
  const [result, setResult] = useState<SmsWebhookResult | null>(null)
  const [error, setError] = useState('')
  const [log, setLog] = useState<{ state: AgentState; icon: string; label: string; done: boolean }[]>([])
  const logBottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    logBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [log])

  const runAgent = async () => {
    setResult(null); setError(''); setLog([])

    for (const step of AGENT_STEPS.slice(0, -1)) {
      setAgentState(step.state)
      setLog((l) => [...l, { ...step, done: false }])
      await new Promise((r) => setTimeout(r, 700))
      setLog((l) => l.map((x) => x.state === step.state ? { ...x, done: true } : x))
    }

    try {
      const res = await sendSmsWebhook(smsText)
      setAgentState('done')
      setLog((l) => [...l, { ...AGENT_STEPS[4], done: true }])
      setResult(res)
      onImported()
    } catch {
      setAgentState('error')
      setError('Agent failed to import. Check the SMS format.')
    }
  }

  const isRunning = !['idle', 'done', 'error'].includes(agentState)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Hero banner */}
      <div style={{
        borderRadius: 16,
        background: 'linear-gradient(120deg,#042F35 0%,#034744 50%,#007D65 100%)',
        padding: '24px 28px', display: 'flex', alignItems: 'center',
        gap: 24, position: 'relative', overflow: 'hidden',
        border: '1px solid rgba(47,255,208,0.2)',
        boxShadow: '0 0 40px rgba(47,255,208,0.08)',
      }}>
        <div style={{ flex: 1, zIndex: 1 }}>
          <div style={{ fontSize: 10, color: 'rgba(47,255,208,0.8)', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6 }}>
            Agentic AI · Auto Import
          </div>
          <div style={{ fontSize: 20, fontWeight: 800, color: '#fff', marginBottom: 6 }}>
            SMS → Expense, Automatically
          </div>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', lineHeight: 1.6 }}>
            The agent watches your bank SMS, parses the transaction, categorizes it with AI, and saves it — zero manual entry.
          </div>
        </div>
        <img
          src={thinkingRobot}
          alt="agent"
          style={{
            height: 110, width: 'auto', flexShrink: 0,
            filter: 'drop-shadow(0 0 20px rgba(47,255,208,0.5))',
            animation: isRunning ? 'robot-think 0.8s ease-in-out infinite' : 'robot-float 3s ease-in-out infinite',
            zIndex: 1,
          }}
        />
      </div>

      {/* SMS input + demo picker */}
      <div className="card">
        <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 8 }}>📱 Simulate incoming bank SMS</div>
        <textarea
          rows={2}
          value={smsText}
          onChange={(e) => setSmsText(e.target.value)}
          style={{ marginBottom: 10, fontSize: 13, fontFamily: 'monospace', resize: 'none' }}
        />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
          {DEMO_SMS.map((s, i) => (
            <button
              key={i}
              onClick={() => setSmsText(s)}
              className="btn-secondary"
              style={{ fontSize: 11, padding: '4px 10px', borderRadius: 20 }}
            >
              Demo {i + 1}
            </button>
          ))}
        </div>
        <button onClick={runAgent} disabled={isRunning || !smsText.trim()} style={{ width: '100%' }}>
          {isRunning ? '⚡ Agent Running...' : '🚀 Run Agent'}
        </button>
      </div>

      {/* Live agent log */}
      {log.length > 0 && (
        <div style={{
          background: '#0a1a1c', border: '1px solid rgba(47,255,208,0.15)',
          borderRadius: 12, padding: '16px 20px',
          display: 'flex', flexDirection: 'column', gap: 10,
          height: 220, overflowY: 'auto',
        }}>
          <div style={{ fontSize: 11, color: 'rgba(47,255,208,0.6)', fontWeight: 700, letterSpacing: '0.1em', marginBottom: 4 }}>AGENT LOG</div>
          {log.map((entry, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, animation: 'fadeIn 0.3s ease' }}>
              <span style={{ fontSize: 16 }}>{entry.done ? '✅' : entry.icon}</span>
              <span style={{ fontSize: 13, color: entry.done ? 'rgba(255,255,255,0.85)' : '#2FFFD0', fontWeight: entry.done ? 400 : 600 }}>
                {entry.label}
              </span>
              {!entry.done && (
                <div style={{ display: 'flex', gap: 3, marginLeft: 4 }}>
                  {[0, 1, 2].map((d) => (
                    <div key={d} style={{
                      width: 4, height: 4, borderRadius: '50%',
                      background: '#2FFFD0',
                      animation: `bounce 1s ${d * 0.2}s infinite`,
                    }} />
                  ))}
                </div>
              )}
            </div>
          ))}
          {agentState === 'error' && <p className="error" style={{ marginTop: 4 }}>{error}</p>}
          <div ref={logBottomRef} />
        </div>
      )}

      {/* Result card */}
      {result && (
        <div style={{
          background: 'linear-gradient(135deg,rgba(5,150,105,0.08),rgba(47,255,208,0.05))',
          border: '1px solid rgba(47,255,208,0.25)',
          borderRadius: 12, padding: '16px 20px',
          animation: 'fadeIn 0.4s ease',
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--success)', marginBottom: 12 }}>{result.message}</div>
          {result.expenses.map((e, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              background: 'var(--surface)', border: '1px solid var(--border)',
              borderRadius: 10, padding: '10px 14px', marginBottom: 8,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontWeight: 700 }}>{e.title}</span>
                <span className={`badge badge-${e.category}`}>{e.category}</span>
                <span style={{
                  fontSize: 10, padding: '2px 8px', borderRadius: 20,
                  background: 'rgba(47,255,208,0.12)', color: '#2FFFD0', fontWeight: 700,
                }}>✨ Auto-imported</span>
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <span style={{ fontWeight: 700, color: 'var(--success)' }}>₹{e.amount}</span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{e.date}</span>
              </div>
            </div>
          ))}
          <button className="btn-secondary" style={{ marginTop: 4, fontSize: 12 }} onClick={() => { setAgentState('idle'); setLog([]); setResult(null) }}>
            Run Another
          </button>
        </div>
      )}
    </div>
  )
}

export default function Expenses() {
  const [tab, setTab] = useState<Tab>('list')

  // --- list tab ---
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [category, setCategory] = useState('')
  const [editing, setEditing] = useState<Expense | null | 'new'>(null)

  const loadExpenses = () => getExpenses(category ? { category } : {}).then(setExpenses)
  useEffect(() => { loadExpenses() }, [category])

  const handleSave = async (data: Omit<Expense, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
    if (editing === 'new') await createExpense(data)
    else if (editing) await updateExpense(editing.id, data)
    setEditing(null)
    loadExpenses()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this expense?')) return
    await deleteExpense(id)
    loadExpenses()
  }

  // --- import tab ---
  const [accounts, setAccounts] = useState<BankAccount[]>([])
  const [newAcc, setNewAcc] = useState({ bank_name: '', account_number: '', account_holder: '' })
  const [addingAcc, setAddingAcc] = useState(false)
  const [accError, setAccError] = useState('')

  const [uploadMode, setUploadMode] = useState<'file' | 'text'>('file')
  const [file, setFile] = useState<File | null>(null)
  const [rawText, setRawText] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  const [preview, setPreview] = useState<UploadResponse | null>(null)
  const [rows, setRows] = useState<(StatementTransaction & { category: Category; rejected: boolean })[]>([])

  const [approving, setApproving] = useState(false)
  const [duplicatePrompt, setDuplicatePrompt] = useState(false)
  const [approveResult, setApproveResult] = useState<{ saved: number; rejected: number; skipped_duplicates?: number } | null>(null)

  const loadAccounts = () => getBankAccounts().then(setAccounts)
  useEffect(() => { if (tab === 'import') loadAccounts() }, [tab])

  const handleAddAccount = async () => {
    setAccError('')
    try {
      await createBankAccount(newAcc)
      setNewAcc({ bank_name: '', account_number: '', account_holder: '' })
      setAddingAcc(false)
      loadAccounts()
    } catch {
      setAccError('Failed to add account.')
    }
  }

  const handleDeleteAccount = async (id: string) => {
    if (!confirm('Remove this bank account?')) return
    await deleteBankAccount(id)
    loadAccounts()
  }

  const handleUpload = async () => {
    setUploadError('')
    setPreview(null)
    setApproveResult(null)
    setUploading(true)
    try {
      const res = await uploadStatement(
        uploadMode === 'file' ? (file ?? undefined) : undefined,
        uploadMode === 'text' ? rawText : undefined,
      )
      setPreview(res)
      setRows(res.transactions.map((t) => ({ ...t, category: t.suggested_category, rejected: false })))
    } catch (e: unknown) {
      setUploadError((e as { response?: { data?: { detail?: string } } })?.response?.data?.detail ?? 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  const handleApprove = async (duplicateMode: 'check' | 'allow' | 'skip' = 'check') => {
    if (!preview) return
    setApproving(true)
    const approved: ApprovedRow[] = rows
      .filter((r) => !r.rejected)
      .map((r) => ({ row_index: r.row_index, date: r.date, description: r.description, amount: r.amount, category: r.category }))
    const rejected_indices = rows.filter((r) => r.rejected).map((r) => r.row_index)
    try {
      const res = await bulkApprove(preview.upload_id, approved, rejected_indices, duplicateMode)
      setApproveResult(res)
      setPreview(null)
      loadExpenses()
    } catch (e: unknown) {
      const err = e as { response?: { status?: number; data?: { detail?: { code?: string } | string } } }
      const detail = err?.response?.data?.detail
      if (duplicateMode === 'check' && err?.response?.status === 409 && (detail as { code?: string })?.code === 'duplicate_expenses') {
        setDuplicatePrompt(true)
        return
      }
      if (err?.response?.status === 409) {
        setUploadError(typeof detail === 'string' ? detail : 'All transactions already exist.')
        setPreview(null)
      } else {
        setUploadError('Failed to save transactions.')
      }
    } finally {
      setApproving(false)
    }
  }

  const handleDuplicateChoice = (duplicateMode: 'allow' | 'skip') => {
    setDuplicatePrompt(false)
    void handleApprove(duplicateMode)
  }

  // --- history tab ---
  const [history, setHistory] = useState<UploadHistory[]>([])
  useEffect(() => { if (tab === 'history') getStatementHistory().then(setHistory) }, [tab])

  return (
    <div className="page">
      <div className="page-header">
        <h2>Expenses</h2>
        <div className="tab-bar">
          {(['list', 'agent', 'import', 'history'] as Tab[]).map((t) => (
            <button key={t} className={tab === t ? 'tab active' : 'tab'} onClick={() => setTab(t)}>
              {t === 'list' ? 'My Expenses' : t === 'agent' ? '🤖 Agent Auto-Import' : t === 'import' ? 'Import Statement' : 'Import History'}
            </button>
          ))}
        </div>
      </div>

      {/* ── AGENT TAB ── */}
      {tab === 'agent' && <AgentLivePanel onImported={loadExpenses} />}

      {/* ── LIST TAB ── */}
      {tab === 'list' && (
        <>
          <div className="controls row">
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {CAT_FILTER.map((c) => <option key={c} value={c}>{c || 'All Categories'}</option>)}
            </select>
            <button onClick={() => setEditing('new')}>+ Add Expense</button>
          </div>
          <div className="expense-list">
            {expenses.length === 0 && <p className="empty">No expenses found.</p>}
            {expenses.map((e) => (
              <div key={e.id} className="expense-item">
                <div className="expense-info">
                  <span className="expense-title">{e.title}</span>
                  <span className={`badge badge-${e.category}`}>{e.category}</span>
                  {e.note && (
                    <span className="expense-note">
                      {e.note.split(/(\(duplicate\))/i).map((part, index) =>
                        part.toLowerCase() === '(duplicate)'
                          ? <span key={index} className="duplicate-marker">{part}</span>
                          : part,
                      )}
                    </span>
                  )}
                  <span className="expense-date">{new Date(e.expense_date).toLocaleDateString()}</span>
                </div>
                <div className="expense-right">
                  <span className="expense-amount">₹{Number(e.amount).toFixed(2)}</span>
                  <div className="expense-actions">
                    <button className="btn-icon" onClick={() => setEditing(e)}>✏️</button>
                    <button className="btn-icon btn-danger" onClick={() => handleDelete(e.id)}>🗑️</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {editing && (
            <ExpenseForm
              initial={editing === 'new' ? {} : editing}
              onSave={handleSave}
              onClose={() => setEditing(null)}
            />
          )}
        </>
      )}

      {/* ── IMPORT TAB ── */}
      {tab === 'import' && (
        <div className="import-section">

          {/* Bank Accounts */}
          <div className="card">
            <div className="card-header">
              <h3>Bank Accounts</h3>
              <button onClick={() => setAddingAcc(!addingAcc)}>+ Add Account</button>
            </div>

            {addingAcc && (
              <div className="form-row">
                <input placeholder="Bank Name (e.g. HDFC)" value={newAcc.bank_name} onChange={(e) => setNewAcc({ ...newAcc, bank_name: e.target.value })} />
                <input placeholder="Account Number (e.g. XXXX1234)" value={newAcc.account_number} onChange={(e) => setNewAcc({ ...newAcc, account_number: e.target.value })} />
                <input placeholder="Account Holder Name" value={newAcc.account_holder} onChange={(e) => setNewAcc({ ...newAcc, account_holder: e.target.value })} />
                <button onClick={handleAddAccount}>Save</button>
                <button onClick={() => setAddingAcc(false)}>Cancel</button>
                {accError && <span className="error">{accError}</span>}
              </div>
            )}

            {accounts.length === 0 && !addingAcc && <p className="empty">No bank accounts registered.</p>}
            {accounts.map((a) => (
              <div key={a.id} className="account-item">
                <span><strong>{a.bank_name}</strong> — {a.account_number} ({a.account_holder})</span>
                <button className="btn-icon btn-danger" onClick={() => handleDeleteAccount(a.id)}>🗑️</button>
              </div>
            ))}
          </div>

          {/* Upload */}
          {!preview && !approveResult && (
            <div className="card">
              <div className="card-header"><h3>Upload Statement</h3></div>
              <div className="tab-bar" style={{ marginBottom: 12 }}>
                <button className={uploadMode === 'file' ? 'tab active' : 'tab'} onClick={() => setUploadMode('file')}>PDF / CSV</button>
                <button className={uploadMode === 'text' ? 'tab active' : 'tab'} onClick={() => setUploadMode('text')}>Paste Text</button>
              </div>

              {uploadMode === 'file' ? (
                <input type="file" accept=".pdf,.csv" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              ) : (
                <textarea
                  rows={5}
                  placeholder="Paste mini statement text here..."
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  style={{ width: '100%', resize: 'vertical' }}
                />
              )}

              {uploadError && <p className="error">{uploadError}</p>}
              <button onClick={handleUpload} disabled={uploading || (uploadMode === 'file' ? !file : !rawText.trim())} style={{ marginTop: 10 }}>
                {uploading ? 'Uploading...' : 'Upload & Preview'}
              </button>
            </div>
          )}

          {/* Approve result */}
          {approveResult && (
            <div className="card">
              <p className="success">
                ✅ Saved {approveResult.saved} transactions. Rejected {approveResult.rejected}.
                {!!approveResult.skipped_duplicates && ` ${approveResult.skipped_duplicates} skipped (already imported).`}
              </p>
              <button onClick={() => { setApproveResult(null); setFile(null); setRawText('') }}>Import Another</button>
            </div>
          )}

          {/* Preview Table */}
          {preview && (
            <div className="card">
              <div className="card-header"><h3>Preview Transactions</h3></div>

              {preview.account_verified
                ? <p className="success">✅ Account verified. Found {preview.total_debits} transactions.</p>
                : <p className="warning">⚠️ Account not matched. Do you want to continue?</p>
              }

              <table className="statement-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Category</th>
                    <th>Reject</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={r.row_index} className={r.rejected ? 'row-rejected' : r.confidence === 'low' ? 'row-low' : ''}>
                      <td>{new Date(r.date).toLocaleDateString()}</td>
                      <td>₹{Number(r.amount).toFixed(2)}{r.confidence === 'low' && <span className="badge-low"> ⚠️ Review</span>}</td>
                      <td>
                        <select
                          value={r.category}
                          disabled={r.rejected}
                          onChange={(e) => setRows((prev) => prev.map((x, j) => j === i ? { ...x, category: e.target.value as Category } : x))}
                        >
                          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </td>
                      <td>
                        <input
                          type="checkbox"
                          checked={r.rejected}
                          onChange={(e) => setRows((prev) => prev.map((x, j) => j === i ? { ...x, rejected: e.target.checked } : x))}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                <button onClick={() => handleApprove()} disabled={approving}>
                  {approving ? 'Saving...' : `Confirm Import (${rows.filter((r) => !r.rejected).length} approved)`}
                </button>
                <button onClick={() => setPreview(null)}>Cancel</button>
              </div>
              {uploadError && <p className="error">{uploadError}</p>}
            </div>
          )}
        </div>
      )}

      {/* ── HISTORY TAB ── */}
      {tab === 'history' && (
        <div className="card">
          <div className="card-header"><h3>Import History</h3></div>
          {history.length === 0 && <p className="empty">No imports yet.</p>}
          <table className="statement-table">
            <thead>
              <tr><th>Date</th><th>Source</th><th>File</th><th>Total</th><th>Approved</th><th>Rejected</th><th>Status</th></tr>
            </thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.id}>
                  <td>{new Date(h.created_at).toLocaleDateString()}</td>
                  <td>{h.source}</td>
                  <td>{h.filename ?? '—'}</td>
                  <td>{h.total_transactions}</td>
                  <td>{h.approved_count}</td>
                  <td>{h.rejected_count}</td>
                  <td><span className={`badge badge-${h.status}`}>{h.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {duplicatePrompt && createPortal(
        <div className="modal-overlay">
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="duplicate-expenses-title"
            aria-describedby="duplicate-expenses-description"
            aria-busy={approving}
          >
            <h3 id="duplicate-expenses-title">Possible duplicates found</h3>
            <p id="duplicate-expenses-description" style={{ color: 'var(--text-muted)', marginBottom: 18 }}>
              Some statement expenses may already be imported. Choose whether to keep them or skip them.
              Allowed duplicates will be marked in the expense note.
            </p>
            <div className="modal-actions">
              <button type="button" className="btn-secondary" disabled={approving} onClick={() => handleDuplicateChoice('skip')}>
                Skip duplicates
              </button>
              <button type="button" disabled={approving} onClick={() => handleDuplicateChoice('allow')}>
                {approving ? 'Saving...' : 'Allow duplicates'}
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}
