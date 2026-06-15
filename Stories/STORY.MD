I have two reference files in the repo root:

1. axon-ui-final.html — complete UI design reference
   Read this to understand exact visual style:
   - CSS variables and colour palette
   - Component patterns (cards, badges, topbar, sidebar)
   - Screen layouts and spacing
   - Each screen has the exact HTML structure to follow

2. mockData.ts is in src/services/mockData.ts
   Use this for all data — no real API calls yet.

Match the design in axon-ui-final.html exactly.  Use the CSS variables already defined in index.css. Do not invent new colours or spacing. Delete both reference files from repo root after reading.

IMPORTANT: No backend available yet. Import all data from 
src/services/mockData.ts — use mockBlocks, mockPipelines, 
mockDeliveries, mockDeliverySummaries, mockPagedDeliveries,
mockHealth, mockMarketplaceAgents as appropriate per screen.
Use the delay() helper to simulate loading states.
Do not make real API calls. All hooks should return mock data directly.

# Story: Deliveries List Screen

## Context
Sessions 9-10 complete.
NewDeliveryModal exists in src/components/delivery/NewDeliveryModal.tsx
useDeliveries hook exists.
API endpoints for deliveries all working.

## Objective
Build the Deliveries page with search, filter tabs, sortable table,
and slide-out detail panel.

## State in Deliveries.tsx
  search: string (debounced)
  activeStatus: string ('All' | 'Running' | 'Waiting' | 'Completed' | 'Failed' | 'Cancelled')
  activePipelineId: string | null
  page: number
  selectedDeliveryId: string | null  (drives panel open/close)

## Deliveries Page Layout
Full height flex row:
  Left: delivery list (flex:1, overflow auto)
  Right: slide-out panel (width 340px, shown when selectedDeliveryId set)

## List Side

Top bar:
  Title "Deliveries", subtitle "Track and manage all pipeline executions"
  "+ New Delivery" button → opens NewDeliveryModal

Filter row:
  Search input (placeholder: "Search by ticket ID, title, pipeline…")
    onChange: debounce 300ms, update search state, reset page to 1
  Pipeline select dropdown (fetch getPipelines())
  
Status tabs:
  All | Running | Waiting | Completed | Failed | Cancelled
  Each shows count from API total (make separate count request per status or
  use the pageCount from current results — use whatever is simpler)
  Active tab: purple underline style

Table (shadcn Table component):
  Columns: Delivery, Pipeline, Status, Progress, Started, Duration, Owner, (action)
  
  Delivery cell:
    Top line: ticket ID in font-medium
    Bottom line: ticket title in text-muted-foreground text-sm
  
  Status cell: Badge with colour per status
  
  Progress cell:
    Progress bar (custom — thin colored bar, full width of cell)
    Percentage text beside it
    Running: purple bar
    Completed: green bar
    Failed: red bar
    Waiting: amber bar
  
  Started: format as "Today HH:mm" or "Yesterday HH:mm" or date
  
  Duration: format seconds as "Xm Xs" or "—" if not started
  
  Owner: Avatar circle with initials (use createdBy first two chars)
  
  Row click: setSelectedDeliveryId(delivery.id) — toggles panel
  If row is selected: highlight with subtle background
  
  Loading: 5 skeleton rows

Pagination row at bottom:
  "Showing X-Y of Z deliveries"
  Page buttons: prev, 1, 2, 3 ... last, next

## Slide-out Panel (src/components/delivery/DeliveryPanel.tsx)
Props: deliveryId: string, onClose: () => void

Fetch: useDelivery(deliveryId)

Header:
  Ticket ID + status badge
  Subtitle: "title · pipeline name"
  X close button

Progress section:
  "Progress — X of Y stages"
  Full width progress bar with percentage

Current Stage card:
  Block type icon (small coloured square with letter)
  Stage name in bold
  "Running for Xm Xs" or status text

Tabs: Overview (active) | Timeline | Logs
Timeline and Logs: just show "Coming soon"

Overview tab content:
  "Pipeline Flow" label
  List of all steps:
    Each step: icon (✓ done, spinning dot running, number pending, 🚦 gate) · name · status
    Done: green check, "✓ Done" in green
    Running: animated dot, "Running" in purple
    Pending: grey number, "Pending" in grey
    AwaitingHuman: amber gate, "Awaiting approval"
    Failed: red ✕, "Failed" in red

Divider

Key-value list:
  Started: formatted datetime
  Triggered by: createdBy
  Autonomy: autonomyLevel with colour (green for Autonomous)
  Repository: repo name or "—"
  Branch: "feat/{ticketId.toLowerCase()}" or "—"
  Workspace: workspacePath last segment or "—"

Footer button:
  "View Full Delivery →" → navigate('/deliveries/' + deliveryId)

## NewDeliveryModal integration
Import and render NewDeliveryModal at bottom of Deliveries.tsx
Use useNewDeliveryModal hook

## Rules
- Debounce search: use setTimeout/clearTimeout in useEffect — no extra library
- Panel width is fixed — on small screens it overlaps the list (acceptable for MVP)
- Row selection and panel are in sync: closing panel deselects row
- Do not refetch deliveries on panel open — use already fetched list for panel trigger,
  panel fetches its own detailed data via useDelivery(id)
