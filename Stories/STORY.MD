IMPORTANT: No backend available yet. Import all data from 
src/services/mockData.ts — use mockBlocks, mockPipelines, 
mockDeliveries, mockDeliverySummaries, mockPagedDeliveries,
mockHealth, mockMarketplaceAgents as appropriate per screen.
Use the delay() helper to simulate loading states.
Do not make real API calls. All hooks should return mock data directly.
# Story: Update Block Card and Detail Panel

## Objective
Update BlockCard.tsx and BlockDetailPanel.tsx to show
contextRequirements, outputSchema, adapterType and syncStatus
from the BuildingBlock model.

## Types check
Ensure BuildingBlock in src/types/index.ts has:
  contextRequirements: string[]
  outputSchema: string[]
  adapterType: 'claude-skill' | 'mock' | 'native' | 'legacy-json'
  syncStatus: 'Synced' | 'Stale' | 'Unavailable' | 'Missing' | 'Local' | 'NeverSynced'
  marketplaceSource?: string
  marketplacePath?: string
  marketplaceVersion?: string
  cachedAt?: string
Add any that are missing.

---

## COMPONENT 1 — BlockCard.tsx

Keep everything existing. Add these only:

### SyncStatus indicator — top right corner
Small coloured dot + label, absolute positioned
  Synced:      green dot   "Synced"
  Stale:       amber dot   "Update available"
  Unavailable: amber dot   "Cached"
  Missing:     red dot     "Deleted"
  Local:       grey dot    "Local"
  NeverSynced: blue dot    "Never synced"
Font size: 9px, text in var(--t4)

### AdapterType badge — in header beside type badge
Only show for non-default adapters:
  claude-skill  → nothing (most common, keep card clean)
  mock          → grey badge "Mock"
  native        → blue badge "Native"
  legacy-json   → amber badge "Legacy"

### Context Requirements row — between description and tags
Only show if contextRequirements.length > 0
Label: "Needs:" in var(--t4) 9px
Chips: first 3 items, teal coloured pills (9px text)
If more than 3: "+N more" chip in grey
Row: display flex, gap 4px, flex-wrap wrap

### Output Schema row — below context row
Only show if outputSchema.length > 0
Label: "Returns:" in var(--t4) 9px
Chips: first 2 items, purple coloured pills (9px text)
If more than 2: "+N more" chip in grey

### Footer update
Add version in mono font left-aligned
  "v{block.version}"
Existing run count and verified badge stay on the right

---

## COMPONENT 2 — BlockDetailPanel.tsx

Keep existing tab structure (Details | Used In).
Update Details tab content:

### Add Marketplace source box
Show only if block.marketplaceSource exists
Inset card style (bg3 background, border, border-radius var(--r)):
  Header row: "Marketplace Source" label (10px uppercase grey)
  Path: block.marketplacePath in mono font (10px)
  Footer row:
    Left:  "Pinned: {marketplaceVersion}"
    Right: sync age — "Synced {X}h ago" from cachedAt
           calculate hours ago from cachedAt datetime

  Conditional messaging below path:
    syncStatus == Missing:
      Red text: "⚠ Deleted from Marketplace — using last cached version"
    syncStatus == Stale:
      Amber text: "Update available in Marketplace"
    syncStatus == Unavailable:
      Amber text: "Marketplace unreachable — using cached version"

### Update key-value section
Add these rows alongside existing (Version, Created by, Runs):
  Adapter     adapterType with colour label
              claude-skill → teal "Claude Skill"
              mock         → grey "Mock"
              native       → blue "Native"
              legacy-json  → amber "Legacy JSON"
  Executor    block.executorType in mono font
  Cached at   block.cachedAt formatted "Today HH:mm" or "DD MMM"
              Only show if cachedAt exists

### Add Context Requirements section
After key-value divider, before Inputs:
  Label: "Context Requirements" (10px uppercase grey)
  Helper text: "Delivery context injected before execution"
               (11px, var(--t3))
  If contextRequirements.length > 0:
    Wrap of teal pill chips, one per requirement
  If empty:
    Amber text (11px): "None declared — full context will be injected
                        (higher token cost)"

### Add Output Schema section
Below Context Requirements:
  Label: "Output Schema" (10px uppercase grey)
  Helper text: "Fields returned — enables branch conditions"
               (11px, var(--t3))
  If outputSchema.length > 0:
    Wrap of purple pill chips, one per field
  If empty:
    Grey text (11px): "None declared — branch conditions unavailable"

### Divider then existing Inputs/Outputs sections (keep as-is)

### Footer button update
Add sync button between "Add to pipeline" and "Edit":
  "↺ Sync" button (teal style)
  Hide if syncStatus == Local
  On click: console.log("Sync triggered:", block.id)
            show toast: "Sync triggered (dev mode)"
  If syncStatus == Missing:
    Show as disabled, tooltip: "Cannot sync — deleted from Marketplace"

## Chip style for both components
Teal chips (context):
  background: var(--teal-d)
  color: var(--teal)
  border: 1px solid rgba(34,211,184,0.2)
  border-radius: 20px
  padding: 1px 7px
  font-size: 9px
  font-weight: 500

Purple chips (output):
  background: var(--nx-glow)
  color: var(--nexus2)
  border: 1px solid rgba(111,95,232,0.2)
  same sizing

Grey "+N more" chip:
  background: var(--bg3)
  color: var(--t4)
  border: 1px solid var(--border)
  same sizing

## Rules
- Only BlockCard.tsx and BlockDetailPanel.tsx change
- Test with mockBlocks — all fields are populated there
- Keep all existing functionality — this is additive only
- Do not change card click behaviour or panel open/close
- Do not change Used In tab
- Do not change shape legend or type filter tabs
- Card should remain scannable — new rows are compact (9px chips)