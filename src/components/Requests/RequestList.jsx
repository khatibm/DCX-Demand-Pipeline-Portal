import { useState } from 'react'
import { Link } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { Search, Filter, ArrowUpDown, Eye } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { getStatusBadgeClass, getPriorityBadgeClass, getSLAStatus, getSLABadgeClass } from '../../utils/slaUtils'

const STATUSES = ['All', 'New', 'In Review', 'In Progress', 'Done']
const TYPES = ['All', 'RFP', 'Managed Service']
const PRIORITIES = ['All', 'High', 'Medium', 'Low']

export default function RequestList() {
  const { state } = useApp()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [sortField, setSortField] = useState('createdAt')
  const [sortDir, setSortDir] = useState('desc')

  const toggleSort = (field) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(field); setSortDir('desc') }
  }

  const filtered = state.requests
    .filter(r => {
      if (statusFilter !== 'All' && r.status !== statusFilter) return false
      if (typeFilter !== 'All' && r.requestType !== typeFilter) return false
      if (priorityFilter !== 'All' && r.priority !== priorityFilter) return false
      if (search) {
        const q = search.toLowerCase()
        if (!r.clientName.toLowerCase().includes(q) && !r.id.toLowerCase().includes(q) && !r.requestedBy.toLowerCase().includes(q)) return false
      }
      return true
    })
    .sort((a, b) => {
      let aVal = a[sortField] || ''
      let bVal = b[sortField] || ''
      return sortDir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
    })

  const SortBtn = ({ field, label }) => (
    <button onClick={() => toggleSort(field)} className="flex items-center gap-1 hover:text-gray-900 group">
      {label}
      <ArrowUpDown className={`w-3 h-3 ${sortField === field ? 'text-brand-500' : 'text-gray-300 group-hover:text-gray-500'}`} />
    </button>
  )

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text" placeholder="Search by client, ID, or requestor..."
              value={search} onChange={e => setSearch(e.target.value)}
              className="form-input pl-9 h-9"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-4 h-4 text-gray-400 flex-shrink-0" />
            {[
              { label: 'Status', value: statusFilter, set: setStatusFilter, opts: STATUSES },
              { label: 'Type', value: typeFilter, set: setTypeFilter, opts: TYPES },
              { label: 'Priority', value: priorityFilter, set: setPriorityFilter, opts: PRIORITIES },
            ].map(({ label, value, set, opts }) => (
              <select key={label} value={value} onChange={e => set(e.target.value)} className="form-select h-9 w-auto pr-8 text-xs">
                {opts.map(o => <option key={o}>{o}</option>)}
              </select>
            ))}
          </div>
          <span className="text-sm text-gray-400 ml-auto">{filtered.length} request{filtered.length !== 1 ? 's' : ''}</span>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                  <SortBtn field="id" label="ID" />
                </th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                  <SortBtn field="clientName" label="Client" />
                </th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Type</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Priority</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Status</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">SLA</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Owner</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">
                  <SortBtn field="createdAt" label="Created" />
                </th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wide">Approval</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-12 text-gray-400">
                    No requests found matching your filters.
                  </td>
                </tr>
              ) : filtered.map(req => {
                const reviewStatus = getSLAStatus(req.sla?.reviewDeadline)
                const estStatus = getSLAStatus(req.sla?.estimationDeadline)
                const worstSLA = ['Breached', 'At Risk', 'On Track'].find(s =>
                  [reviewStatus, estStatus].includes(s)
                ) || 'On Track'

                return (
                  <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs text-gray-500">{req.id}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">{req.clientName}</div>
                      <div className="text-xs text-gray-400">by {req.requestedBy}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={req.requestType === 'RFP' ? 'badge-purple badge' : 'badge-blue badge'}>
                        {req.requestType}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={getPriorityBadgeClass(req.priority)}>{req.priority}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={getStatusBadgeClass(req.status)}>{req.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      {req.status === 'Done' ? (
                        <span className="badge-green badge">Completed</span>
                      ) : (
                        <span className={getSLABadgeClass(worstSLA)}>{worstSLA}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-600">{req.owner || '—'}</td>
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      {format(parseISO(req.createdAt), 'MMM d, yyyy')}
                    </td>
                    <td className="px-4 py-3">
                      {req.estimation?.submitted ? (
                        <span className={
                          req.approval?.status === 'Approved' ? 'badge-green badge' :
                          req.approval?.status === 'Rejected' ? 'badge-red badge' :
                          req.approval?.status === 'Changes Requested' ? 'badge-orange badge' :
                          'badge-yellow badge'
                        }>
                          {req.approval?.status || 'Pending'}
                        </span>
                      ) : (
                        <span className="badge-gray badge">No Est.</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Link to={`/requests/${req.id}`}
                        className="inline-flex items-center gap-1 text-xs text-brand-600 hover:text-brand-700 font-medium">
                        <Eye className="w-3.5 h-3.5" />
                        View
                      </Link>
                    </td>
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
