import { Link } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import {
  FileText, Clock, CheckSquare, AlertTriangle,
  TrendingUp, Users, ArrowRight, Circle,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { getSLAStatus, getSLABadgeClass, getStatusBadgeClass, getPriorityBadgeClass, computeAllocatedByRole } from '../../utils/slaUtils'

function StatCard({ label, value, sub, icon: Icon, color }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium">{label}</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  )
}

function CapacityBar({ role, label, total, allocated }) {
  const pct = Math.min((allocated / total) * 100, 100)
  const overloaded = allocated > total
  const available = Math.max(total - allocated, 0)
  return (
    <div>
      <div className="flex justify-between text-xs text-gray-600 mb-1">
        <span className="font-medium">{role} <span className="text-gray-400 font-normal">({label})</span></span>
        <span className={overloaded ? 'text-red-600 font-semibold' : 'text-gray-500'}>
          {allocated} / {total} md
        </span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${overloaded ? 'bg-red-500' : pct > 80 ? 'bg-amber-500' : 'bg-brand-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex justify-between text-xs mt-0.5">
        <span className="text-gray-400">{available} md available</span>
        {overloaded && <span className="text-red-500 font-medium">Overloaded</span>}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { state } = useApp()
  const { requests, capacity } = state

  const byStatus = {
    New: requests.filter(r => r.status === 'New').length,
    'In Review': requests.filter(r => r.status === 'In Review').length,
    'In Progress': requests.filter(r => r.status === 'In Progress').length,
    Done: requests.filter(r => r.status === 'Done').length,
  }

  const pendingApprovals = requests.filter(r => r.approval?.status === 'Pending' && r.estimation?.submitted).length
  const slaAtRisk = requests.filter(r => {
    const s1 = getSLAStatus(r.sla?.reviewDeadline)
    const s2 = getSLAStatus(r.sla?.estimationDeadline)
    return s1 !== 'On Track' || s2 !== 'On Track'
  }).length

  const allocated = computeAllocatedByRole(requests)
  const recentActivity = requests
    .flatMap(r => r.activityLog.map(a => ({ ...a, reqId: r.id, reqName: r.clientName })))
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, 6)

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Requests" value={requests.length} sub={`${byStatus['In Progress']} in progress`} icon={FileText} color="bg-brand-50 text-brand-600" />
        <StatCard label="Pending Approvals" value={pendingApprovals} sub="Awaiting decision" icon={CheckSquare} color="bg-amber-50 text-amber-600" />
        <StatCard label="SLA At Risk" value={slaAtRisk} sub="Need attention" icon={AlertTriangle} color={slaAtRisk > 0 ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'} />
        <StatCard label="Completed" value={byStatus.Done} sub="This pipeline" icon={TrendingUp} color="bg-emerald-50 text-emerald-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pipeline Status */}
        <div className="card p-5 lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Pipeline Status</h2>
            <Link to="/requests" className="text-xs text-brand-600 hover:text-brand-700 flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {[
              { label: 'New', count: byStatus.New, color: 'bg-gray-200 text-gray-700' },
              { label: 'In Review', count: byStatus['In Review'], color: 'bg-yellow-200 text-yellow-800' },
              { label: 'In Progress', count: byStatus['In Progress'], color: 'bg-brand-200 text-brand-700' },
              { label: 'Done', count: byStatus.Done, color: 'bg-emerald-200 text-emerald-800' },
            ].map(({ label, count, color }) => (
              <div key={label} className="flex items-center gap-3">
                <span className={`badge ${color} w-24 justify-center`}>{label}</span>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${color.split(' ')[0]}`}
                    style={{ width: requests.length ? `${(count / requests.length) * 100}%` : '0%' }}
                  />
                </div>
                <span className="text-sm font-semibold text-gray-700 w-6 text-right">{count}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Recent Requests</h3>
            <div className="space-y-2">
              {requests.slice(0, 3).map(req => (
                <Link key={req.id} to={`/requests/${req.id}`}
                  className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 transition-colors group">
                  <span className="text-xs text-gray-400 font-mono w-16 flex-shrink-0">{req.id}</span>
                  <span className="text-sm text-gray-700 flex-1 truncate group-hover:text-brand-600">{req.clientName}</span>
                  <span className={getStatusBadgeClass(req.status) + ' badge'}>{req.status}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Capacity Summary */}
        <div className="card p-5 lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Team Capacity</h2>
            <Link to="/capacity" className="text-xs text-brand-600 hover:text-brand-700 flex items-center gap-1">
              Details <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-4">
            {Object.entries(capacity).map(([role, { total, label }]) => (
              <CapacityBar
                key={role}
                role={role}
                label={label}
                total={total}
                allocated={allocated[role] || 0}
              />
            ))}
          </div>
        </div>

        {/* Activity Log */}
        <div className="card p-5 lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Recent Activity</h2>
          </div>
          <div className="space-y-3">
            {recentActivity.map((activity, i) => (
              <div key={activity.id + i} className="flex gap-3">
                <div className="flex-shrink-0 mt-0.5">
                  <Circle className="w-2 h-2 fill-brand-400 text-brand-400" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-gray-700">{activity.action}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <Link to={`/requests/${activity.reqId}`} className="text-xs text-brand-600 hover:underline">{activity.reqName}</Link>
                    <span className="text-gray-300">·</span>
                    <span className="text-xs text-gray-400">{activity.actor}</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {format(parseISO(activity.timestamp), 'MMM d, HH:mm')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SLA Overview */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">SLA Overview</h2>
          <Link to="/sla" className="text-xs text-brand-600 hover:text-brand-700 flex items-center gap-1">
            Full tracker <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-2 pr-4 text-xs font-medium text-gray-500 uppercase tracking-wide">Request</th>
                <th className="text-left py-2 pr-4 text-xs font-medium text-gray-500 uppercase tracking-wide">Client</th>
                <th className="text-left py-2 pr-4 text-xs font-medium text-gray-500 uppercase tracking-wide">Priority</th>
                <th className="text-left py-2 pr-4 text-xs font-medium text-gray-500 uppercase tracking-wide">Review SLA</th>
                <th className="text-left py-2 text-xs font-medium text-gray-500 uppercase tracking-wide">Estimation SLA</th>
              </tr>
            </thead>
            <tbody>
              {requests.filter(r => r.status !== 'Done').map(req => {
                const reviewStatus = getSLAStatus(req.sla?.reviewDeadline)
                const estStatus = getSLAStatus(req.sla?.estimationDeadline)
                return (
                  <tr key={req.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-2 pr-4">
                      <Link to={`/requests/${req.id}`} className="text-brand-600 hover:underline font-mono text-xs">{req.id}</Link>
                    </td>
                    <td className="py-2 pr-4 text-gray-700">{req.clientName}</td>
                    <td className="py-2 pr-4"><span className={getPriorityBadgeClass(req.priority)}>{req.priority}</span></td>
                    <td className="py-2 pr-4"><span className={getSLABadgeClass(reviewStatus)}>{reviewStatus}</span></td>
                    <td className="py-2"><span className={getSLABadgeClass(estStatus)}>{estStatus}</span></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
