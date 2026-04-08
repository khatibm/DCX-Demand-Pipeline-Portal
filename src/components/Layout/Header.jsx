import { useLocation, Link } from 'react-router-dom'
import { Plus, Bell } from 'lucide-react'
import { useApp } from '../../context/AppContext'

const titles = {
  '/dashboard': 'Dashboard',
  '/requests': 'Requests',
  '/requests/new': 'New Request',
  '/capacity': 'Capacity View',
  '/sla': 'SLA Tracker',
  '/templates': 'Estimation Templates',
  '/approvals': 'Approval Workflow',
}

export default function Header() {
  const location = useLocation()
  const { state } = useApp()

  const title = location.pathname.includes('/requests/') && !location.pathname.endsWith('/new')
    ? 'Request Detail'
    : titles[location.pathname] || 'DCX Portal'

  const pendingApprovals = state.requests.filter(
    r => r.approval?.status === 'Pending' && r.estimation?.submitted
  ).length

  const showNewRequestBtn = ['/dashboard', '/requests'].includes(location.pathname)

  return (
    <header className="h-16 border-b border-gray-200 bg-white flex items-center justify-between px-6 flex-shrink-0">
      <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
      <div className="flex items-center gap-3">
        {showNewRequestBtn && (
          <Link to="/requests/new" className="btn-primary">
            <Plus className="w-4 h-4" />
            New Request
          </Link>
        )}
        <button className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
          <Bell className="w-5 h-5" />
          {pendingApprovals > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          )}
        </button>
      </div>
    </header>
  )
}
