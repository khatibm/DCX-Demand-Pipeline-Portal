import { Link } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { AlertTriangle, Bell, CheckCircle2, Clock } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import {
  getSLAStatus, getSLABadgeClass, getDaysRemaining,
  getStatusBadgeClass, getPriorityBadgeClass,
} from '../../utils/slaUtils'
import { SLA_DAYS } from '../../data/initialData'

const fmt = (ts) => {
  try { return format(parseISO(ts), 'MMM d, yyyy') } catch { return '—' }
}

function SLAStatCard({ label, count, icon: Icon, colorClass }) {
  return (
    <div className={`card p-4 flex items-center gap-4 border-l-4 ${colorClass}`}>
      <Icon className="w-6 h-6 flex-shrink-0 opacity-70" />
      <div>
        <p className="text-2xl font-bold text-gray-900">{count}</p>
        <p className="text-xs text-gray-500">{label}</p>
      </div>
    </div>
  )
}

export default function SLATracker() {
  const { state } = useApp()
  const active = state.requests.filter(r => r.status !== 'Done')

  const rows = active.map(req => ({
    req,
    reviewStatus:  getSLAStatus(req.sla?.reviewDeadline),
    estStatus:     getSLAStatus(req.sla?.estimationDeadline),
  }))

  const breached  = rows.filter(r => r.reviewStatus === 'Breached' || r.estStatus === 'Breached').length
  const atRisk    = rows.filter(r =>
    (r.reviewStatus === 'At Risk' || r.estStatus === 'At Risk') &&
    r.reviewStatus !== 'Breached' && r.estStatus !== 'Breached'
  ).length
  const onTrack   = rows.filter(r => r.reviewStatus === 'On Track' && r.estStatus === 'On Track').length

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* SLA policy info */}
      <div className="card p-4 bg-brand-50 border border-brand-100">
        <div className="flex items-start gap-3">
          <Clock className="w-5 h-5 text-brand-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-brand-800">SLA Policy</p>
            <p className="text-sm text-brand-700 mt-0.5">
              <span className="font-medium">Review SLA:</span> {SLA_DAYS.review} business days from creation &nbsp;·&nbsp;
              <span className="font-medium">Estimation SLA:</span> {SLA_DAYS.estimation} business days from creation
            </p>
            <p className="text-xs text-brand-500 mt-1">
              Deadlines are auto-calculated when a request is submitted.
              Status turns <b>At Risk</b> with ≤1 day remaining, <b>Breached</b> when overdue.
            </p>
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        <SLAStatCard label="Breached" count={breached}
          icon={AlertTriangle} colorClass="border-red-500 text-red-500" />
        <SLAStatCard label="At Risk" count={atRisk}
          icon={Bell} colorClass="border-amber-400 text-amber-500" />
        <SLAStatCard label="On Track" count={onTrack}
          icon={CheckCircle2} colorClass="border-emerald-400 text-emerald-500" />
      </div>

      {/* Escalation alerts */}
      {breached > 0 && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
          <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-800">Escalation Required</p>
            <p className="text-sm text-red-600 mt-0.5">
              {breached} request{breached !== 1 ? 's have' : ' has'} breached SLA.
              Immediate action needed — please notify the Demand Manager and Delivery Head.
            </p>
          </div>
        </div>
      )}
      {atRisk > 0 && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
          <Bell className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-800">Reminder: SLA At Risk</p>
            <p className="text-sm text-amber-700 mt-0.5">
              {atRisk} request{atRisk !== 1 ? 's are' : ' is'} approaching the SLA deadline.
              Action required within the next 24 hours.
            </p>
          </div>
        </div>
      )}

      {/* Tracker table */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Active Request SLA Status</h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {active.length} active request{active.length !== 1 ? 's' : ''} — completed requests are excluded
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Request</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Client</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Priority</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Created</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">
                  Review Deadline
                  <span className="ml-1 text-gray-400 normal-case font-normal">(+{SLA_DAYS.review}d)</span>
                </th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Review SLA</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">
                  Est. Deadline
                  <span className="ml-1 text-gray-400 normal-case font-normal">(+{SLA_DAYS.estimation}d)</span>
                </th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Est. SLA</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Owner</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-12 text-gray-400">
                    No active requests to track.
                  </td>
                </tr>
              ) : (
                // Sort: Breached first, then At Risk, then On Track
                [...rows]
                  .sort((a, b) => {
                    const order = { Breached: 0, 'At Risk': 1, 'On Track': 2 }
                    const wa = Math.min(order[a.reviewStatus] ?? 2, order[a.estStatus] ?? 2)
                    const wb = Math.min(order[b.reviewStatus] ?? 2, order[b.estStatus] ?? 2)
                    return wa - wb
                  })
                  .map(({ req, reviewStatus, estStatus }) => (
                  <tr key={req.id} className={`hover:bg-gray-50 ${
                    reviewStatus === 'Breached' || estStatus === 'Breached' ? 'bg-red-50/40' :
                    reviewStatus === 'At Risk'  || estStatus === 'At Risk'  ? 'bg-amber-50/40' : ''
                  }`}>
                    <td className="px-4 py-3">
                      <Link to={`/requests/${req.id}`}
                        className="font-mono text-xs text-brand-600 hover:underline">
                        {req.id}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-800">{req.clientName}</td>
                    <td className="px-4 py-3">
                      <span className={getPriorityBadgeClass(req.priority)}>{req.priority}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={getStatusBadgeClass(req.status)}>{req.status}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">{fmt(req.createdAt)}</td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{fmt(req.sla?.reviewDeadline)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <span className={getSLABadgeClass(reviewStatus)}>{reviewStatus}</span>
                        <span className="text-xs text-gray-400">
                          {getDaysRemaining(req.sla?.reviewDeadline)}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{fmt(req.sla?.estimationDeadline)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <span className={getSLABadgeClass(estStatus)}>{estStatus}</span>
                        <span className="text-xs text-gray-400">
                          {getDaysRemaining(req.sla?.estimationDeadline)}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 text-xs">{req.owner || '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
