import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Edit2, Save, X } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { computeAllocatedByRole, getStatusBadgeClass, getPriorityBadgeClass } from '../../utils/slaUtils'
import { ROLES } from '../../data/initialData'

function RoleBar({ role, label, total, allocated }) {
  const pct = total > 0 ? Math.round((allocated / total) * 100) : 0
  const available = Math.max(total - allocated, 0)
  const overloaded = allocated > total
  const atRisk = !overloaded && pct >= 80

  return (
    <div className={`card p-5 border-l-4 ${overloaded ? 'border-red-500' : atRisk ? 'border-amber-400' : 'border-emerald-400'}`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-gray-900">{role}</span>
            {overloaded && (
              <span className="badge-red badge flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> Overloaded
              </span>
            )}
            {atRisk && !overloaded && (
              <span className="badge-orange badge">At Risk</span>
            )}
          </div>
          <p className="text-xs text-gray-400 mt-0.5">{label}</p>
        </div>
        <div className="text-right">
          <span className={`text-2xl font-bold ${overloaded ? 'text-red-600' : 'text-gray-800'}`}>{pct}%</span>
          <p className="text-xs text-gray-400">utilisation</p>
        </div>
      </div>

      {/* Bar */}
      <div className="h-3 bg-gray-100 rounded-full overflow-hidden mb-3">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            overloaded ? 'bg-red-500' : atRisk ? 'bg-amber-400' : 'bg-brand-500'
          }`}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="bg-gray-50 rounded-lg p-2">
          <p className="text-sm font-bold text-gray-800">{total}</p>
          <p className="text-xs text-gray-400">Total md</p>
        </div>
        <div className="bg-brand-50 rounded-lg p-2">
          <p className={`text-sm font-bold ${overloaded ? 'text-red-600' : 'text-brand-700'}`}>{allocated}</p>
          <p className="text-xs text-gray-400">Allocated md</p>
        </div>
        <div className="bg-emerald-50 rounded-lg p-2">
          <p className="text-sm font-bold text-emerald-700">{available}</p>
          <p className="text-xs text-gray-400">Available md</p>
        </div>
      </div>
    </div>
  )
}

function CapacityEditModal({ capacity, onSave, onClose }) {
  const [values, setValues] = useState(
    Object.fromEntries(Object.entries(capacity).map(([r, d]) => [r, d.total]))
  )
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="card p-6 w-full max-w-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Edit Team Capacity</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        <div className="space-y-3">
          {Object.entries(capacity).map(([role, { label }]) => (
            <div key={role} className="flex items-center gap-3">
              <div className="w-20">
                <span className="text-sm font-semibold text-gray-700">{role}</span>
                <p className="text-xs text-gray-400">{label}</p>
              </div>
              <input
                type="number" min="0"
                className="form-input h-8 flex-1 text-sm"
                value={values[role]}
                onChange={e => setValues(v => ({ ...v, [role]: Number(e.target.value) }))}
              />
              <span className="text-xs text-gray-400 w-8">md</span>
            </div>
          ))}
        </div>
        <div className="flex gap-2 mt-5 justify-end">
          <button onClick={onClose} className="btn-secondary text-sm h-8">Cancel</button>
          <button onClick={() => { onSave(values); onClose() }} className="btn-primary text-sm h-8">
            <Save className="w-3.5 h-3.5" /> Save
          </button>
        </div>
      </div>
    </div>
  )
}

export default function CapacityView() {
  const { state, dispatch } = useApp()
  const [editOpen, setEditOpen] = useState(false)

  const allocated = computeAllocatedByRole(state.requests)

  const handleSaveCapacity = (values) => {
    const updated = Object.fromEntries(
      Object.entries(state.capacity).map(([role, data]) => [
        role, { ...data, total: values[role] }
      ])
    )
    dispatch({ type: 'UPDATE_CAPACITY', payload: updated })
  }

  const overloadedRoles = ROLES.filter(r => (allocated[r] || 0) > state.capacity[r]?.total)

  // Build allocation breakdown per active request
  const activeRequests = state.requests.filter(r => r.status !== 'Done')

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header actions */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 mt-0.5">
            Showing allocation across {activeRequests.length} active request{activeRequests.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button onClick={() => setEditOpen(true)} className="btn-secondary text-sm h-9">
          <Edit2 className="w-4 h-4" /> Edit Capacity
        </button>
      </div>

      {/* Overload alert */}
      {overloadedRoles.length > 0 && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
          <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-800">Capacity Overload Detected</p>
            <p className="text-sm text-red-600 mt-0.5">
              {overloadedRoles.join(', ')} {overloadedRoles.length === 1 ? 'is' : 'are'} over capacity.
              Review active allocations before committing to new requests.
            </p>
          </div>
        </div>
      )}

      {/* Role cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {ROLES.map(role => (
          <RoleBar
            key={role}
            role={role}
            label={state.capacity[role]?.label || role}
            total={state.capacity[role]?.total || 0}
            allocated={allocated[role] || 0}
          />
        ))}
      </div>

      {/* Allocation breakdown table */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Allocation by Request</h2>
          <span className="text-xs text-gray-400">Active requests only (excluding Done)</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Request</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Client</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                {ROLES.map(r => (
                  <th key={r} className="text-center px-3 py-3 text-xs font-medium text-gray-500 uppercase">{r}</th>
                ))}
                <th className="text-center px-3 py-3 text-xs font-medium text-gray-500 uppercase">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {activeRequests.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-10 text-gray-400">No active requests.</td></tr>
              ) : activeRequests.map(req => {
                const roles = req.estimation?.roles || {}
                const isRFP = req.requestType === 'RFP'
                const total = ROLES.reduce((s, r) =>
                  s + (isRFP ? Number(roles[r]?.mandays || 0) : Number(roles[r]?.resources || 0) * 20), 0)
                return (
                  <tr key={req.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <Link to={`/requests/${req.id}`} className="font-mono text-xs text-brand-600 hover:underline">
                        {req.id}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-800">{req.clientName}</td>
                    <td className="px-4 py-3">
                      <span className={req.requestType === 'RFP' ? 'badge-purple badge' : 'badge-blue badge'}>
                        {req.requestType}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={getStatusBadgeClass(req.status)}>{req.status}</span>
                    </td>
                    {ROLES.map(r => {
                      const val = isRFP
                        ? Number(roles[r]?.mandays || 0)
                        : Number(roles[r]?.resources || 0) * 20
                      const cap = state.capacity[r]?.total || 1
                      const pct = (val / cap) * 100
                      return (
                        <td key={r} className="px-3 py-3 text-center">
                          {val > 0 ? (
                            <span className={`font-medium text-xs ${pct > 50 ? 'text-amber-700' : 'text-gray-700'}`}>
                              {val} md
                            </span>
                          ) : (
                            <span className="text-gray-300 text-xs">—</span>
                          )}
                        </td>
                      )
                    })}
                    <td className="px-3 py-3 text-center font-semibold text-gray-800 text-xs">{total} md</td>
                  </tr>
                )
              })}
            </tbody>
            {/* Totals row */}
            <tfoot className="bg-brand-50 border-t-2 border-brand-100">
              <tr>
                <td colSpan={4} className="px-4 py-3 text-xs font-semibold text-brand-700 uppercase">
                  Total Allocated
                </td>
                {ROLES.map(r => (
                  <td key={r} className="px-3 py-3 text-center">
                    <span className={`text-xs font-bold ${
                      (allocated[r] || 0) > (state.capacity[r]?.total || 0) ? 'text-red-600' : 'text-brand-700'
                    }`}>
                      {allocated[r] || 0} md
                    </span>
                  </td>
                ))}
                <td className="px-3 py-3 text-center text-xs font-bold text-brand-700">
                  {ROLES.reduce((s, r) => s + (allocated[r] || 0), 0)} md
                </td>
              </tr>
              <tr>
                <td colSpan={4} className="px-4 py-2 text-xs font-semibold text-emerald-700 uppercase">
                  Available
                </td>
                {ROLES.map(r => {
                  const avail = (state.capacity[r]?.total || 0) - (allocated[r] || 0)
                  return (
                    <td key={r} className="px-3 py-2 text-center">
                      <span className={`text-xs font-bold ${avail < 0 ? 'text-red-600' : 'text-emerald-700'}`}>
                        {avail} md
                      </span>
                    </td>
                  )
                })}
                <td className="px-3 py-2 text-center text-xs font-bold text-emerald-700">
                  {ROLES.reduce((s, r) => s + Math.max((state.capacity[r]?.total || 0) - (allocated[r] || 0), 0), 0)} md
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {editOpen && (
        <CapacityEditModal
          capacity={state.capacity}
          onSave={handleSaveCapacity}
          onClose={() => setEditOpen(false)}
        />
      )}
    </div>
  )
}
