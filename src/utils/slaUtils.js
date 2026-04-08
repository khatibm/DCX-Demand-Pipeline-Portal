import { differenceInDays, parseISO, isAfter, addDays, format } from 'date-fns'
import { SLA_DAYS } from '../data/initialData'

export function computeSLADeadlines(createdAt) {
  const created = parseISO(createdAt)
  return {
    reviewDeadline: format(addDays(created, SLA_DAYS.review), "yyyy-MM-dd'T'HH:mm"),
    estimationDeadline: format(addDays(created, SLA_DAYS.estimation), "yyyy-MM-dd'T'HH:mm"),
  }
}

export function getSLAStatus(deadline) {
  if (!deadline) return 'On Track'
  const now = new Date()
  const dl = parseISO(deadline)
  const daysLeft = differenceInDays(dl, now)

  if (isAfter(now, dl)) return 'Breached'
  if (daysLeft <= 1) return 'At Risk'
  return 'On Track'
}

export function getSLABadgeClass(status) {
  switch (status) {
    case 'Breached': return 'badge-red'
    case 'At Risk':  return 'badge-orange'
    default:         return 'badge-green'
  }
}

export function getDaysRemaining(deadline) {
  if (!deadline) return null
  const now = new Date()
  const dl = parseISO(deadline)
  const diff = differenceInDays(dl, now)
  if (isAfter(now, dl)) return `${Math.abs(diff)}d overdue`
  if (diff === 0) return 'Due today'
  return `${diff}d left`
}

export function getStatusBadgeClass(status) {
  switch (status) {
    case 'New':         return 'badge-gray'
    case 'In Review':   return 'badge-yellow'
    case 'In Progress': return 'badge-blue'
    case 'Done':        return 'badge-green'
    default:            return 'badge-gray'
  }
}

export function getPriorityBadgeClass(priority) {
  switch (priority) {
    case 'High':   return 'badge-red'
    case 'Medium': return 'badge-yellow'
    case 'Low':    return 'badge-green'
    default:       return 'badge-gray'
  }
}

export function getApprovalBadgeClass(status) {
  switch (status) {
    case 'Approved':          return 'badge-green'
    case 'Rejected':          return 'badge-red'
    case 'Changes Requested': return 'badge-orange'
    case 'Pending':           return 'badge-yellow'
    default:                  return 'badge-gray'
  }
}

export function computeAllocatedByRole(requests) {
  const allocated = { BA: 0, UX: 0, FE: 0, PM: 0, SA: 0 }
  requests.forEach(req => {
    if (req.status === 'Done') return
    const est = req.estimation?.roles || {}
    Object.keys(allocated).forEach(role => {
      if (req.requestType === 'RFP') {
        allocated[role] += Number(est[role]?.mandays || 0)
      } else {
        allocated[role] += Number(est[role]?.resources || 0) * 20
      }
    })
  })
  return allocated
}

export function needsDeliveryHeadApproval(request) {
  if (request.priority === 'High') return true
  const totalMandays = Object.values(request.estimation?.roles || {})
    .reduce((sum, r) => sum + Number(r.mandays || 0), 0)
  if (totalMandays > 20) return true
  return false
}

export function generateId(prefix = 'REQ') {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}`
}
