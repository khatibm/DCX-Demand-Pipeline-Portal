import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout/Layout'
import Dashboard from './components/Dashboard/Dashboard'
import RequestList from './components/Requests/RequestList'
import RequestForm from './components/Requests/RequestForm'
import RequestDetail from './components/Requests/RequestDetail'
import CapacityView from './components/Capacity/CapacityView'
import SLATracker from './components/SLA/SLATracker'
import EstimationTemplates from './components/Templates/EstimationTemplates'
import ApprovalWorkflow from './components/Approvals/ApprovalWorkflow'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/requests" element={<RequestList />} />
        <Route path="/requests/new" element={<RequestForm />} />
        <Route path="/requests/:id" element={<RequestDetail />} />
        <Route path="/requests/:id/edit" element={<RequestForm />} />
        <Route path="/capacity" element={<CapacityView />} />
        <Route path="/sla" element={<SLATracker />} />
        <Route path="/templates" element={<EstimationTemplates />} />
        <Route path="/approvals" element={<ApprovalWorkflow />} />
      </Routes>
    </Layout>
  )
}
