import { addDays, subDays, format } from 'date-fns'

const now = new Date()
const fmt = (d) => format(d, "yyyy-MM-dd'T'HH:mm")

export const ROLES = ['BA', 'UX', 'FE', 'PM', 'SA']

export const STATUSES = ['New', 'In Review', 'In Progress', 'Done']
export const PRIORITIES = ['High', 'Medium', 'Low']
export const REQUEST_TYPES = ['RFP', 'Managed Service']
export const SENIORITY_LEVELS = ['Junior', 'Mid', 'Senior', 'Lead']

export const SLA_DAYS = { review: 2, estimation: 5 }

export const TEAM_MEMBERS = [
  'Alice Johnson', 'Bob Martinez', 'Carol Smith', 'David Lee',
  'Emma Wilson', 'Frank Chen', 'Grace Kim', 'Henry Brown',
]

export const initialCapacity = {
  BA: { total: 100, label: 'Business Analyst' },
  UX: { total: 80,  label: 'UX Designer' },
  FE: { total: 120, label: 'Frontend Engineer' },
  PM: { total: 60,  label: 'Project Manager' },
  SA: { total: 40,  label: 'Solution Architect' },
}

export const initialTemplates = [
  {
    id: 'tmpl-1',
    name: 'Feature Enhancement',
    description: 'Incremental enhancement to an existing feature or system.',
    roles: { BA: 3, UX: 2, FE: 5, PM: 1, SA: 1 },
    assumptions: 'Existing codebase is stable. Requirements are well-defined. No major infrastructure changes needed.',
    risks: 'Scope creep, dependency on third-party APIs, testing coverage gaps.',
  },
  {
    id: 'tmpl-2',
    name: 'New Development',
    description: 'Full end-to-end development of a new feature or module.',
    roles: { BA: 5, UX: 4, FE: 10, PM: 3, SA: 3 },
    assumptions: 'Clear requirements signed off. Design assets will be provided by UX. Infrastructure is available.',
    risks: 'Requirement changes mid-sprint, delayed design approvals, integration complexity.',
  },
  {
    id: 'tmpl-3',
    name: 'API Integration',
    description: 'Connecting to external or internal APIs with data transformation.',
    roles: { BA: 2, UX: 1, FE: 4, PM: 1, SA: 3 },
    assumptions: 'API documentation is available. Sandbox environment accessible. Auth method is agreed upon.',
    risks: 'API instability, rate limiting, data format mismatches, security review delays.',
  },
  {
    id: 'tmpl-4',
    name: 'UX Revamp',
    description: 'Full redesign and re-implementation of an existing user interface.',
    roles: { BA: 2, UX: 8, FE: 7, PM: 2, SA: 1 },
    assumptions: 'Stakeholder availability for design reviews. Component library will be reused. Content is finalized.',
    risks: 'Stakeholder disagreements on design, accessibility compliance, browser compatibility.',
  },
]

