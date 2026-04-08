import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import {
  ArrowLeft, Edit2, Send, MessageSquare, Clock, Paperclip,
  ChevronRight, CheckCircle2, XCircle, AlertCircle, RotateCcw,
  FileText, Users, Save, X,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import {
  getStatusBadgeClass, getPriorityBadgeClass, getSLAStatus,
  getSLABadgeClass, getDaysRemaining, getApprovalBadgeClass, generateId,
} from '../../utils/slaUtils'
import { ROLES, STATUSES, SENIORITY_LEVELS } from '../../data/initialData'

const fmt = (ts) => {
  try { return format(parseISO(ts), 'MMM d, yyyy HH:mm') } catch { return ts || '—' }
}

function Section({ title, icon: Icon, children }) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4">
        {Icon && <Icon className="w-4 h-4 text-gray-400" />}
        <h3 className="font-semibold text-gray-800">{title}</h3>
      </div>
      {children}
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div className="flex gap-2 py-1.5 border-b border-gray-50 last:border-0">
      <span className="text-sm text-gray-400 w-36 flex-shrink-0">{label}</span>
      <span className="text-sm text-gray-800 flex-1">{value || '—'}</span>
    </div>
  )
}

function StatusStepper({ current }) {
  const steps = STATUSES
  const idx = steps.indexOf(current)
  return (
    <div className="flex items-center gap-0">
      {steps.map((s, i) => (
        <div key={s} className="flex items-center">
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
            i < idx  ? 'bg-brand-100 text-brand-700' :
            i === idx ? 'bg-brand-600 text-white' :
                        'bg-gray-100 text-gray-400'
          }`}>
            {i < idx && <CheckCircle2 className="w-3 h-3" />}
            {s}
          </div>
          {i < steps.length - 1 && (
            <ChevronRight className={`w-4 h-4 mx-0.5 ${i < idx ? 'text-brand-400' : 'text-gray-300'}`} />
          )}
        </div>
      ))}
    </div>
  )
}

function EstimationPanel({ request, onSave }) {
  const { state } = useApp()
  const [est, setEst] = useState(() => JSON.parse(JSON.stringify(request.estimation)))
  const [editing, setEditing] = useState(!request.estimation.submitted)

  const applyTemplate = (tmplId) => {
    const tmpl = state.templates.find(t => t.id === tmplId)
    if (!tmpl) return
    setEst(prev => ({
      ...prev,
      templateId: tmplId,
      roles: Object.fromEntries(
        ROLES.map(r => [r, { ...prev.roles[r], mandays: tmpl.roles[r] || 0 }])
      ),
      assumptions: tmpl.assumptions || prev.assumptions,
    }))
  }

  const setRole = (role, field, val) => {
    setEst(prev => ({
      ...prev,
      roles: { ...prev.roles, [role]: { ...prev.roles[role], [field]: val } },
    }))
  }

  const isRFP = request.requestType === 'RFP'

  return (
    <div className="space-y-4">
      {/* Template picker */}
      {editing && (
        <div className="flex items-center gap-3">
          <label className="text-sm text-gray-600 flex-shrink-0">Apply template:</label>
          <select
            className="form-select flex-1 h-8 text-xs"
            value={est.templateId}
            onChange={e => applyTemplate(e.target.value)}
          >
            <option value="">— Select a template —</option>
            {state.templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <Link to="/templates" className="text-xs text-brand-600 hover:underline whitespace-nowrap">
            Manage templates
          </Link>
        </div>
      )}

      {/* Roles table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left px-3 py-2 text-xs font-medium text-gray-500">Role</th>
              {isRFP
                ? <th className="text-left px-3 py-2 text-xs font-medium text-gray-500">Mandays</th>
                : <>
                    <th className="text-left px-3 py-2 text-xs font-medium text-gray-500">Resources</th>
                    <th className="text-left px-3 py-2 text-xs font-medium text-gray-500">Duration</th>
                  </>
              }
              <th className="text-left px-3 py-2 text-xs font-medium text-gray-500">Seniority</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {ROLES.map(role => (
              <tr key={role}>
                <td className="px-3 py-2 font-medium text-gray-700">{role}</td>
                {isRFP ? (
                  <td className="px-3 py-2">
                    {editing
                      ? <input type="number" min="0" className="form-input h-7 w-20 text-xs"
                          value={est.roles[role]?.mandays ?? 0}
                          onChange={e => setRole(role, 'mandays', e.target.value)} />
                      : <span>{est.roles[role]?.mandays ?? 0} md</span>
                    }
                  </td>
                ) : (
                  <>
                    <td className="px-3 py-2">
                      {editing
                        ? <input type="number" min="0" className="form-input h-7 w-20 text-xs"
                            value={est.roles[role]?.resources ?? 0}
                            onChange={e => setRole(role, 'resources', e.target.value)} />
                        : <span>{est.roles[role]?.resources ?? 0}</span>
                      }
                    </td>
                    <td className="px-3 py-2">
                      {editing
                        ? <input type="text" className="form-input h-7 w-24 text-xs"
                            placeholder="e.g. 6 months"
                            value={est.roles[role]?.duration ?? ''}
                            onChange={e => setRole(role, 'duration', e.target.value)} />
                        : <span>{est.roles[role]?.duration || '—'}</span>
                      }
                    </td>
                  </>
                )}
                <td className="px-3 py-2">
                  {editing
                    ? <select className="form-select h-7 text-xs w-28"
                        value={est.roles[role]?.seniority ?? 'Mid'}
                        onChange={e => setRole(role, 'seniority', e.target.value)}>
                        {SENIORITY_LEVELS.map(s => <option key={s}>{s}</option>)}
                      </select>
                    : <span className="badge-blue badge text-xs">{est.roles[role]?.seniority || 'Mid'}</span>
                  }
                </td>
              </tr>
            ))}
          </tbody>
          {isRFP && (
            <tfoot className="bg-gray-50">
              <tr>
                <td className="px-3 py-2 text-xs font-semibold text-gray-600">Total</td>
                <td className="px-3 py-2 text-xs font-semibold text-gray-800">
                  {ROLES.reduce((s, r) => s + Number(est.roles[r]?.mandays || 0), 0)} md
                </td>
                <td className="px-3 py-2"></td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {/* Assumptions / Risks / Duration */}
      <div className="grid grid-cols-1 gap-3">
        {!isRFP && (
          <div>
            <label className="form-label text-xs">Overall Duration</label>
            {editing
              ? <input type="text" className="form-input h-8 text-sm" placeholder="e.g. 6 months"
                  value={est.duration} onChange={e => setEst(p => ({ ...p, duration: e.target.value }))} />
              : <p className="text-sm text-gray-700 mt-1">{est.duration || '—'}</p>
            }
          </div>
        )}
        <div>
          <label className="form-label text-xs">Assumptions</label>
          {editing
            ? <textarea className="form-textarea text-sm" rows={3} placeholder="List assumptions..."
                value={est.assumptions} onChange={e => setEst(p => ({ ...p, assumptions: e.target.value }))} />
            : <p className="text-sm text-gray-700 whitespace-pre-wrap">{est.assumptions || '—'}</p>
          }
        </div>
        {isRFP && (
          <div>
            <label className="form-label text-xs">Risks</label>
            {editing
              ? <textarea className="form-textarea text-sm" rows={2} placeholder="List key risks..."
                  value={est.risks} onChange={e => setEst(p => ({ ...p, risks: e.target.value }))} />
              : <p className="text-sm text-gray-700 whitespace-pre-wrap">{est.risks || '—'}</p>
            }
          </div>
        )}
      </div>

      {/* Actions */}
      {editing ? (
        <div className="flex gap-2 pt-2">
          <button onClick={() => { onSave(est, false); setEditing(false) }} className="btn-secondary text-xs h-8">
            <Save className="w-3.5 h-3.5" /> Save Draft
          </button>
          <button onClick={() => { onSave(est, true); setEditing(false) }} className="btn-primary text-xs h-8">
            <Send className="w-3.5 h-3.5" /> Submit for Approval
          </button>
        </div>
      ) : (
        !request.approval?.status?.match(/^(Approved|Rejected)$/) && (
          <button onClick={() => setEditing(true)} className="btn-secondary text-xs h-8">
            <Edit2 className="w-3.5 h-3.5" /> Edit Estimation
          </button>
        )
      )}
    </div>
  )
}

function ApprovalPanel({ request }) {
  const { dispatch, state } = useApp()
  const [comment, setComment] = useState({ dm: '', dh: '' })

  const act = (level, decision) => {
    const key = level === 'demandManager' ? 'dm' : 'dh'
    dispatch({ type: 'APPROVAL_ACTION', payload: { id: request.id, level, decision, comment: comment[key] } })
    setComment(prev => ({ ...prev, [key]: '' }))
  }

  const isDM = state.currentUser.role === 'Demand Manager' || state.currentUser.role === 'Admin'
  const isDH = state.currentUser.role === 'Delivery Head' || state.currentUser.role === 'Admin'

  const ApprovalLevel = ({ level, label, data, canAct }) => {
    const key = level === 'demandManager' ? 'dm' : 'dh'
    const done = data.status !== 'Pending'
    return (
      <div className="border border-gray-200 rounded-xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-800">{label}</p>
            <p className="text-xs text-gray-400 mt-0.5">
              {data.required === false ? 'Not required' : done ? fmt(data.timestamp) : 'Awaiting action'}
            </p>
          </div>
          <span className={getApprovalBadgeClass(data.status)}>{data.status}</span>
        </div>

        {data.comment && (
          <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600 italic">
            "{data.comment}"
          </div>
        )}

        {canAct && !done && data.status !== 'N/A' && request.approval.status === 'Pending' && (
          <div className="space-y-2">
            <textarea
              className="form-textarea text-sm" rows={2}
              placeholder="Optional comment..."
              value={comment[key]}
              onChange={e => setComment(prev => ({ ...prev, [key]: e.target.value }))}
            />
            <div className="flex gap-2">
              <button onClick={() => act(level, 'Approved')} className="btn-success text-xs h-8">
                <CheckCircle2 className="w-3.5 h-3.5" /> Approve
              </button>
              <button onClick={() => act(level, 'Changes Requested')} className="btn-secondary text-xs h-8">
                <RotateCcw className="w-3.5 h-3.5" /> Request Changes
              </button>
              <button onClick={() => act(level, 'Rejected')} className="btn-danger text-xs h-8">
                <XCircle className="w-3.5 h-3.5" /> Reject
              </button>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <ApprovalLevel
        level="demandManager"
        label="Demand Manager (Mandatory)"
        data={request.approval.demandManager}
        canAct={isDM}
      />
      <ApprovalLevel
        level="deliveryHead"
        label={`Delivery Head ${request.approval.deliveryHead.required ? '(Required — High Priority / Large Effort)' : '(Not required)'}`}
        data={request.approval.deliveryHead}
        canAct={isDH && request.approval.deliveryHead.required}
      />
    </div>
  )
}

export default function RequestDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { state, dispatch } = useApp()
  const [commentText, setCommentText] = useState('')
  const [activeTab, setActiveTab] = useState('details')

  const request = state.requests.find(r => r.id === id)
  if (!request) return (
    <div className="text-center py-20 text-gray-400">
      <FileText className="w-12 h-12 mx-auto mb-3 opacity-40" />
      <p className="text-lg font-medium">Request not found</p>
      <Link to="/requests" className="text-brand-600 hover:underline text-sm mt-2 inline-block">
        ← Back to requests
      </Link>
    </div>
  )

  const handleStatusChange = (newStatus) => {
    dispatch({ type: 'UPDATE_STATUS', payload: { id, status: newStatus } })
  }

  const handleEstimationSave = (est, submit) => {
    if (submit) {
      dispatch({ type: 'SUBMIT_ESTIMATION', payload: { id, estimation: est } })
    } else {
      dispatch({ type: 'UPDATE_REQUEST', payload: { id, estimation: est } })
    }
  }

  const handleComment = () => {
    if (!commentText.trim()) return
    dispatch({ type: 'ADD_COMMENT', payload: { id, text: commentText } })
    setCommentText('')
  }

  const reviewStatus = getSLAStatus(request.sla?.reviewDeadline)
  const estStatus = getSLAStatus(request.sla?.estimationDeadline)

  const tabs = [
    { id: 'details', label: 'Details' },
    { id: 'estimation', label: 'Estimation' + (request.estimation?.submitted ? ' ✓' : '') },
    { id: 'approval', label: 'Approval' },
    { id: 'activity', label: 'Activity' },
  ]

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-start gap-3">
        <button onClick={() => navigate('/requests')}
          className="mt-1 p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">{request.id}</span>
            <span className={request.requestType === 'RFP' ? 'badge-purple badge' : 'badge-blue badge'}>
              {request.requestType}
            </span>
            <span className={getPriorityBadgeClass(request.priority)}>{request.priority}</span>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mt-1">{request.clientName}</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            Requested by {request.requestedBy} · Created {fmt(request.createdAt)}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Link to={`/requests/${id}/edit`} className="btn-secondary text-xs h-8">
            <Edit2 className="w-3.5 h-3.5" /> Edit
          </Link>
          {request.status !== 'Done' && (
            <select
              className="form-select h-8 text-xs pr-8 w-auto"
              value={request.status}
              onChange={e => handleStatusChange(e.target.value)}
            >
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          )}
        </div>
      </div>

      {/* Status stepper */}
      <div className="card px-5 py-3">
        <StatusStepper current={request.status} />
      </div>

      {/* SLA banner */}
      {request.status !== 'Done' && (
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Review SLA', status: reviewStatus, deadline: request.sla?.reviewDeadline },
            { label: 'Estimation SLA', status: estStatus, deadline: request.sla?.estimationDeadline },
          ].map(({ label, status, deadline }) => (
            <div key={label} className={`card px-4 py-3 flex items-center justify-between border-l-4 ${
              status === 'Breached' ? 'border-red-500' :
              status === 'At Risk'  ? 'border-amber-400' :
                                      'border-emerald-400'
            }`}>
              <div>
                <p className="text-xs text-gray-500">{label}</p>
                <p className="text-sm font-medium text-gray-800">
                  {deadline ? fmt(deadline) : '—'}
                </p>
              </div>
              <div className="text-right">
                <span className={getSLABadgeClass(status)}>{status}</span>
                <p className="text-xs text-gray-400 mt-1">{getDaysRemaining(deadline)}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-0 -mb-px">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-brand-600 text-brand-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab content */}
      {activeTab === 'details' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">
            <Section title="Request Information" icon={FileText}>
              <InfoRow label="Business Objective" value={request.businessObjective} />
              <InfoRow label="Scope Boundaries" value={request.scopeBoundaries} />
              <InfoRow label="Deliverables" value={request.deliverables} />
              <InfoRow label="Requested Date" value={request.requestedDate ? fmt(request.requestedDate) : '—'} />
            </Section>

            {/* Attachments */}
            <Section title={`Attachments (${request.attachments?.length || 0})`} icon={Paperclip}>
              {request.attachments?.length > 0 ? (
                <ul className="space-y-2">
                  {request.attachments.map(att => (
                    <li key={att.id} className="flex items-center gap-3 p-2.5 bg-gray-50 rounded-lg border border-gray-200">
                      <Paperclip className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <span className="text-sm text-gray-700 flex-1 truncate">{att.name}</span>
                      <span className="text-xs text-gray-400">{att.uploadedAt ? fmt(att.uploadedAt) : ''}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-400">No attachments</p>
              )}
            </Section>
          </div>

          <div className="space-y-4">
            <Section title="Assignment" icon={Users}>
              <InfoRow label="Owner" value={request.owner} />
              <InfoRow label="Status" value={
                <span className={getStatusBadgeClass(request.status)}>{request.status}</span>
              } />
              <InfoRow label="Priority" value={
                <span className={getPriorityBadgeClass(request.priority)}>{request.priority}</span>
              } />
              <InfoRow label="Approval" value={
                <span className={getApprovalBadgeClass(request.approval?.status)}>{request.approval?.status || '—'}</span>
              } />
            </Section>

            {/* Comments */}
            <Section title={`Comments (${request.comments?.length || 0})`} icon={MessageSquare}>
              <div className="space-y-3 mb-3 max-h-64 overflow-y-auto">
                {request.comments?.length === 0 && (
                  <p className="text-sm text-gray-400">No comments yet.</p>
                )}
                {request.comments?.map(c => (
                  <div key={c.id} className="bg-gray-50 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold text-gray-700">{c.author}</span>
                      <span className="badge-gray badge text-xs">{c.role}</span>
                      <span className="text-xs text-gray-400 ml-auto">{fmt(c.timestamp)}</span>
                    </div>
                    <p className="text-sm text-gray-600">{c.text}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  className="form-input h-8 text-sm flex-1"
                  placeholder="Add a comment..."
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleComment()}
                />
                <button onClick={handleComment} disabled={!commentText.trim()} className="btn-primary h-8 text-xs px-3">
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </Section>
          </div>
        </div>
      )}

      {activeTab === 'estimation' && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">
              Estimation — {request.requestType}
            </h3>
            {request.estimation?.submitted && (
              <span className="badge-green badge">Submitted</span>
            )}
          </div>
          <EstimationPanel request={request} onSave={handleEstimationSave} />
        </div>
      )}

      {activeTab === 'approval' && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Approval Workflow</h3>
            <span className={getApprovalBadgeClass(request.approval?.status)}>
              {request.approval?.status || '—'}
            </span>
          </div>
          {!request.estimation?.submitted ? (
            <div className="text-center py-8 text-gray-400">
              <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Submit an estimation first to start the approval workflow.</p>
              <button onClick={() => setActiveTab('estimation')} className="btn-primary mt-3 text-xs h-8">
                Go to Estimation
              </button>
            </div>
          ) : (
            <ApprovalPanel request={request} />
          )}
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="card p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Activity Log</h3>
          <ol className="relative border-l-2 border-gray-100 ml-2 space-y-4">
            {[...request.activityLog].reverse().map((entry) => (
              <li key={entry.id} className="ml-4">
                <div className="absolute -left-1.5 mt-1 w-3 h-3 rounded-full bg-brand-400 border-2 border-white" />
                <p className="text-sm font-medium text-gray-800">{entry.action}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {entry.actor} · {fmt(entry.timestamp)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}
