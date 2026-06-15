## Visual Reference
File `axon-ui-final.html` is in the repo root.
Extract these CSS custom properties for the Tailwind theme:

Background:   #07090f (bg), #0c0f1a (bg2), #111520 (bg3)
Primary:      #6f5fe8 (nexus), #9b87f5 (nexus2)
Success:      #10b981 (green)
Warning:      #f59e0b (amber)  
Error:        #ef4444 (red)
Info:         #38bdf8 (blue)
Teal:         #22d3b8
Text:         #f1f5f9 (t1), #94a3b8 (t2), #64748b (t3)
Border:       rgba(255,255,255,0.055)
Font body:    Inter
Font mono:    JetBrains Mono
Radius sm:    8px
Radius md:    12px
Radius lg:    16px

Configure these in CSS variables in index.css.
Sidebar width: 216px. Topbar height: 50px.
All components use dark theme by default.
Delete this file from repo root after reading it.

# Story: React App Scaffold

## Context
Repo: axon-ui
Session 1 complete: Vite + React + TypeScript + shadcn/ui initialised.
@microsoft/signalr, axios, react-router-dom, @tanstack/react-query installed.

## Objective
Build the app shell, routing, API client, and SignalR hook.
No screen content — placeholder pages only.

## Folder Structure
src/
  components/
    layout/
      AppShell.tsx       (sidebar + main content wrapper)
      Sidebar.tsx        (nav items, logo, user area)
  pages/
    Dashboard.tsx        (placeholder)
    Deliveries.tsx       (placeholder)
    DeliveryLiveView.tsx (placeholder — receives :id param)
    PipelineCreator.tsx  (placeholder)
    BuildingBlocks.tsx   (placeholder)
    About.tsx            (placeholder)
  services/
    api.ts               (axios client + all typed API calls)
  hooks/
    useSignalR.ts
    useDeliveries.ts
  types/
    index.ts             (TypeScript types for all API responses)
  App.tsx
  main.tsx

## Types (src/types/index.ts)
Export TypeScript interfaces matching API DTOs:
  Pipeline, PipelineNode, PipelineEdge, BranchCondition
  Delivery, DeliveryStep, DeliverySummary, PagedResponse<T>
  BuildingBlock, BlockPort
  AgentInput, AgentOutput
  CreateDeliveryRequest, CreatePipelineRequest, CreateBlockRequest
  ValidationResult
  
Enums as string unions:
  DeliveryStatus = 'Pending' | 'Running' | 'Paused' | 'Completed' | 'Failed' | 'Cancelled'
  StepStatus = 'Pending' | 'Running' | 'Completed' | 'Failed' | 'Skipped' | 'AwaitingHuman'
  AutonomyLevel = 'Guided' | 'Supervised' | 'Autonomous'
  NodeType = 'Decision' | 'Execution' | 'Knowledge' | 'Control' | 'IO' | 'Utility'
  BlockType = 'Decision' | 'Execution' | 'Knowledge' | 'Control' | 'IO' | 'Utility'

## API Service (src/services/api.ts)
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { 'Content-Type': 'application/json' }
})

Export typed functions:
  Pipelines:
    getPipelines(): Promise<Pipeline[]>
    getPipeline(id: string): Promise<Pipeline>
    createPipeline(data: CreatePipelineRequest): Promise<Pipeline>
    updatePipeline(id: string, data: Partial<CreatePipelineRequest>): Promise<Pipeline>
    deletePipeline(id: string): Promise<void>
    validatePipeline(id: string): Promise<ValidationResult>
  
  Deliveries:
    getDeliveries(params?: {status?,pipelineId?,search?,page?,pageSize?}): Promise<PagedResponse<DeliverySummary>>
    getDelivery(id: string): Promise<Delivery>
    createDelivery(data: CreateDeliveryRequest): Promise<Delivery>
    approveGate(id: string): Promise<void>
    rejectGate(id: string): Promise<void>
    pauseDelivery(id: string): Promise<void>
    cancelDelivery(id: string): Promise<void>
  
  Building Blocks:
    getBlocks(params?: {type?,search?,verified?}): Promise<BuildingBlock[]>
    getBlock(id: string): Promise<BuildingBlock>
    createBlock(data: CreateBlockRequest): Promise<BuildingBlock>
    updateBlock(id: string, data: Partial<CreateBlockRequest>): Promise<BuildingBlock>
    deactivateBlock(id: string): Promise<void>

