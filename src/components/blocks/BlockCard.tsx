import type { BuildingBlock } from '../../types'
import BlockShape from './BlockShape'

const TYPE_COLORS: Record<string, string> = {
  Decision:  'rgba(244,114,182,0.15)',
  Execution: 'rgba(56,189,248,0.15)',
  Knowledge: 'rgba(34,211,184,0.15)',
  Control:   'rgba(245,158,11,0.15)',
  Utility:   'rgba(167,139,250,0.15)',
  IO:        'rgba(52,211,153,0.15)',
}
const TYPE_TEXT: Record<string, string> = {
  Decision:  '#f472b6',
  Execution: '#38bdf8',
  Knowledge: '#22d3b8',
  Control:   '#f59e0b',
  Utility:   '#a78bfa',
  IO:        '#34d399',
}

const SYNC_DOT: Record<string, string> = {
  Synced:      '#10b981',
  Stale:       '#f59e0b',
  Unavailable: '#f59e0b',
  Missing:     '#ef4444',
  Local:       '#64748b',
  NeverSynced: '#38bdf8',
}
const SYNC_LABEL: Record<string, string> = {
  Synced:      'Synced',
  Stale:       'Update available',
  Unavailable: 'Cached',
  Missing:     'Deleted',
  Local:       'Local',
  NeverSynced: 'Never synced',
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

const greyChip: React.CSSProperties = {
  ...chipBase,
  background: 'var(--axon-bg3)',
  color: 'var(--axon-t4)',
  border: '1px solid var(--axon-border)',
}

interface Props {
  block: BuildingBlock
  selected: boolean
  onClick: () => void
}

export default function BlockCard({ block, selected, onClick }: Props) {
  const extraReqs = block.contextRequirements.length > 3 ? block.contextRequirements.length - 3 : 0
  const extraOut = block.outputSchema.length > 2 ? block.outputSchema.length - 2 : 0

  return (
    <div
      onClick={onClick}
      style={{
        background: selected ? 'rgba(111,95,232,0.07)' : 'var(--axon-bg3)',
        border: selected ? '1.5px solid var(--axon-nexus)' : '1px solid var(--axon-border)',
        borderRadius: 10,
        padding: '14px 16px',
        cursor: 'pointer',
        transition: 'border-color 0.15s, background 0.15s',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        position: 'relative',
      }}
    >
      {/* SyncStatus indicator — top right */}
      <div style={{
        position: 'absolute', top: 10, right: 12,
        display: 'flex', alignItems: 'center', gap: 4,
      }}>
        <span style={{
          width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
          background: SYNC_DOT[block.syncStatus] ?? '#888',
          display: 'inline-block',
        }} />
        <span style={{ fontSize: 9, color: 'var(--axon-t4)' }}>
          {SYNC_LABEL[block.syncStatus]}
        </span>
      </div>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingRight: 80 }}>
        <BlockShape type={block.type} size={38} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--axon-t1)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {block.name}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 3 }}>
            <span style={{
              fontSize: 11, fontWeight: 500, padding: '2px 7px', borderRadius: 4,
              background: TYPE_COLORS[block.type], color: TYPE_TEXT[block.type],
              display: 'inline-block',
            }}>
              {block.type}
            </span>
            {block.adapterType === 'mock' && (
              <span style={{ fontSize: 11, fontWeight: 500, padding: '2px 7px', borderRadius: 4, background: 'rgba(100,116,139,0.15)', color: '#94a3b8', display: 'inline-block' }}>Mock</span>
            )}
            {block.adapterType === 'native' && (
              <span style={{ fontSize: 11, fontWeight: 500, padding: '2px 7px', borderRadius: 4, background: 'rgba(56,189,248,0.15)', color: '#38bdf8', display: 'inline-block' }}>Native</span>
            )}
            {block.adapterType === 'legacy-json' && (
              <span style={{ fontSize: 11, fontWeight: 500, padding: '2px 7px', borderRadius: 4, background: 'rgba(245,158,11,0.15)', color: '#f59e0b', display: 'inline-block' }}>Legacy</span>
            )}
          </div>
        </div>
      </div>

      {/* Description */}
      <div style={{
        fontSize: 12.5, color: 'var(--axon-t2)', lineHeight: 1.55,
        display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
      }}>
        {block.description}
      </div>

      {/* Context Requirements */}
      {block.contextRequirements.length > 0 && (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 9, color: 'var(--axon-t4)', flexShrink: 0 }}>Needs:</span>
          {block.contextRequirements.slice(0, 3).map(r => (
            <span key={r} style={tealChip}>{r}</span>
          ))}
          {extraReqs > 0 && <span style={greyChip}>+{extraReqs} more</span>}
        </div>
      )}

      {/* Output Schema */}
      {block.outputSchema.length > 0 && (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 9, color: 'var(--axon-t4)', flexShrink: 0 }}>Returns:</span>
          {block.outputSchema.slice(0, 2).map(f => (
            <span key={f} style={purpleChip}>{f}</span>
          ))}
          {extraOut > 0 && <span style={greyChip}>+{extraOut} more</span>}
        </div>
      )}

      {/* Tags */}
      {block.tags.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
          {block.tags.map(t => (
            <span key={t} style={{
              fontSize: 11, padding: '2px 7px', borderRadius: 4,
              background: 'var(--axon-bg5)', color: 'var(--axon-t3)',
              border: '1px solid var(--axon-border)',
            }}>
              {t}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: 'var(--axon-t3)', borderTop: '1px solid var(--axon-border)', paddingTop: 8 }}>
        <span style={{ fontFamily: 'monospace', fontSize: 11, color: 'var(--axon-t4)' }}>v{block.version}</span>
        <span>{block.usageCount.toLocaleString()} runs</span>
        {block.verified && (
          <span style={{
            marginLeft: 'auto', fontSize: 11, fontWeight: 500,
            color: '#22d3b8', background: 'rgba(34,211,184,0.1)',
            padding: '2px 7px', borderRadius: 4,
          }}>
            ✓ Verified
          </span>
        )}
      </div>
    </div>
  )
}
