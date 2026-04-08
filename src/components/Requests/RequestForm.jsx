import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { format } from 'date-fns'
import { Upload, X, ArrowLeft, Save } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { generateId, computeSLADeadlines } from '../../utils/slaUtils'
import { TEAM_MEMBERS, PRIORITIES, REQUEST_TYPES, STATUSES } from '../../data/initialData'

const emptyForm = {
  clientName: '',
  requestType: 'RFP',
  businessObjective: '',
  scopeBoundaries: '',
  deliverables: '',
  requestedDate: '',
  requestedBy: '',
  priority: 'Medium',
  owner: '',
  status: 'New',
  attachments: [],
}

export default function RequestForm() {
  const { state, dispatch } = useApp()
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)

  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (isEdit) {
      const req = state.requests.find(r => r.id === id)
      if (req) setForm({ ...emptyForm, ...req })
    }
  }, [id, isEdit])

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }))

  const validate = () => {
    const errs = {}
    if (!form.clientName.trim()) errs.clientName = 'Required'
    if (!form.businessObjective.trim()) errs.businessObjective = 'Required'
    if (!form.requestedDate) errs.requestedDate = 'Required'
    if (!form.requestedBy.trim()) errs.requestedBy = 'Required'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files)
    const newAttachments = files.map(f => ({
      id: generateId('ATT'),
      name: f.name,
      size: f.size,
      type: f.type,
      uploadedAt: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
    }))
    setForm(f => ({ ...f, attachments: [...f.attachments, ...newAttachments] }))
    e.target.value = ''
  }

  const removeAttachment = (attId) => {
    setForm(f => ({ ...f, attachments: f.attachments.filter(a => a.id !== attId) }))
  }

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    await new Promise(r => setTimeout(r, 300))

    if (isEdit) {
      dispatch({ type: 'UPDATE_REQUEST', payload: { ...form, id } })
      navigate(`/requests/${id}`)
    } else {
      const now = format(new Date(), "yyyy-MM-dd'T'HH:mm")
      const newId = generateId('REQ')
      dispatch({
        type: 'CREATE_REQUEST',
        payload: { ...form, id: newId, createdAt: now, updatedAt: now },
      })
      navigate(`/requests/${newId}`)
    }
    setSaving(false)
  }

  const Field = ({ label, error, required, children }) => (
    <div>
      <label className="form-label">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            {isEdit ? `Edit Request — ${id}` : 'New Request'}
          </h2>
          <p className="text-sm text-gray-500">
            {isEdit ? 'Update request details' : 'Submit a new RFP or Managed Service request'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="card p-6 space-y-4">
          <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Request Details</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Client / Project Name" error={errors.clientName} required>
              <input type="text" className={`form-input ${errors.clientName ? 'border-red-300' : ''}`}
                placeholder="e.g. Acme Corp" value={form.clientName} onChange={set('clientName')} />
            </Field>
            <Field label="Request Type">
              <select className="form-select" value={form.requestType} onChange={set('requestType')}>
                {REQUEST_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </Field>
          </div>

          <Field label="Business Objective" error={errors.businessObjective} required>
            <textarea className={`form-textarea ${errors.businessObjective ? 'border-red-300' : ''}`}
              rows={3} placeholder="Describe the business goal or problem this request addresses..."
              value={form.businessObjective} onChange={set('businessObjective')} />
          </Field>

          <Field label="Scope Boundaries">
            <textarea className="form-textarea" rows={3}
              placeholder="What is in scope and what is out of scope?"
              value={form.scopeBoundaries} onChange={set('scopeBoundaries')} />
          </Field>

          <Field label="Deliverables">
            <textarea className="form-textarea" rows={3}
              placeholder="List the expected outputs and deliverables..."
              value={form.deliverables} onChange={set('deliverables')} />
          </Field>
        </div>

        {/* Meta */}
        <div className="card p-6 space-y-4">
          <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Assignment & Scheduling</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Requested Date" error={errors.requestedDate} required>
              <input type="datetime-local" className={`form-input ${errors.requestedDate ? 'border-red-300' : ''}`}
                value={form.requestedDate} onChange={set('requestedDate')} />
            </Field>
            <Field label="Requested By" error={errors.requestedBy} required>
              <input type="text" className={`form-input ${errors.requestedBy ? 'border-red-300' : ''}`}
                placeholder="Full name" value={form.requestedBy} onChange={set('requestedBy')} />
            </Field>
            <Field label="Priority">
              <select className="form-select" value={form.priority} onChange={set('priority')}>
                {PRIORITIES.map(p => <option key={p}>{p}</option>)}
              </select>
            </Field>
            <Field label="Owner">
              <select className="form-select" value={form.owner} onChange={set('owner')}>
                <option value="">— Unassigned —</option>
                {TEAM_MEMBERS.map(m => <option key={m}>{m}</option>)}
              </select>
            </Field>
            {isEdit && (
              <Field label="Status">
                <select className="form-select" value={form.status} onChange={set('status')}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </Field>
            )}
          </div>
        </div>

        {/* Attachments */}
        <div className="card p-6 space-y-4">
          <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Attachments</h3>

          <label className="flex flex-col items-center gap-2 border-2 border-dashed border-gray-200 rounded-xl p-6 cursor-pointer hover:border-brand-300 hover:bg-brand-50 transition-colors group">
            <Upload className="w-6 h-6 text-gray-400 group-hover:text-brand-500" />
            <span className="text-sm text-gray-500 group-hover:text-brand-600">
              Click to upload files (any format)
            </span>
            <span className="text-xs text-gray-400">Multiple files supported</span>
            <input type="file" multiple className="hidden" onChange={handleFileChange} />
          </label>

          {form.attachments.length > 0 && (
            <ul className="space-y-2">
              {form.attachments.map(att => (
                <li key={att.id} className="flex items-center gap-3 p-2.5 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-700 truncate">{att.name}</p>
                    <p className="text-xs text-gray-400">{formatFileSize(att.size)}</p>
                  </div>
                  <button type="button" onClick={() => removeAttachment(att.id)}
                    className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Submit Request'}
          </button>
        </div>
      </form>
    </div>
  )
}