export const initialRequests = [
  {
    id: 'REQ-001',
    clientName: 'Acme Corp',
    requestType: 'RFP',
    businessObjective: 'Modernize customer portal to improve self-service capabilities and reduce support tickets by 30%.',
    scopeBoundaries: 'In scope: dashboard redesign, ticket system, notifications. Out of scope: mobile app, payment gateway changes.',
    deliverables: 'Updated UI design, frontend implementation, API documentation, test reports.',
    requestedDate: fmt(addDays(now, 14)),
    requestedBy: 'Alice Johnson',
    priority: 'High',
    owner: 'Bob Martinez',
    status: 'In Review',
    attachments: [],
    createdAt: fmt(subDays(now, 3)),
    updatedAt: fmt(subDays(now, 1)),
    sla: {
      reviewDeadline: fmt(subDays(now, 1)),
      estimationDeadline: fmt(addDays(now, 2)),
    },
    estimation: {
      templateId: 'tmpl-2',
      roles: {
        BA: { mandays: 5, resources: 1, seniority: 'Senior', duration: '' },
        UX: { mandays: 4, resources: 1, seniority: 'Senior', duration: '' },
        FE: { mandays: 10, resources: 2, seniority: 'Mid', duration: '' },
        PM: { mandays: 3, resources: 1, seniority: 'Senior', duration: '' },
        SA: { mandays: 3, resources: 1, seniority: 'Lead', duration: '' },
      },
      assumptions: 'Design system already in place. Backend APIs stable.',
      risks: 'Tight deadline; stakeholder availability during UAT.',
      duration: '6 weeks',
      submitted: true,
    },
    approval: {
      status: 'Pending',
      demandManager: { status: 'Pending', comment: '', timestamp: '' },
      deliveryHead: { required: true, status: 'Pending', comment: '', timestamp: '' },
    },
    comments: [
      { id: 'c1', author: 'Alice Johnson', role: 'Requestor', text: 'Please prioritize the dashboard section first.', timestamp: fmt(subDays(now, 2)) },
      { id: 'c2', author: 'Bob Martinez', role: 'Owner', text: 'Noted. We will start with the dashboard and notifications in parallel.', timestamp: fmt(subDays(now, 1)) },
    ],
    activityLog: [
      { id: 'a1', action: 'Request created', actor: 'Alice Johnson', timestamp: fmt(subDays(now, 3)) },
      { id: 'a2', action: 'Status changed: New → In Review', actor: 'Bob Martinez', timestamp: fmt(subDays(now, 2)) },
      { id: 'a3', action: 'Estimation submitted', actor: 'Bob Martinez', timestamp: fmt(subDays(now, 1)) },
    ],
  },
  {
    id: 'REQ-002',
    clientName: 'Global Retail Ltd',
    requestType: 'Managed Service',
    businessObjective: 'Provide ongoing UX and frontend support for their e-commerce platform for 6 months.',
    scopeBoundaries: 'Monthly UX reviews, bug fixes, minor enhancements. No major feature development.',
    deliverables: 'Monthly reports, updated designs, deployed fixes.',
    requestedDate: fmt(addDays(now, 7)),
    requestedBy: 'Carol Smith',
    priority: 'Medium',
    owner: 'David Lee',
    status: 'New',
    attachments: [],
    createdAt: fmt(subDays(now, 1)),
    updatedAt: fmt(subDays(now, 1)),
    sla: {
      reviewDeadline: fmt(addDays(now, 1)),
      estimationDeadline: fmt(addDays(now, 4)),
    },
    estimation: {
      templateId: '',
      roles: {
        BA: { mandays: 0, resources: 0, seniority: 'Mid', duration: '6 months' },
        UX: { mandays: 0, resources: 1, seniority: 'Senior', duration: '6 months' },
        FE: { mandays: 0, resources: 2, seniority: 'Mid', duration: '6 months' },
        PM: { mandays: 0, resources: 1, seniority: 'Mid', duration: '6 months' },
        SA: { mandays: 0, resources: 0, seniority: 'Lead', duration: '' },
      },
      assumptions: '',
      risks: '',
      duration: '6 months',
      submitted: false,
    },
    approval: {
      status: 'Not Started',
      demandManager: { status: 'Pending', comment: '', timestamp: '' },
      deliveryHead: { required: false, status: 'Pending', comment: '', timestamp: '' },
    },
    comments: [],
    activityLog: [
      { id: 'a1', action: 'Request created', actor: 'Carol Smith', timestamp: fmt(subDays(now, 1)) },
    ],
  },
  {
    id: 'REQ-003',
    clientName: 'FinTech Innovations',
    requestType: 'RFP',
    businessObjective: 'Build an API integration layer between their CRM and our DCX platform.',
    scopeBoundaries: 'API design, authentication, data mapping, error handling. No UI work.',
    deliverables: 'API specification, implementation, unit tests, deployment guide.',
    requestedDate: fmt(addDays(now, 21)),
    requestedBy: 'Emma Wilson',
    priority: 'High',
    owner: 'Frank Chen',
    status: 'In Progress',
    attachments: [],
    createdAt: fmt(subDays(now, 10)),
    updatedAt: fmt(subDays(now, 2)),
    sla: {
      reviewDeadline: fmt(subDays(now, 8)),
      estimationDeadline: fmt(subDays(now, 5)),
    },
    estimation: {
      templateId: 'tmpl-3',
      roles: {
        BA: { mandays: 2, resources: 1, seniority: 'Senior', duration: '' },
        UX: { mandays: 1, resources: 0, seniority: 'Mid', duration: '' },
        FE: { mandays: 4, resources: 1, seniority: 'Senior', duration: '' },
        PM: { mandays: 1, resources: 1, seniority: 'Mid', duration: '' },
        SA: { mandays: 3, resources: 1, seniority: 'Lead', duration: '' },
      },
      assumptions: 'CRM vendor provides sandbox access. Security team signs off within 1 week.',
      risks: 'CRM API changes, auth token expiry handling, rate limits.',
      duration: '3 weeks',
      submitted: true,
    },
    approval: {
      status: 'Approved',
      demandManager: { status: 'Approved', comment: 'Looks good. Proceed.', timestamp: fmt(subDays(now, 5)) },
      deliveryHead: { required: true, status: 'Approved', comment: 'High priority — approved for fast-track.', timestamp: fmt(subDays(now, 4)) },
    },
    comments: [
      { id: 'c1', author: 'Frank Chen', role: 'Owner', text: 'SA has reviewed the CRM API docs. Design is underway.', timestamp: fmt(subDays(now, 3)) },
    ],
    activityLog: [
      { id: 'a1', action: 'Request created', actor: 'Emma Wilson', timestamp: fmt(subDays(now, 10)) },
      { id: 'a2', action: 'Status changed: New → In Review', actor: 'Frank Chen', timestamp: fmt(subDays(now, 9)) },
      { id: 'a3', action: 'Estimation submitted', actor: 'Frank Chen', timestamp: fmt(subDays(now, 6)) },
      { id: 'a4', action: 'Approved by Demand Manager', actor: 'Grace Kim', timestamp: fmt(subDays(now, 5)) },
      { id: 'a5', action: 'Approved by Delivery Head', actor: 'Henry Brown', timestamp: fmt(subDays(now, 4)) },
      { id: 'a6', action: 'Status changed: In Review → In Progress', actor: 'Frank Chen', timestamp: fmt(subDays(now, 3)) },
    ],
  },
  {
    id: 'REQ-004',
    clientName: 'HealthCare Plus',
    requestType: 'RFP',
    businessObjective: 'Complete UX revamp of patient-facing portal for WCAG 2.1 compliance and modern design.',
    scopeBoundaries: 'All patient-facing screens. No backend changes. Design system to be documented.',
    deliverables: 'Figma designs, component library, implementation, accessibility audit report.',
    requestedDate: fmt(addDays(now, 30)),
    requestedBy: 'Grace Kim',
    priority: 'Low',
    owner: 'Alice Johnson',
    status: 'Done',
    attachments: [],
    createdAt: fmt(subDays(now, 30)),
    updatedAt: fmt(subDays(now, 2)),
    sla: {
      reviewDeadline: fmt(subDays(now, 28)),
      estimationDeadline: fmt(subDays(now, 25)),
    },
    estimation: {
      templateId: 'tmpl-4',
      roles: {
        BA: { mandays: 2, resources: 1, seniority: 'Mid', duration: '' },
        UX: { mandays: 8, resources: 2, seniority: 'Senior', duration: '' },
        FE: { mandays: 7, resources: 2, seniority: 'Mid', duration: '' },
        PM: { mandays: 2, resources: 1, seniority: 'Mid', duration: '' },
        SA: { mandays: 1, resources: 0, seniority: 'Senior', duration: '' },
      },
      assumptions: 'Content is finalized. Stakeholders available weekly for review.',
      risks: 'Accessibility edge cases, browser compatibility.',
      duration: '8 weeks',
      submitted: true,
    },
    approval: {
      status: 'Approved',
      demandManager: { status: 'Approved', comment: 'Approved. Standard process.', timestamp: fmt(subDays(now, 24)) },
      deliveryHead: { required: false, status: 'N/A', comment: '', timestamp: '' },
    },
    comments: [],
    activityLog: [
      { id: 'a1', action: 'Request created', actor: 'Grace Kim', timestamp: fmt(subDays(now, 30)) },
      { id: 'a2', action: 'Status changed: New → In Review', actor: 'Alice Johnson', timestamp: fmt(subDays(now, 28)) },
      { id: 'a3', action: 'Estimation submitted', actor: 'Alice Johnson', timestamp: fmt(subDays(now, 26)) },
      { id: 'a4', action: 'Approved by Demand Manager', actor: 'Henry Brown', timestamp: fmt(subDays(now, 24)) },
      { id: 'a5', action: 'Status changed: In Review → In Progress', actor: 'Alice Johnson', timestamp: fmt(subDays(now, 22)) },
      { id: 'a6', action: 'Status changed: In Progress → Done', actor: 'Alice Johnson', timestamp: fmt(subDays(now, 2)) },
    ],
  },
]
