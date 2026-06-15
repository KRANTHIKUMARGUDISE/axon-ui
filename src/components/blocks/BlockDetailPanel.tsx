import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { mockBlocks, mockPipelines, delay } from '../../services/mockData'
import BlockShape from './BlockShape'
import type { BlockType } from '../../types'

const TYPE_COLORS: Record<string, string> = {
  Decision: '#f472b6', Execution: '#38bdf8', Knowledge: '#22d3b8',
  Control: '#f59e0b', Utility: '#a78bfa', IO: '#34d399',
}

const chipBase: React.CSSProperties = {
  borderRadius: 20,
  padding: '1px 7px',
  fontSize: 9,
  fontWeight: 500,
  display: 'inline-block',
  whiteSpace: 'nowrap',
}

const tealChip: React.CSSProperties = {
  ...chipBase,
  background: 'var(--axon-teal-d)',
  color: 'var(--axon-teal)',
  border: '1px solid rgba(34,211,184,0.2)',
}

const purpleChip: React.CSSProperties = {
  ...chipBase,
  background: 'var(--axon-nx-glow)',
  color: 'var(--axon-nexus2)',
  border: '1px solid rgba(111,95,232,0.2)',
}

function hoursAgo(iso?: string): string {
  if (!iso) return '?'
  const diff = Date.now() - new Date(iso).getTime()
  const h = Math.floor(diff / 3600000)
  return h < 1 ? '<1' : String(h)
}

