import { useState } from 'react'
import { Plus, Edit2, Trash2, Save, X, Copy, FileText } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { generateId } from '../../utils/slaUtils'
import { ROLES } from '../../data/initialData'

const emptyTemplate = {
  id: '',
  name: '',
  description: '',
  roles: { BA: 0, UX: 0, FE: 0, PM: 0, SA: 0 },
  assumptions: '',
  risks: '',
}

function TemplateModal({ template, onSave, onClose }) {
  const [form, setForm] = useState(() => ({
    ...emptyTemplate,
    ...template,
    roles: { ...emptyTemplate.roles, ...(template?.roles || {}) },
  }))
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Template name is required'
    setErrors(e)
    return !Object.keys(e).length
  }

  const handleSave = () => {
    if (!validate()) return
    onSave({
      ...form,
      id: form.id || generateId('TMPL'),
      roles: Object.fromEntries(ROLES.map(r => [r, Number(form.roles[r] || 0)])),
    })
    onClose()
  }

  const setRole = (role, val) =>
    setForm(f => ({ ...f, roles: { ...f.roles, [role]: val } }))

  const totalDays = ROLES.reduce((s, r) => s + Number(form.roles[r] || 0), 0)

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="card p-6 w-full max-w-xl my-4">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-gray-900 text-base">
            {form.id ? 'Edit Template' : 'New Template'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 rounded-lg p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="form-label">Template Name <span className="text-red-500">*</span></label>
            <input type="text" className={`form-input ${errors.name ? 'border-red-300' : ''}`}
              placeholder="e.g. Feature Enhancement"
              value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="form-label">Description</label>
            <input type="text" className="form-input"
              placeholder="Brief description of when to use this template"
              value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </div>

          {/* Role mandays */}
          <div>
            <label className="form-label">Mandays per Role</label>
            <div className="grid grid-cols-5 gap-2">
              {ROLES.map(role => (
                <div key={role} className="text-center">
                  <label className="text-xs font-semibold text-gray-600 block mb-1">{role}</label>
                  <input
                    type="number" min="0"
                    className="form-input text-center text-sm h-9 px-2"
                    value={form.roles[role] || 0}
                    onChange={e => setRole(role, e.target.value)}
                  />
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-2 text-right">
              Total: <span className="font-semibold text-gray-700">{totalDays} mandays</span>
            </p>
          </div>

          <div>
            <label className="form-label">Assumptions</label>
            <textarea className="form-textarea" rows={3}
              placeholder="Default assumptions for this type of work..."
              value={form.assumptions} onChange={e => setForm(f => ({ ...f, assumptions: e.target.value }))} />
          </div>

          <div>
            <label className="form-label">Risks</label>
            <textarea className="form-textarea" rows={2}
              placeholder="Common risks for this type of work..."
              value={form.risks} onChange={e => setForm(f => ({ ...f, risks: e.target.value }))} />
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-6">
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={handleSave} className="btn-primary">
            <Save className="w-4 h-4" /> Save Template
          </button>
        </div>
      </div>
    </div>
  )
}

function TemplateCard({ template, onEdit, onDelete, onDuplicate }) {
  const [expanded, setExpanded] = useState(false)
  const totalDays = ROLES.reduce((s, r) => s + (template.roles[r] || 0), 0)

  return (
    <div className="card p-5 flex flex-col gap-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-brand-100 flex items-center justify-center flex-shrink-0">
            <FileText className="w-4 h-4 text-brand-600" />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-gray-900">{template.name}</h3>
            {template.description && (
              <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{template.description}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <button onClick={() => onDuplicate(template)}
            title="Duplicate" className="p-1.5 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors">
            <Copy className="w-4 h-4" />
          </button>
          <button onClick={() => onEdit(template)}
            title="Edit" className="p-1.5 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors">
            <Edit2 className="w-4 h-4" />
          </button>
          <button onClick={() => onDelete(template.id)}
            title="Delete" className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Role bars */}
      <div className="space-y-1.5">
        {ROLES.map(role => {
          const val = template.roles[role] || 0
          const pct = totalDays > 0 ? (val / totalDays) * 100 : 0
          return (
            <div key={role} className="flex items-center gap-2">
              <span className="text-xs text-gray-500 w-6">{role}</span>
              <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-brand-400 rounded-full" style={{ width: `${pct}%` }} />
              </div>
              <span className="text-xs font-medium text-gray-700 w-12 text-right">{val} md</span>
            </div>
          )
        })}
        <div className="flex items-center justify-between pt-1 border-t border-gray-100 mt-1">
          <span className="text-xs text-gray-400">Total</span>
          <span className="text-sm font-bold text-gray-800">{totalDays} md</span>
        </div>
      </div>

      {/* Expandable assumptions/risks */}
      {(template.assumptions || template.risks) && (
        <div>
          <button onClick={() => setExpanded(e => !e)}
            className="text-xs text-brand-600 hover:text-brand-700 font-medium">
            {expanded ? '▲ Hide details' : '▼ Show assumptions & risks'}
          </button>
          {expanded && (
            <div className="mt-3 space-y-3 border-t border-gray-100 pt-3">
              {template.assumptions && (
                <div>
                  <p className="text-xs font-semibold text-gray-600 mb-1">Assumptions</p>
                  <p className="text-xs text-gray-500 leading-relaxed whitespace-pre-wrap">{template.assumptions}</p>
                </div>
              )}
              {template.risks && (
                <div>
                  <p className="text-xs font-semibold text-gray-600 mb-1">Risks</p>
                  <p className="text-xs text-gray-500 leading-relaxed whitespace-pre-wrap">{template.risks}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function EstimationTemplates() {
  const { state, dispatch } = useApp()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  const handleSave = (tmpl) => {
    dispatch({ type: 'SAVE_TEMPLATE', payload: tmpl })
  }

  const handleDelete = (id) => {
    dispatch({ type: 'DELETE_TEMPLATE', payload: id })
    setDeleteConfirm(null)
  }

  const handleDuplicate = (tmpl) => {
    const copy = {
      ...tmpl,
      id: generateId('TMPL'),
      name: `${tmpl.name} (Copy)`,
    }
    dispatch({ type: 'SAVE_TEMPLATE', payload: copy })
  }

  const openNew = () => { setEditing(null); setModalOpen(true) }
  const openEdit = (tmpl) => { setEditing(tmpl); setModalOpen(true) }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{state.templates.length} template{state.templates.length !== 1 ? 's' : ''} available</p>
        <button onClick={openNew} className="btn-primary">
          <Plus className="w-4 h-4" /> New Template
        </button>
      </div>

      {state.templates.length === 0 ? (
        <div className="card p-16 text-center text-gray-400">
          <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No templates yet</p>
          <p className="text-sm mt-1">Create your first estimation template to speed up the estimation process.</p>
          <button onClick={openNew} className="btn-primary mt-4 inline-flex">
            <Plus className="w-4 h-4" /> Create Template
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-4">
          {state.templates.map(tmpl => (
            <TemplateCard
              key={tmpl.id}
              template={tmpl}
              onEdit={openEdit}
              onDelete={(id) => setDeleteConfirm(id)}
              onDuplicate={handleDuplicate}
            />
          ))}
        </div>
      )}

      {/* Usage tip */}
      <div className="card p-4 bg-blue-50 border border-blue-100">
        <p className="text-sm text-blue-700">
          <span className="font-semibold">Tip:</span> Templates are applied when editing an estimation on a request.
          Open any request → Estimation tab → select a template to pre-fill mandays and assumptions.
        </p>
      </div>

      {/* Modal */}
      {modalOpen && (
        <TemplateModal
          template={editing}
          onSave={handleSave}
          onClose={() => { setModalOpen(false); setEditing(null) }}
        />
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="card p-6 w-full max-w-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Delete Template?</h3>
                <p className="text-sm text-gray-500">This cannot be undone.</p>
              </div>
            </div>
            <div className="flex gap-2 justify-end mt-4">
              <button onClick={() => setDeleteConfirm(null)} className="btn-secondary">Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm)} className="btn-danger">
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
