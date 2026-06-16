Session: Pipelines Main View

Repo: axon-ui
Model: claude-sonnet-4-6
Estimated cost: $3–4

Context

Pipeline Creator (Session 14) is complete — engineers can design pipelines.
This session adds the Pipelines library screen where engineers browse,
run, duplicate and delete saved pipelines.

Pipeline Creator is a separate nav item. This screen links to it for
add and edit. Do not embed the creator here.

IMPORTANT: No backend yet.
Use mockPipelines from src/services/mockData.ts.
Save/delete/duplicate: console.log + toast only.
Run pipeline: opens NewDeliveryModal pre-filled with that pipeline.
Reference axon-ui-final.html for visual style.


Nav Update

Add "Pipelines" to sidebar between Deliveries and Pipeline Creator:

WORKSPACE
  Dashboard          /
  Deliveries         /deliveries

DESIGN
  Pipelines          /pipelines          ← add this
  Pipeline Creator   /pipelines/new
  Building Blocks    /blocks

Add route in App.tsx:

tsx<Route path="/pipelines" element={<Pipelines />} />

Also update Pipeline Creator to support edit mode:

tsx<Route path="/pipelines/new"     element={<PipelineCreator />} />
<Route path="/pipelines/:id/edit" element={<PipelineCreator />} />

In PipelineCreator.tsx — add at top:

tsxconst { id } = useParams()
const isEditMode = Boolean(id)

// If id present: find pipeline in mockPipelines, populate canvas
useEffect(() => {
  if (!id) return
  const pipeline = mockPipelines.find(p => p.id === id)
  if (!pipeline) return
  // Convert PipelineDefinition nodes/edges to ReactFlow format
  // Set nodes, edges, pipelineName, pipelineDescription state
}, [id])


STORY.MD

markdown# Story: Pipelines Main View

## Files to create
src/pages/Pipelines.tsx
src/components/pipeline/PipelineCard.tsx

## Files to update
src/components/layout/Sidebar.tsx   — add Pipelines nav item
src/App.tsx                         — add /pipelines route
                                      add /pipelines/:id/edit route
src/pages/PipelineCreator.tsx       — support edit mode via useParams

---

## Pipelines.tsx — Page Layout

Top bar:
  Title: "Pipelines"
  Subtitle: "Browse, run and manage your delivery pipelines"
  Right: "+ New Pipeline" button → navigate('/pipelines/new')

Filter row:
  Search input — filters by name or description (client side)
  placeholder: "Search pipelines..."
  Tags filter — multi-select dropdown
    Collect all unique tags from mockPipelines
    Click to filter — show pipelines matching any selected tag

Stats row (3 small stat cards):
  Total Pipelines    mockPipelines.length
  Active             count where isActive = true
  Total Runs         sum of all delivery counts (hardcode from mock)

Pipeline grid (2 columns):
  Map mockPipelines → PipelineCard
  If search/tag filter active: filter first
  If no results: empty state
    "No pipelines match your search"
    Clear filters link

Empty state (no pipelines at all):
  Pipeline icon (large, faded)
  "No pipelines yet"
  "Create your first pipeline to start delivering autonomously"
  "+ Create Pipeline" button → navigate('/pipelines/new')

---

## PipelineCard.tsx

Props:
  pipeline: Pipeline
  onRun: (pipeline: Pipeline) => void
  onEdit: (pipeline: Pipeline) => void
  onDuplicate: (pipeline: Pipeline) => void
  onDelete: (pipeline: Pipeline) => void

Card layout (full width of grid column):

  Header row:
    Left:  pipeline name (font-semibold)
    Right: status badge
           isActive = true  → green "Active"
           isActive = false → grey "Draft"

  Description:
    pipeline.description, 2 lines truncated

  Tags row:
    pipeline.tags mapped to small grey chips
    Max 4 tags shown, "+N more" if more

  Pipeline flow preview:
    Horizontal mini node chain showing block types
    Show first 5 nodes as small coloured shapes (12px)
    Connected by thin lines → arrows
    If more than 5 nodes: show "..." then count
    e.g.  ◯ → ◇ → ⬡ → □ → □ → ... +3
    Each shape coloured by type:
      IO:        green  ◯
      Decision:  pink   ◇
      Knowledge: teal   ⬡
      Execution: blue   □
      Control:   amber  ○
      Utility:   purple ⬭

  Stats row:
    Node count:   "{n} blocks"
    Version:      "v{versionLabel}"
    Last updated: relative date from updatedAt
                  "Today", "3 days ago", "2 weeks ago"
    Created by:   createdBy name

  Divider

  Action row:
    "▶ Run" button (primary, small)
      → calls onRun(pipeline)
    "✎ Edit" button (ghost, small)
      → calls onEdit(pipeline)
    "⧉ Duplicate" button (ghost, small)
      → calls onDuplicate(pipeline)
    "⋯" menu button (ghost, icon only)
      Dropdown with:
        Rename (placeholder toast)
        Export as JSON (placeholder toast)
        ─────
        Delete (red text)
          Confirm dialog: "Delete {name}? This cannot be undone."
          Confirm → calls onDelete(pipeline)

