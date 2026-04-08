import { createContext, useContext, useReducer, useEffect } from 'react'
import { initialRequests, initialCapacity, initialTemplates } from '../data/initialData'
import { computeSLADeadlines, needsDeliveryHeadApproval, generateId } from '../utils/slaUtils'
import { format } from 'date-fns'

const AppContext = createContext(null)
const STORAGE_KEY = 'dcx-portal-state'

const fmt = (d = new Date()) => format(d, "yyyy-MM-dd'T'HH:mm")

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return null
}

const initialState = loadState() || {
  requests: initialRequests,
  capacity: initialCapacity,
  templates: initialTemplates,
  currentUser: { name: 'Grace Kim', role: 'Demand Manager' },
  notifications: [],
}

function reducer(state, action) {
  switch (action.type) {

    case 'CREATE_REQUEST': {
      const sla = computeSLADeadlines(action.payload.createdAt)
      const req = {
        ...action.payload,
        sla,
        estimation: {
          templateId: '',
          roles: { BA: { mandays: 0, resources: 0, seniority: 'Mid', duration: '' },
                   UX: { mandays: 0, resources: 0, seniority: 'Mid', duration: '' },
                   FE: { mandays: 0, resources: 0, seniority: 'Mid', duration: '' },
                   PM: { mandays: 0, resources: 0, seniority: 'Mid', duration: '' },
                   SA: { mandays: 0, resources: 0, seniority: 'Mid', duration: '' } },
          assumptions: '', risks: '', duration: '', submitted: false,
        },
        approval: {
          status: 'Not Started',
          demandManager: { status: 'Pending', comment: '', timestamp: '' },
          deliveryHead: { required: false, status: 'Pending', comment: '', timestamp: '' },
        },
        comments: [],
        activityLog: [{ id: generateId('ACT'), action: 'Request created', actor: state.currentUser.name, timestamp: fmt() }],
      }
      return { ...state, requests: [req, ...state.requests] }
    }

    case 'UPDATE_REQUEST': {
      const requests = state.requests.map(r =>
        r.id === action.payload.id ? { ...r, ...action.payload, updatedAt: fmt() } : r
      )
      return { ...state, requests }
    }

    case 'UPDATE_STATUS': {
      const requests = state.requests.map(r => {
        if (r.id !== action.payload.id) return r
        const logEntry = { id: generateId('ACT'), action: `Status changed: ${r.status} → ${action.payload.status}`, actor: state.currentUser.name, timestamp: fmt() }
        return { ...r, status: action.payload.status, updatedAt: fmt(), activityLog: [...r.activityLog, logEntry] }
      })
      return { ...state, requests }
    }

    case 'SUBMIT_ESTIMATION': {
      const requests = state.requests.map(r => {
        if (r.id !== action.payload.id) return r
        const requiresDH = needsDeliveryHeadApproval({ ...r, estimation: action.payload.estimation, priority: r.priority })
        const logEntry = { id: generateId('ACT'), action: 'Estimation submitted', actor: state.currentUser.name, timestamp: fmt() }
        return {
          ...r,
          estimation: { ...action.payload.estimation, submitted: true },
          approval: {
            status: 'Pending',
            demandManager: { status: 'Pending', comment: '', timestamp: '' },
            deliveryHead: { required: requiresDH, status: requiresDH ? 'Pending' : 'N/A', comment: '', timestamp: '' },
          },
          updatedAt: fmt(),
          activityLog: [...r.activityLog, logEntry],
        }
      })
      return { ...state, requests }
    }

    case 'APPROVAL_ACTION': {
      const { id, level, decision, comment } = action.payload
      const requests = state.requests.map(r => {
        if (r.id !== id) return r
        const approval = { ...r.approval }
        approval[level] = { ...approval[level], status: decision, comment, timestamp: fmt() }

        const dmDone = approval.demandManager.status !== 'Pending'
        const dhDone = !approval.deliveryHead.required || approval.deliveryHead.status !== 'Pending'

        if (decision === 'Rejected' || decision === 'Changes Requested') {
          approval.status = decision
        } else if (dmDone && dhDone) {
          approval.status = 'Approved'
        }

        const logEntry = { id: generateId('ACT'), action: `${decision} by ${level === 'demandManager' ? 'Demand Manager' : 'Delivery Head'}`, actor: state.currentUser.name, timestamp: fmt() }
        return { ...r, approval, updatedAt: fmt(), activityLog: [...r.activityLog, logEntry] }
      })
      return { ...state, requests }
    }

    case 'ADD_COMMENT': {
      const requests = state.requests.map(r => {
        if (r.id !== action.payload.id) return r
        const comment = { id: generateId('CMT'), author: state.currentUser.name, role: state.currentUser.role, text: action.payload.text, timestamp: fmt() }
        return { ...r, comments: [...r.comments, comment], updatedAt: fmt() }
      })
      return { ...state, requests }
    }

    case 'SAVE_TEMPLATE': {
      const exists = state.templates.find(t => t.id === action.payload.id)
      const templates = exists
        ? state.templates.map(t => t.id === action.payload.id ? action.payload : t)
        : [...state.templates, action.payload]
      return { ...state, templates }
    }

    case 'DELETE_TEMPLATE': {
      return { ...state, templates: state.templates.filter(t => t.id !== action.payload) }
    }

    case 'UPDATE_CAPACITY': {
      return { ...state, capacity: { ...state.capacity, ...action.payload } }
    }

    case 'SET_USER': {
      return { ...state, currentUser: action.payload }
    }

    default:
      return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
