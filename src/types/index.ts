export type DeliveryStatus = 'Pending' | 'Running' | 'Paused' | 'Completed' | 'Failed' | 'Cancelled'
export type StepStatus = 'Pending' | 'Running' | 'Completed' | 'Failed' | 'Skipped' | 'AwaitingHuman'
export type AutonomyLevel = 'Guided' | 'Supervised' | 'Autonomous'
export type NodeType = 'Decision' | 'Execution' | 'Knowledge' | 'Control' | 'IO' | 'Utility'
export type BlockType = 'Decision' | 'Execution' | 'Knowledge' | 'Control' | 'IO' | 'Utility'

export interface BranchCondition {
  expression: string
  targetNodeId: string
}

export interface PipelineEdge {
  id: string
  sourceNodeId: string
  targetNodeId: string
  isDefault?: boolean
  condition?: BranchCondition | null
}

export interface PipelineNode {
  id: string
  type: NodeType
  name: string
  blockId: string
  label: string
  positionX: number
  positionY: number
  position: { x: number; y: number }
  config: Record<string, unknown>
  timeoutSeconds?: number
}

export interface Pipeline {
  id: string
  name: string
  description: string
  nodes: PipelineNode[]
  edges: PipelineEdge[]
  createdAt: string
  updatedAt: string
  tags?: string[]
  isActive?: boolean
  versionLabel?: string
  createdBy?: string
}

export interface StepAgentOutput {
  summary?: string
  confidence?: number
  missingFields?: string[]
  humanGateReason?: string
  result?: { score?: number }
}

export interface DeliveryStep {
  id: string
  name: string
  status: StepStatus
  nodeName?: string
  nodeType?: string
  startedAt?: string
  completedAt?: string
  duration?: string
  tokenCount?: number
  agentOutput?: StepAgentOutput
  errorMessage?: string
  output?: string
  error?: string
}

export interface Delivery {
  id: string
  ticketId: string
  title: string
  pipelineId: string
  pipelineName: string
  pipelineSnapshot?: { name: string }
  status: DeliveryStatus
  autonomyLevel: AutonomyLevel
  steps: DeliveryStep[]
  progress: number
  startedAt: string
  completedAt?: string
  ownerId: string
  ownerName: string
  createdBy?: string
  workspacePath?: string
  repository?: string
  branch?: string
}

export interface DeliverySummary {
  id: string
  ticketId: string
  title: string
  pipelineId: string
  pipelineName: string
  status: DeliveryStatus
  progress: number
  startedAt: string
  completedAt?: string
  ownerName: string
  duration?: string
}

export interface PagedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}

export interface BlockPort {
  name: string
  type: BlockType
  required: boolean
  description?: string
}

export type AdapterType = 'claude-skill' | 'mock' | 'native' | 'legacy-json'
export type SyncStatus = 'Synced' | 'Stale' | 'Unavailable' | 'Missing' | 'Local' | 'NeverSynced'

export interface BuildingBlock {
  id: string
  name: string
  type: BlockType
  description: string
  version: string
  inputs: BlockPort[]
  outputs: BlockPort[]
  tags: string[]
  verified: boolean
  usageCount: number
  createdAt: string
  updatedAt: string
  createdBy?: string
  usedInPipelineIds?: string[]
  contextRequirements: string[]
  outputSchema: string[]
  adapterType: AdapterType
  syncStatus: SyncStatus
  executorType?: string
  marketplaceSource?: string
  marketplacePath?: string
  marketplaceVersion?: string
  cachedAt?: string
}

export interface AgentInput {
  name: string
  value: unknown
}

export interface AgentOutput {
  name: string
  value: unknown
}

export interface ValidationResult {
  valid: boolean
  errors: string[]
  warnings: string[]
}

export interface CreateDeliveryRequest {
  ticketId: string
  title: string
  pipelineId: string
  autonomyLevel: AutonomyLevel
  repository?: string
  branch?: string
}

export interface CreatePipelineRequest {
  name: string
  description: string
  nodes: Omit<PipelineNode, 'id'>[]
  edges: Omit<PipelineEdge, 'id'>[]
}

export interface CreateBlockRequest {
  name: string
  type: BlockType
  description: string
  inputs: BlockPort[]
  outputs: BlockPort[]
  tags: string[]
}
