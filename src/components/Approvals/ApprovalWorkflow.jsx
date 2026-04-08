import { useState } from 'react'
import { Link } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import {
  CheckCircle2, XCircle, RotateCcw, AlertCircle,
  ChevronDown, ChevronUp, Clock, Filter,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import {
  getStatusBadgeClass, getPriorityBadgeClass,
  getApprovalBadgeClass, getSLAStatus, getSLABadgeClass,
} from '../../utils/slaUtils'
import { ROLES } from '../../data/initialData'

const fmt = (ts) => {
  try { return format(parseISO(ts), 'MMM d, yyyy HH:mm') } catch { return '—' }
}

function ApprovalCard({ request, onAction, currentUser }) {
  const [expanded, setExpanded] = useState(false)
  const [comments, setComments] = useState({ demandManager: '', deliveryHead: '' })

  const isDM = currentUser.role === 'Demand Manager' || currentUser.role === 'Admin'
  const isDH = currentUser.role === 'Delivery Head' || currentUser.role === 'Admin'

  const act = (level, decision) => {
    onAction(request.id, level, decision, comments[level])
    setComments(prev => ({ ...prev, [level]: '' }))
  }

  const est = request.estimation?.roles || {}
  const isRFP = request.requestType === 'RFP'
  const totalMd = ROLES.reduce((s, r) => s + Number(est[r]?.mandays || 0), 0)

  const overallStatus = request.approval?.status || 'Pending'
  const dmStatus = request.approval?.demandManager?.status || 'Pending'
  const dhRequired = request.approval?.deliveryHead?.required
  const dhStatus = request.approval?.deliveryHead?.status || 'Pending'

  const dmDone = dmStatus !== 'Pending'
  const dhDone = !dhRequired || dhStatus !== 'Pending'
  const canActDM = isDM && !dmDone && overallStatus === 'Pending'
  const canActDH = isDH && dhRequired && !dhDone && dmStatus === 'Approved' && overallStatus === 'Pending'

  const reviewSLA = getSLAStatus(request.sla?.reviewDeadline)
  const estSLA = getSLAStatus(request.sla?.estimationDeadline)

  return (
    <div className={`card border-l-4 overflow-hidden ${
      overallStatus === 'Approved' ? 'border-emerald-400' :
      overallStatus === 'Rejected' ? 'border-red-400' :
      overallStatus === 'Changes Requested' ? 'border-amber-400' :
      'border-brand-400'
    }`}>
      {/* Card header */}
      <div className="px-5 py-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <Link to={`/requests/${request.id}`}
                className="font-mono text-xs text-brand-600 hover:underline bg-brand-50 px-2 py-0.5 rounded">
                {request.id}
              </Link>
              <span className={request.requestType === 'RFP' ? 'badge-purple badge' : 'badge-blue badge'}>
                {request.requestType}
              </span>
              <span className={getPriorityBadgeClass(request.priority)}>{request.priority}</span>
              {isRFP && <span className="badge-gray badge">{totalMd} md total</span>}
              {(reviewSLA !== 'On Track' || estSLA !== 'On Track') && (
                <span className={getSLABadgeClass(reviewSLA !== 'On Track' ? reviewSLA : estSLA)}>
                  SLA: {reviewSLA !== 'On Track' ? reviewSLA : estSLA}
                </span>
              )}
            </div>
            <h3 className="font-semibold text-gray-900">{request.clientName}</h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Requested by {request.requestedBy} · Owner: {request.owner || '—'} · Submitted {fmt(request.updatedAt)}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className={getApprovalBadgeClass(overallStatus)}>{overallStatus}</span>
            <button onClick={() => setExpanded(e => !e)}
              className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Progress indicators */}
        <div className="flex items-center gap-3 mt-3">
          <div className="flex items-center gap-1.5">
            {dmDone
              ? <CheckCircle2 className={`w-4 h-4 ${dmStatus === 'Approved' ? 'text-emerald-500' : 'text-red-400'}`} />
              : <Clock className="w-4 h-4 text-amber-400" />
            }
            <span className="text-xs text-gray-600">Demand Manager</span>
            <span className={`badge text-xs ${getApprovalBadgeClass(dmStatus)}`}>{dmStatus}</span>
          </div>
          <span className="text-gray-300">→</span>
          <div className="flex items-center gap-1.5">
            {!dhRequired
              ? <span className="text-xs text-gray-400 italic">Not required</span>
              : dhDone
                ? <CheckCircle2 className={`w-4 h-4 ${dhStatus === 'Approved' ? 'text-emerald-500' : 'text-red-400'}`} />
                : <Clock className="w-4 h-4 text-gray-300" />
            }
            {dhRequired && (
              <>
                <span className="text-xs text-gray-600">Delivery Head</span>
                <span className={`badge text-xs ${getApprovalBadgeClass(dhStatus)}`}>{dhStatus}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="border-t border-gray-100 px-5 py-4 space-y-5 bg-gray-50/50">

          {/* Estimation summary */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Estimation Summary</p>
            <div className="grid grid-cols-5 gap-2">
              {ROLES.map(role => (
                <div key={role} className="bg-white rounded-lg border border-gray-200 p-3 text-center">
                  <p className="text-xs text-gray-400 font-medium">{role}</p>
                  <p className="text-sm font-bold text-gray-800 mt-1">
                    {isRFP
                      ? `${est[role]?.mandays || 0} md`
                      : `${est[role]?.resources || 0} res`
                    }
                  </p>
                  <p className="text-xs text-gray-400">{est[role]?.seniority || 'Mid'}</p>
                </div>
              ))}
            </div>
            {request.estimation?.assumptions && (
              <div className="mt-2 p-3 bg-white rounded-lg border border-gray-200 text-xs text-gray-600">
                <span className="font-medium">Assumptions: </span>{request.estimation.assumptions}
              </div>
            )}
            {isRFP && request.estimation?.risks && (
              <div className="mt-2 p-3 bg-white rounded-lg border border-gray-200 text-xs text-gray-600">
                <span className="font-medium">Risks: </span>{request.estimation.risks}
              </div>
            )}
          </div>

          {/* Approval levels */}
          {[
            {
              key: 'demandManager',
              label: 'Demand Manager',
              badge: 'Mandatory',
              data: request.approval?.demandManager,
              canAct: canActDM,
            },
            ...(dhRequired ? [{
              key: 'deliveryHead',
              label: 'Delivery Head',
              badge: 'High Priority / Large Effort',
              data: request.approval?.deliveryHead,
              canAct: canActDH,
            }] : []),
          ].map(({ key, label, badge, data, canAct }) => (
            <div key={key} className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-semibold text-gray-800">{label}</span>
                  <span className="badge-gray badge ml-2 text-xs">{badge}</span>
                </div>
                <span className={getApprovalBadgeClass(data?.status)}>{data?.status}</span>
              </div>

              {data?.comment && (
                <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-600 italic border-l-2 border-gray-200">
                  "{data.comment}"
                  {data.timestamp && <span className="block text-xs text-gray-400 mt-1 not-italic">{fmt(data.timestamp)}</span>}
                </div>
              )}

              {canAct && (
                <div className="space-y-2 border-t border-gray-100 pt-3">
                  <textarea
                    className="form-textarea text-sm w-full" rows={2}
                    placeholder="Optional comment for your decision..."
                    value={comments[key]}
                    onChange={e => setComments(prev => ({ ...prev, [key]: e.target.value }))}
                  />
                  <div className="flex gap-2 flex-wrap">
                    <button onClick={() => act(key, 'Approved')}
                      className="btn-success text-xs h-8">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button onClick={() => act(key, 'Changes Requested')}
                      className="btn-secondary text-xs h-8">
                      <RotateCcw className="w-3.5 h-3.5" /> Request Changes
                    </button>
                    <button onClick={() => act(key, 'Rejected')}
                      className="btn-danger text-xs h-8">
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                </div>
              )}

              {!canAct && data?.status === 'Pending' && key === 'deliveryHead' && !dmDone && (
                <p className="text-xs text-gray-400 italic">Awaiting Demand Manager approval first.</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const FILTER_OPTS = ['All', 'Pending', 'Approved', 'Rejected', 'Changes Requested']

export default function ApprovalWorkflow() {
  const { state, dispatch } = useApp()
  const [filter, setFilter] = useState('Pending')
  const [typeFilter, setTypeFilter] = useState('All')

  const handleAction = (id, level, decision, comment) => {
    dispatch({ type: 'APPROVAL_ACTION', payload: { id, level, decision, comment } })
  }

  const withEstimation = state.requests.filter(r => r.estimation?.submitted)

  const filtered = withEstimation.filter(r => {
    const status = r.approval?.status || 'Pending'
    if (filter !== 'All' && status !== filter) return false
    if (typeFilter !== 'All' && r.requestType !== typeFilter) return false
    return true
  })

  const pendingCount = withEstimation.filter(r => r.approval?.status === 'Pending').length

  const counts = {
    All: withEstimation.length,
    Pending: withEstimation.filter(r => (r.approval?.status || 'Pending') === 'Pending').length,
    Approved: withEstimation.filter(r => r.approval?.status === 'Approved').length,
    Rejected: withEstimation.filter(r => r.approval?.status === 'Rejected').length,
    'Changes Requested': withEstimation.filter(r => r.approval?.status === 'Changes Requested').length,
  }

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      {/* Role info */}
      <div className="card p-4 bg-brand-50 border border-brand-100 text-sm text-brand-700">
        <p>
          Logged in as <span className="font-semibold">{state.currentUser.name}</span>
          {' '}({state.currentUser.role}).
          {' '}You can approve as{' '}
          {['Demand Manager', 'Admin'].includes(state.currentUser.role) && 'Demand Manager'}
          {state.currentUser.role === 'Admin' && ' and '}
          {['Delivery Head', 'Admin'].includes(state.currentUser.role) && 'Delivery Head'}.
          {!['Demand Manager', 'Delivery Head', 'Admin'].includes(state.currentUser.role) &&
            ' You do not have approval permissions. Change your role to act on approvals.'}
        </p>
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex gap-1 flex-wrap">
          {FILTER_OPTS.map(opt => (
            <button key={opt} onClick={() => setFilter(opt)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filter === opt
                  ? 'bg-brand-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}>
              {opt}
              {counts[opt] !== undefined && (
                <span className={`ml-1.5 px-1.5 py-0.5 rounded-full text-xs ${
                  filter === opt ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-500'
                }`}>
                  {counts[opt]}
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <Filter className="w-4 h-4 text-gray-400" />
          <select className="form-select h-8 text-xs w-auto"
            value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
            <option>All</option>
            <option>RFP</option>
            <option>Managed Service</option>
          </select>
        </div>
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="card p-16 text-center text-gray-400">
          <CheckCircle2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">
            {filter === 'Pending' ? 'No pending approvals' : `No ${filter.toLowerCase()} requests`}
          </p>
          <p className="text-sm mt-1">
            {filter === 'Pending'
              ? 'All estimations have been reviewed. Great work!'
              : 'Try changing the filter to see other requests.'}
          </p>
        </div>
      )}

      {/* Cards */}
      <div className="space-y-4">
        {filtered.map(req => (
          <ApprovalCard
            key={req.id}
            request={req}
            onAction={handleAction}
            currentUser={state.currentUser}
          />
        ))}
      </div>

      {/* Role switcher (demo helper) */}
      <div className="card p-4 border-dashed border-2 border-gray-200">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          Demo: Switch Role to Test Approvals
        </p>
        <div className="flex gap-2 flex-wrap">
          {[
            { name: 'Grace Kim', role: 'Demand Manager' },
            { name: 'Henry Brown', role: 'Delivery Head' },
            { name: 'Alice Johnson', role: 'Admin' },
            { name: 'Bob Martinez', role: 'Team Member' },
          ].map(u => (
            <button key={u.role}
              onClick={() => dispatch({ type: 'SET_USER', payload: u })}
              className={`px-3 py-1.5 text-xs rounded-lg border transition-colors font-medium ${
                state.currentUser.role === u.role
                  ? 'bg-brand-600 text-white border-brand-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}>
              {u.name} ({u.role})
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