## SignalR Hook (src/hooks/useSignalR.ts)
import { HubConnectionBuilder, HubConnection } from '@microsoft/signalr'

interface SignalRCallbacks {
  onStepStarted?: (event: StepStartedEvent) => void
  onStepCompleted?: (event: StepCompletedEvent) => void
  onStepFailed?: (event: StepFailedEvent) => void
  onGateReached?: (event: GateReachedEvent) => void
  onDeliveryCompleted?: (event: DeliveryCompletedEvent) => void
  onDeliveryFailed?: (event: DeliveryFailedEvent) => void
}

export function useSignalR(deliveryId: string | null, callbacks: SignalRCallbacks) {
  useEffect:
    if !deliveryId: return
    const connection = new HubConnectionBuilder()
      .withUrl(`${import.meta.env.VITE_API_URL}/hubs/delivery`)
      .withAutomaticReconnect()
      .build()
    
    Register all event handlers from callbacks
    connection.start()
    connection.invoke('JoinDelivery', deliveryId)
    
    cleanup: connection.invoke('LeaveDelivery', deliveryId), connection.stop()
  
  Dependency array: [deliveryId]

Also export SignalR event types:
  StepStartedEvent, StepCompletedEvent, StepFailedEvent, 
  GateReachedEvent, DeliveryCompletedEvent, DeliveryFailedEvent

## Deliveries Hook (src/hooks/useDeliveries.ts)
import { useQuery, useMutation } from '@tanstack/react-query'

export function useDeliveries(params?) — useQuery calling getDeliveries
export function useDelivery(id: string) — useQuery calling getDelivery, refetch every 5s if status Running/Paused
export function useCreateDelivery() — useMutation calling createDelivery
export function useApproveGate(deliveryId: string) — useMutation calling approveGate
export function useRejectGate(deliveryId: string) — useMutation calling rejectGate

## App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const queryClient = new QueryClient()

<QueryClientProvider client={queryClient}>
  <BrowserRouter>
    <AppShell>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/deliveries" element={<Deliveries />} />
        <Route path="/deliveries/:id" element={<DeliveryLiveView />} />
        <Route path="/pipelines/new" element={<PipelineCreator />} />
        <Route path="/blocks" element={<BuildingBlocks />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </AppShell>
  </BrowserRouter>
</QueryClientProvider>

## AppShell.tsx
Flex row, full height:
  <Sidebar /> (fixed width 216px)
  <main> (flex:1, overflow auto) — children rendered here

## Sidebar.tsx
Logo area: 
  Image tag or placeholder — use text "AXON" styled for now
  (We will replace with real logo image in a later polish step)

Nav items using NavLink from react-router-dom:
  / → Dashboard (icon: grid)
  /deliveries → Deliveries (icon: play)
  /pipelines/new → Pipeline Creator (icon: git-branch)
  /blocks → Building Blocks (icon: box)
  /about → About (icon: info)
  
  Use lucide-react for icons
  NavLink className: check isActive, apply active styles

User area at bottom:
  Avatar circle with initials "AK", name, role — hardcoded for now

## Placeholder Pages
Each page: 
  <div className="p-6">
    <h1 className="text-2xl font-bold">{Page Name}</h1>
    <p className="text-muted-foreground mt-2">Coming in next session.</p>
  </div>

## .env.local (axon-ui root)
VITE_API_URL=http://localhost:5001

## Rules
- Use shadcn/ui components where possible (Button, Badge, etc.)
- Dark theme: set class="dark" on html element in index.html
- No hardcoded colours — use Tailwind and CSS variables from shadcn
- TypeScript strict mode — no 'any' types
