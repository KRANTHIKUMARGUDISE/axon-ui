import { useState, useMemo } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { mockBlocks, delay } from '../services/mockData'
import type { BlockType, BuildingBlock } from '../types'
import BlockShape from '../components/blocks/BlockShape'
import BlockCard from '../components/blocks/BlockCard'
import BlockDetailPanel from '../components/blocks/BlockDetailPanel'
import CreateBlockForm from '../components/blocks/CreateBlockForm'

const ALL_TYPES: BlockType[] = ['Decision', 'Execution', 'Knowledge', 'Control', 'Utility', 'IO']

const SHAPE_DESCRIPTIONS: Record<BlockType, string> = {
  Decision:  'Routes flow on output',
  Execution: 'Does actual work',
  Knowledge: 'Fetches and injects context',
  Control:   'Gates, loops, waits',
  Utility:   'Notifications, webhooks',
  IO:        'Pipeline entry and exit',
}

export default function BuildingBlocks() {
  const [selectedType, setSelectedType] = useState<BlockType | 'All'>('All')
  const [search, setSearch] = useState('')
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const queryClient = useQueryClient()

  const { data: blocks = [], isLoading } = useQuery({
    queryKey: ['blocks'],
    queryFn: async () => {
      await delay(400)
      return [...mockBlocks]
    },
  })

  const filtered = useMemo(() => {
    let b = blocks
    if (selectedType !== 'All') b = b.filter(x => x.type === selectedType)
    if (search.trim()) {
      const q = search.toLowerCase()
      b = b.filter(x => x.name.toLowerCase().includes(q) || x.description.toLowerCase().includes(q))
    }
    return b
  }, [blocks, selectedType, search])

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: blocks.length }
    ALL_TYPES.forEach(t => { c[t] = blocks.filter(b => b.type === t).length })
    return c
  }, [blocks])

  const handleCreated = (block: BuildingBlock) => {
    queryClient.invalidateQueries({ queryKey: ['blocks'] })
    setShowCreateForm(false)
    setSelectedBlockId(block.id)
  }

  const showRightPanel = selectedBlockId !== null || showCreateForm

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Top bar */}
      <div style={{ padding: '20px 24px 0', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: 'var(--axon-t1)' }}>Building Blocks</h1>
            <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--axon-t3)' }}>
              Reusable agents, actions and controls for your pipelines
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => toast.info('Import coming soon')}
              style={{
                padding: '8px 14px', borderRadius: 7, border: '1px solid var(--axon-border2)',
                background: 'var(--axon-bg4)', color: 'var(--axon-t2)', fontSize: 13, cursor: 'pointer',
              }}
            >
              ↑ Import
            </button>
            <button
              onClick={() => { setShowCreateForm(true); setSelectedBlockId(null) }}
              style={{
                padding: '8px 14px', borderRadius: 7, border: 'none',
                background: 'var(--axon-nexus)', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer',
              }}
            >
              + Create Block
            </button>
          </div>
        </div>

        {/* Shape legend */}
        <div style={{
          background: 'var(--axon-bg3)', border: '1px solid var(--axon-border)',
          borderRadius: 10, padding: '14px 18px', marginBottom: 18,
        }}>
          <div style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--axon-t3)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Shape Language — Block Types
          </div>
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
            {ALL_TYPES.map(t => (
              <div key={t} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, minWidth: 70 }}>
                <BlockShape type={t} size={28} />
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--axon-t1)' }}>{t}</div>
                <div style={{ fontSize: 11, color: 'var(--axon-t3)', textAlign: 'center' }}>{SHAPE_DESCRIPTIONS[t]}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Type tabs + search */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {(['All', ...ALL_TYPES] as const).map(t => (
              <button
                key={t}
                onClick={() => setSelectedType(t)}
                style={{
                  padding: '6px 12px', borderRadius: 6, fontSize: 12.5, cursor: 'pointer',
                  border: selectedType === t ? '1px solid var(--axon-nexus)' : '1px solid var(--axon-border)',
                  background: selectedType === t ? 'rgba(111,95,232,0.15)' : 'var(--axon-bg4)',
                  color: selectedType === t ? 'var(--axon-nexus2)' : 'var(--axon-t3)',
                  fontWeight: selectedType === t ? 600 : 400,
                }}
              >
                {t} <span style={{ opacity: 0.7 }}>{counts[t] ?? 0}</span>
              </button>
            ))}
          </div>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search blocks…"
            style={{
              marginLeft: 'auto', padding: '7px 12px', borderRadius: 7, fontSize: 13,
              background: 'var(--axon-bg4)', border: '1px solid var(--axon-border2)',
              color: 'var(--axon-t1)', outline: 'none', width: 200,
            }}
          />
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, display: 'flex', gap: 16, padding: '0 24px 24px', overflow: 'hidden', minHeight: 0 }}>
        {/* Block grid */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {isLoading ? (
            <div style={{ color: 'var(--axon-t3)', fontSize: 13, padding: 8 }}>Loading…</div>
          ) : filtered.length === 0 ? (
            <div style={{ color: 'var(--axon-t3)', fontSize: 13, padding: 8 }}>No blocks found.</div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: showRightPanel ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)',
              gap: 12,
              alignContent: 'start',
            }}>
              {filtered.map(block => (
                <BlockCard
                  key={block.id}
                  block={block}
                  selected={selectedBlockId === block.id}
                  onClick={() => {
                    setSelectedBlockId(block.id)
                    setShowCreateForm(false)
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right panel */}
        {showRightPanel && (
          showCreateForm ? (
            <CreateBlockForm
              onClose={() => setShowCreateForm(false)}
              onCreated={handleCreated}
            />
          ) : selectedBlockId ? (
            <BlockDetailPanel
              blockId={selectedBlockId}
              onClose={() => setSelectedBlockId(null)}
            />
          ) : null
        )}
      </div>
    </div>
  )
}