Card hover:
  Subtle border highlight (border-color to border2 variable)
  Slight shadow increase

---

## Pipelines.tsx — Handler Logic

```tsx
const [search, setSearch] = useState('')
const [selectedTags, setSelectedTags] = useState([])
const [pipelines, setPipelines] = useState(mockPipelines)
const [runTarget, setRunTarget] = useState(null)

// Filter
const filtered = pipelines.filter(p => {
  const matchesSearch = !search ||
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.description?.toLowerCase().includes(search.toLowerCase())
  const matchesTags = selectedTags.length === 0 ||
    selectedTags.some(t => p.tags.includes(t))
  return matchesSearch && matchesTags
})

const handleRun = (pipeline: Pipeline) => {
  setRunTarget(pipeline)  // opens NewDeliveryModal
}

const handleEdit = (pipeline: Pipeline) => {
  navigate(`/pipelines/${pipeline.id}/edit`)
}

const handleDuplicate = (pipeline: Pipeline) => {
  const copy = {
    ...pipeline,
    id: Date.now().toString(),
    name: `${pipeline.name} (copy)`,
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  setPipelines(prev => [copy, ...prev])
  toast.success(`Duplicated "${pipeline.name}"`)
}

const handleDelete = (pipeline: Pipeline) => {
  setPipelines(prev => prev.filter(p => p.id !== pipeline.id))
  toast.success(`Deleted "${pipeline.name}"`)
}
```

## NewDeliveryModal integration

Render at bottom of Pipelines.tsx:
```tsx
<NewDeliveryModal
  isOpen={!!runTarget}
  onClose={() => setRunTarget(null)}
  defaultPipelineId={runTarget?.id}
/>
```

When modal opens with defaultPipelineId:
  Pipeline dropdown pre-selected to this pipeline
  Engineer just fills in Ticket ID and clicks Start

---

## PipelineCreator.tsx — Edit Mode Addition

Add to top of PipelineCreator:
```tsx
const { id } = useParams()

useEffect(() => {
  if (!id) return
  const existing = mockPipelines.find(p => p.id === id)
  if (!existing) return

  setPipelineName(existing.name)
  setPipelineDescription(existing.description ?? '')

  // Convert PipelineDefinition to ReactFlow nodes
  const rfNodes = existing.nodes.map(n => ({
    id: n.id,
    type: n.type.toLowerCase() + 'Node',
    position: n.position,
    data: {
      label: n.name,
      blockId: n.blockId,
      nodeType: n.type,
      config: n.config,
      timeoutSeconds: n.timeoutSeconds,
    }
  }))

  // Convert PipelineDefinition edges to ReactFlow edges
  const rfEdges = existing.edges.map(e => ({
    id: e.id,
    source: e.sourceNodeId,
    target: e.targetNodeId,
    type: 'conditionalEdge',
    data: {
      isDefault: e.isDefault,
      condition: e.condition ?? null,
    }
  }))

  setNodes(rfNodes)
  setEdges(rfEdges)
}, [id])
```

Top bar in edit mode:
  Show "Edit Pipeline" instead of "Untitled Pipeline"
  Save Pipeline button: console.log updated pipeline + toast

---

## Rules
- Do not build any backend calls — all mock data
- Run → NewDeliveryModal (already built, reuse it)
- Edit → navigate to Pipeline Creator (already built)
- Duplicate and Delete → local state only + toast
- Mini node preview in card: SVG shapes only, no ReactFlow
  Simple inline SVG, not interactive
- Tags filter: clicking a tag adds/removes from selectedTags
  Visual: selected tags show in purple, unselected in grey
- Search: client-side filter, no debounce needed (small list)
- Do not add pagination — pipelines list is small (< 50)
- Toast: use existing toast setup from the project