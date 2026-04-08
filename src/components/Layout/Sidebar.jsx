import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, ListTodo, Users, Clock, LayoutTemplate,
  CheckSquare, ChevronRight, Zap,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'

const navItems = [
  { to: '/dashboard',  label: 'Dashboard',    icon: LayoutDashboard },
  { to: '/requests',   label: 'Requests',     icon: ListTodo },
  { to: '/capacity',   label: 'Capacity',     icon: Users },
  { to: '/sla',        label: 'SLA Tracker',  icon: Clock },
  { to: '/templates',  label: 'Est. Templates', icon: LayoutTemplate },
  { to: '/approvals',  label: 'Approvals',    icon: CheckSquare },
]

export default function Sidebar() {
  const { state } = useApp()
  const pendingApprovals = state.requests.filter(
    r => r.approval?.status === 'Pending' && r.estimation?.submitted
  ).length

  return (
    <aside className="w-64 flex-shrink-0 bg-brand-900 flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-brand-800">
        <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
          <Zap className="w-4 h-4 text-white" />
        </div>
        <div>
          <div className="text-white font-bold text-sm leading-tight">DCX Portal</div>
          <div className="text-brand-300 text-xs">Demand Pipeline</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors group ${
                isActive
                  ? 'bg-brand-700 text-white'
                  : 'text-brand-300 hover:bg-brand-800 hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-brand-400 group-hover:text-white'}`} />
                <span className="flex-1">{label}</span>
                {to === '/approvals' && pendingApprovals > 0 && (
                  <span className="bg-red-500 text-white text-xs font-bold rounded-full px-1.5 py-0.5 min-w-[1.25rem] text-center">
                    {pendingApprovals}
                  </span>
                )}
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-brand-400" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Current User */}
      <div className="px-4 py-4 border-t border-brand-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {state.currentUser.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div className="min-w-0">
            <div className="text-white text-sm font-medium truncate">{state.currentUser.name}</div>
            <div className="text-brand-400 text-xs truncate">{state.currentUser.role}</div>
          </div>
        </div>
      </div>
    </aside>
  )
}
