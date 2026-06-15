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
  condition?: BranchCondition
}

export interface PipelineNode {
  id: string
  type: NodeType
  name: string
  blockId: string
  label: string
  positionX: number
  positionY: number
  config: Record<string, unknown>
}

export interface Pipeline {
  id: string
  name: string
  description: string
  nodes: PipelineNode[]
  edges: PipelineEdge[]
  createdAt: string
  updatedAt: string
}

export interface DeliveryStep {
  id: string
  name: string
  status: StepStatus
  startedAt?: string
  completedAt?: string
  output?: string
  error?: string
}

export interface Delivery {
  id: string
  ticketId: string
  title: string
  pipelineId: string
  pipelineName: string
  status: DeliveryStatus
  autonomyLevel: AutonomyLevel
  steps: DeliveryStep[]
  progress: number
  startedAt: string
  completedAt?: string
  ownerId: string
  ownerName: string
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
