import type { Pipeline, DeliverySummary, PagedResponse, Delivery, DeliveryStep } from '../types'

export const delay = (ms = 400): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms))

const now = new Date()
const ago = (minutes: number) => new Date(now.getTime() - minutes * 60_000).toISOString()

export const mockPipelines: Pipeline[] = [
  {
    id: 'pipe-sdlc',
    name: 'SDLC Delivery',
    description: 'Full software delivery lifecycle — ticket to PR',
    nodes: [], edges: [],
    createdAt: ago(10080), updatedAt: ago(60),
  },
  {
    id: 'pipe-rra',
    name: 'RRA Assessment',
    description: 'Requirement readiness assessment pipeline',
    nodes: [], edges: [],
    createdAt: ago(10080), updatedAt: ago(120),
  },
  {
    id: 'pipe-qa',
    name: 'QA Automation',
    description: 'Automated test generation and execution',
    nodes: [], edges: [],
    createdAt: ago(10080), updatedAt: ago(240),
  },
]

export const mockDeliverySummaries: DeliverySummary[] = [
  {
    id: 'del-1', ticketId: 'PROJ-2341', title: 'Payment API refactor',
    pipelineId: 'pipe-sdlc', pipelineName: 'SDLC Delivery',
    status: 'Running', progress: 66, startedAt: ago(18),
    ownerName: 'Arun Kumar', duration: '18m 24s',
  },
  {
    id: 'del-2', ticketId: 'PROJ-2338', title: 'Auth service tests',
    pipelineId: 'pipe-sdlc', pipelineName: 'SDLC Delivery',
    status: 'Paused', progress: 72, startedAt: ago(35),
    ownerName: 'Sarah M', duration: '12m 11s',
  },
  {
    id: 'del-3', ticketId: 'PROJ-2335', title: 'Sprint RRA batch',
    pipelineId: 'pipe-rra', pipelineName: 'RRA Assessment',
    status: 'Pending', progress: 0, startedAt: ago(47),
    ownerName: 'Arun Kumar',
  },
  {
    id: 'del-4', ticketId: 'PROJ-2329', title: 'Docs automation',
    pipelineId: 'pipe-qa', pipelineName: 'QA Automation',
    status: 'Completed', progress: 100,
    startedAt: ago(75), completedAt: ago(68),
    ownerName: 'Sarah M', duration: '7m 32s',
  },
  {
    id: 'del-5', ticketId: 'PROJ-2318', title: 'Security scan fix',
    pipelineId: 'pipe-sdlc', pipelineName: 'Security Pipeline',
    status: 'Failed', progress: 55,
    startedAt: ago(120), ownerName: 'Raj S', duration: '6m 21s',
  },
]

export const mockPagedDeliveries: PagedResponse<DeliverySummary> = {
  items: mockDeliverySummaries,
  total: 42, page: 1, pageSize: 5,
}

export function mockCreateDelivery(req: {
  ticketId: string
  pipelineId: string
  autonomyLevel: string
  repository?: string
}): Delivery {
  const pipe = mockPipelines.find(p => p.id === req.pipelineId) ?? mockPipelines[0]
  return {
    id: `del-${Date.now()}`,
    ticketId: req.ticketId,
    title: req.ticketId,
    pipelineId: pipe.id,
    pipelineName: pipe.name,
    status: 'Pending',
    autonomyLevel: (req.autonomyLevel as 'Guided' | 'Supervised' | 'Autonomous'),
    steps: [],
    progress: 0,
    startedAt: new Date().toISOString(),
    ownerId: 'user-1',
    ownerName: 'Arun Kumar',
    repository: req.repository,
  }
}

function steps(...defs: [string, DeliveryStep['status']][]): DeliveryStep[] {
  return defs.map(([name, status], i) => ({
    id: `step-${i + 1}`,
    name,
    status,
    startedAt: status !== 'Pending' ? ago(20 - i * 4) : undefined,
    completedAt: status === 'Completed' ? ago(15 - i * 3) : undefined,
  }))
}

export const mockDeliveries: Record<string, Delivery> = {
  'del-1': {
    id: 'del-1', ticketId: 'PROJ-2341', title: 'Payment API refactor',
    pipelineId: 'pipe-sdlc', pipelineName: 'SDLC Delivery',
    status: 'Running', autonomyLevel: 'Supervised', progress: 66,
    startedAt: ago(18), ownerId: 'user-1', ownerName: 'Arun Kumar',
    repository: 'github.com/org/payments-service',
    branch: 'feat/proj-2341',
    steps: steps(
      ['Ticket Fetch', 'Completed'],
      ['RRA Assessment', 'Completed'],
      ['Code Generation', 'Running'],
      ['PR Review Gate', 'Pending'],
      ['PR Creation', 'Pending'],
    ),
  },
  'del-2': {
    id: 'del-2', ticketId: 'PROJ-2338', title: 'Auth service tests',
    pipelineId: 'pipe-sdlc', pipelineName: 'SDLC Delivery',
    status: 'Paused', autonomyLevel: 'Guided', progress: 72,
    startedAt: ago(35), ownerId: 'user-2', ownerName: 'Sarah M',
    steps: steps(
      ['Ticket Fetch', 'Completed'],
      ['RRA Assessment', 'Completed'],
      ['Code Generation', 'Completed'],
      ['PR Review Gate', 'AwaitingHuman'],
      ['PR Creation', 'Pending'],
    ),
  },
  'del-3': {
    id: 'del-3', ticketId: 'PROJ-2335', title: 'Sprint RRA batch',
    pipelineId: 'pipe-rra', pipelineName: 'RRA Assessment',
    status: 'Pending', autonomyLevel: 'Supervised', progress: 0,
    startedAt: ago(47), ownerId: 'user-1', ownerName: 'Arun Kumar',
    steps: steps(
      ['Ticket Fetch', 'Pending'],
      ['RRA Assessment', 'Pending'],
      ['Report Generation', 'Pending'],
    ),
  },
  'del-4': {
    id: 'del-4', ticketId: 'PROJ-2329', title: 'Docs automation',
    pipelineId: 'pipe-qa', pipelineName: 'QA Automation',
    status: 'Completed', autonomyLevel: 'Autonomous', progress: 100,
    startedAt: ago(75), completedAt: ago(68), ownerId: 'user-2', ownerName: 'Sarah M',
    repository: 'github.com/org/docs-service',
    branch: 'feat/proj-2329',
    steps: steps(
      ['Ticket Fetch', 'Completed'],
      ['Test Generation', 'Completed'],
      ['Test Execution', 'Completed'],
      ['Report Generation', 'Completed'],
    ),
  },
  'del-5': {
    id: 'del-5', ticketId: 'PROJ-2318', title: 'Security scan fix',
    pipelineId: 'pipe-sdlc', pipelineName: 'Security Pipeline',
    status: 'Failed', autonomyLevel: 'Supervised', progress: 55,
    startedAt: ago(120), ownerId: 'user-3', ownerName: 'Raj S',
    steps: steps(
      ['Ticket Fetch', 'Completed'],
      ['Security Scan', 'Completed'],
      ['Code Generation', 'Failed'],
      ['PR Creation', 'Pending'],
    ),
  },
}

export const mockHealth = { status: 'ok', version: '1.0.0' }

export const mockMarketplaceAgents = [
  { id: 'mp-1', name: 'Coding Agent v2.3', type: 'Execution', version: '2.3' },
  { id: 'mp-2', name: 'Test Agent v1.9', type: 'Execution', version: '1.9' },
  { id: 'mp-3', name: 'RRA Assessment v1.3', type: 'Decision', version: '1.3' },
]