function formatCachedAt(iso?: string): string {
  if (!iso) return '—'
  const d = new Date(iso)
  const now = new Date()
  if (d.toDateString() === now.toDateString()) {
    return `Today ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
  }
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
}

const ADAPTER_LABEL: Record<string, { label: string; color: string }> = {
  'claude-skill': { label: 'Claude Skill', color: 'var(--axon-teal)' },
  'mock':         { label: 'Mock',         color: 'var(--axon-t3)' },
  'native':       { label: 'Native',       color: 'var(--axon-blue)' },
  'legacy-json':  { label: 'Legacy JSON',  color: 'var(--axon-amber)' },
}

interface Props {
  blockId: string
  onClose: () => void
}

export default function BlockDetailPanel({ blockId, onClose }: Props) {
  const navigate = useNavigate()
  const [tab, setTab] = useState<'details' | 'usedin'>('details')

  const { data: block, isLoading } = useQuery({
    queryKey: ['block', blockId],
    queryFn: async () => {
      await delay(300)
      const b = mockBlocks.find(x => x.id === blockId)
      if (!b) throw new Error('Block not found')
      return b
    },
  })

  if (isLoading) return (
    <div style={{ padding: 24, color: 'var(--axon-t3)', fontSize: 13 }}>Loading…</div>
  )
  if (!block) return null

  const color = TYPE_COLORS[block.type]
  const adapterMeta = ADAPTER_LABEL[block.adapterType] ?? { label: block.adapterType, color: 'var(--axon-t2)' }

  const handleDeactivate = () => {
    if (!window.confirm(`Deactivate "${block.name}"? This will remove it from active use.`)) return
    toast.success(`${block.name} deactivated`)
    onClose()
  }

  const handleSync = () => {
    console.log('Sync triggered:', block.id)
    toast.info('Sync triggered (dev mode)')
  }

  const pipelines = (block.usedInPipelineIds ?? []).map(id =>
    mockPipelines.find(p => p.id === id)?.name ?? id
  )

  return (
    <div style={{
      width: 300, flexShrink: 0, background: 'var(--axon-bg3)',
      border: '1px solid var(--axon-border)', borderRadius: 10,
      display: 'flex', flexDirection: 'column', overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{ padding: '16px 16px 12px', borderBottom: '1px solid var(--axon-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <BlockShape type={block.type as BlockType} size={36} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--axon-t1)' }}>{block.name}</div>
            <span style={{
              fontSize: 11, fontWeight: 500, padding: '2px 7px', borderRadius: 4,
              background: `${color}22`, color, display: 'inline-block', marginTop: 2,
            }}>
              {block.type}
            </span>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: 'var(--axon-t3)', cursor: 'pointer', fontSize: 18, lineHeight: 1, padding: 2 }}
          >
            ×
          </button>
        </div>
        <p style={{ fontSize: 12.5, color: 'var(--axon-t2)', lineHeight: 1.55, margin: 0 }}>
          {block.description}
        </p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--axon-border)' }}>
        {(['details', 'usedin'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              flex: 1, padding: '10px 0', border: 'none', background: 'none', cursor: 'pointer',
              fontSize: 12.5, fontWeight: tab === t ? 600 : 400,
              color: tab === t ? 'var(--axon-nexus2)' : 'var(--axon-t3)',
              borderBottom: tab === t ? '2px solid var(--axon-nexus)' : '2px solid transparent',
            }}
          >
            {t === 'details' ? 'Details' : 'Used In'}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
        {tab === 'details' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* Marketplace source box */}
            {block.marketplaceSource && (
              <div style={{
                background: 'var(--axon-bg5)', border: '1px solid var(--axon-border)',
                borderRadius: 6, padding: '10px 12px',
                display: 'flex', flexDirection: 'column', gap: 6,
              }}>
                <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--axon-t3)' }}>
                  Marketplace Source
                </div>
                <div style={{ fontFamily: 'monospace', fontSize: 10, color: 'var(--axon-t1)' }}>
                  {block.marketplacePath}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--axon-t3)' }}>
                  <span>Pinned: {block.marketplaceVersion}</span>
                  <span>Synced {hoursAgo(block.cachedAt)}h ago</span>
                </div>
                {block.syncStatus === 'Missing' && (
                  <div style={{ fontSize: 10, color: '#ef4444' }}>
                    ⚠ Deleted from Marketplace — using last cached version
                  </div>
                )}
                {block.syncStatus === 'Stale' && (
                  <div style={{ fontSize: 10, color: '#f59e0b' }}>
                    Update available in Marketplace
                  </div>
                )}
                {block.syncStatus === 'Unavailable' && (
                  <div style={{ fontSize: 10, color: '#f59e0b' }}>
                    Marketplace unreachable — using cached version
                  </div>
                )}
              </div>
            )}

            {/* Key-value */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                ['Version', block.version],
                ['Created by', block.createdBy ?? '—'],
                ['Runs', block.usageCount.toLocaleString()],
                ['Success rate', '91%'],
              ].map(([label, value]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                  <span style={{ color: 'var(--axon-t3)' }}>{label}</span>
                  <span style={{ color: 'var(--axon-t1)', fontWeight: 500 }}>{value}</span>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                <span style={{ color: 'var(--axon-t3)' }}>Adapter</span>
                <span style={{ color: adapterMeta.color, fontWeight: 500 }}>{adapterMeta.label}</span>
              </div>
              {block.executorType && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                  <span style={{ color: 'var(--axon-t3)' }}>Executor</span>
                  <span style={{ color: 'var(--axon-t1)', fontWeight: 500, fontFamily: 'monospace', fontSize: 11 }}>{block.executorType}</span>
                </div>
              )}
              {block.cachedAt && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                  <span style={{ color: 'var(--axon-t3)' }}>Cached at</span>
                  <span style={{ color: 'var(--axon-t1)', fontWeight: 500 }}>{formatCachedAt(block.cachedAt)}</span>
                </div>
              )}
            </div>

            <div style={{ height: 1, background: 'var(--axon-border)' }} />

            {/* Context Requirements */}
            <div>
              <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--axon-t3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
                Context Requirements
              </div>
              <div style={{ fontSize: 11, color: 'var(--axon-t3)', marginBottom: 8 }}>
                Delivery context injected before execution
              </div>
              {block.contextRequirements.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {block.contextRequirements.map(r => (
                    <span key={r} style={tealChip}>{r}</span>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 11, color: '#f59e0b' }}>
                  None declared — full context will be injected (higher token cost)
                </div>
              )}
            </div>

            {/* Output Schema */}
            <div>
              <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--axon-t3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
                Output Schema
              </div>
              <div style={{ fontSize: 11, color: 'var(--axon-t3)', marginBottom: 8 }}>
                Fields returned — enables branch conditions
              </div>
              {block.outputSchema.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {block.outputSchema.map(f => (
                    <span key={f} style={purpleChip}>{f}</span>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 11, color: 'var(--axon-t3)' }}>
                  None declared — branch conditions unavailable
                </div>
              )}
            </div>

            <div style={{ height: 1, background: 'var(--axon-border)' }} />

            {/* Inputs */}
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--axon-t2)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Inputs
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {block.inputs.map(port => (
                  <div key={port.name} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: TYPE_COLORS[port.type] ?? '#888', flexShrink: 0, display: 'inline-block' }} />
                    <span style={{ color: 'var(--axon-t1)', fontWeight: 500 }}>{port.name}</span>
                    {port.required && (
                      <span style={{ marginLeft: 'auto', fontSize: 10, color: '#f472b6' }}>required</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div style={{ height: 1, background: 'var(--axon-border)' }} />

            {/* Outputs */}
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--axon-t2)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Outputs
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {block.outputs.map(port => (
                  <div key={port.name} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: TYPE_COLORS[port.type] ?? '#888', flexShrink: 0, display: 'inline-block' }} />
                    <span style={{ color: 'var(--axon-t1)', fontWeight: 500 }}>{port.name}</span>
                    {port.required && (
                      <span style={{ marginLeft: 'auto', fontSize: 10, color: '#f472b6' }}>required</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div>
            {pipelines.length === 0 ? (
              <p style={{ fontSize: 12.5, color: 'var(--axon-t3)', margin: 0 }}>Not used in any pipeline yet</p>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {pipelines.map(name => (
                  <span key={name} style={{
                    fontSize: 12, padding: '4px 10px', borderRadius: 6,
                    background: 'var(--axon-bg5)', color: 'var(--axon-t2)',
                    border: '1px solid var(--axon-border)',
                  }}>
                    {name}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid var(--axon-border)', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <button
          onClick={() => navigate('/pipelines/new')}
          style={{
            width: '100%', padding: '8px 0', borderRadius: 7, border: 'none',
            background: 'var(--axon-nexus)', color: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer',
          }}
        >
          Add to pipeline
        </button>
        <div style={{ display: 'flex', gap: 8 }}>
          {block.syncStatus !== 'Local' && (
            <button
              onClick={block.syncStatus !== 'Missing' ? handleSync : undefined}
              disabled={block.syncStatus === 'Missing'}
              title={block.syncStatus === 'Missing' ? 'Cannot sync — deleted from Marketplace' : undefined}
              style={{
                flex: 1, padding: '7px 0', borderRadius: 7,
                background: block.syncStatus === 'Missing' ? 'rgba(34,211,184,0.05)' : 'rgba(34,211,184,0.1)',
                border: '1px solid rgba(34,211,184,0.25)',
                color: block.syncStatus === 'Missing' ? 'var(--axon-t4)' : 'var(--axon-teal)',
                fontSize: 13, cursor: block.syncStatus === 'Missing' ? 'not-allowed' : 'pointer',
                opacity: block.syncStatus === 'Missing' ? 0.5 : 1,
              }}
            >
              ↺ Sync
            </button>
          )}
          <button
            onClick={() => toast.info('Edit coming soon')}
            style={{
              flex: 1, padding: '7px 0', borderRadius: 7,
              background: 'var(--axon-bg5)', border: '1px solid var(--axon-border)',
              color: 'var(--axon-t1)', fontSize: 13, cursor: 'pointer',
            }}
          >
            Edit
          </button>
          <button
            onClick={handleDeactivate}
            style={{
              flex: 1, padding: '7px 0', borderRadius: 7,
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
              color: '#ef4444', fontSize: 13, cursor: 'pointer',
            }}
          >
            Deactivate
          </button>
        </div>
      </div>
    </div>
  )
}
