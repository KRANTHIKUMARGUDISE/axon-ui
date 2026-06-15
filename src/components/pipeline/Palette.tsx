import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import type { BuildingBlock, BlockType } from '../../types'
import BlockShape from '../blocks/BlockShape'

const TYPE_ORDER: BlockType[] = ['IO', 'Decision', 'Execution', 'Knowledge', 'Control', 'Utility']

interface Props {
  blocks: BuildingBlock[]
  onPopoverChange?: (open: boolean) => void
}

interface PopoverState {
  block: BuildingBlock
  top: number
}

function InfoIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.5" />
      <line x1="7" y1="6" x2="7" y2="10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="7" cy="4" r="0.75" fill="currentColor" />
    </svg>
  )
}

function InfoPopover({ block, top, onClose }: { block: BuildingBlock; top: number; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    // capture phase catches events even when ReactFlow stops propagation
    window.addEventListener('mousedown', handler, true)
    return () => window.removeEventListener('mousedown', handler, true)
  }, [onClose])

  return createPortal(
    <div
      ref={ref}
      style={{
        position: 'fixed', left: 228, top, zIndex: 9999,
        width: 240,
        background: '#1a1f2e',
        border: '1px solid #334155',
        borderRadius: 8,
        boxShadow: '0 8px 24px #00000088',
        padding: 12,
        display: 'flex', flexDirection: 'column', gap: 8,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
        <BlockShape type={block.type as BlockType} size={20} />
        <span style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0' }}>{block.name}</span>
      </div>

      <p style={{ fontSize: 11, color: '#94a3b8', lineHeight: 1.5, margin: 0 }}>
        {block.description}
      </p>

      <div style={{ display: 'flex', gap: 8, fontSize: 10, color: '#64748b', borderTop: '1px solid #1e293b', paddingTop: 8 }}>
        <span>v{block.version}</span>
        {block.verified && <span style={{ color: '#22d3b8' }}>✓ Verified</span>}
        <span style={{ marginLeft: 'auto' }}>{block.usageCount} uses</span>
      </div>

      {block.tags.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          {block.tags.map(tag => (
            <span key={tag} style={{
              fontSize: 10, background: '#0f1117', border: '1px solid #334155',
              color: '#64748b', borderRadius: 4, padding: '1px 6px',
            }}>
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>,
    document.body
  )
}

export default function Palette({ blocks }: Props) {
  const [search, setSearch] = useState('')
  const [popover, setPopover] = useState<PopoverState | null>(null)

  const filtered = blocks.filter(b =>
    !search || b.name.toLowerCase().includes(search.toLowerCase())
  )

  const grouped = TYPE_ORDER.reduce<Record<string, BuildingBlock[]>>((acc, t) => {
    const items = filtered.filter(b => b.type === t)
    if (items.length) acc[t] = items
    return acc
  }, {})

  function handleInfoClick(e: React.MouseEvent<HTMLButtonElement>, block: BuildingBlock) {
    e.stopPropagation()
    if (popover?.block.id === block.id) {
      setPopover(null)
      return
    }
    const rect = e.currentTarget.getBoundingClientRect()
    setPopover({ block, top: rect.top })
  }

  return (
    <div style={{
      width: 220, flexShrink: 0,
      background: '#111827',
      borderRight: '1px solid #1e293b',
      display: 'flex', flexDirection: 'column',
      overflow: 'hidden',
    }}>
      <div style={{ padding: '8px 10px', borderBottom: '1px solid #1e293b' }}>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search blocks…"
          style={{
            width: '100%', background: '#1a1f2e',
            border: '1px solid #334155', borderRadius: 6,
            color: '#e2e8f0', fontSize: 12, padding: '5px 8px',
            outline: 'none', boxSizing: 'border-box',
          }}
        />
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '6px 0' }}>
        {Object.entries(grouped).map(([type, items]) => (
          <div key={type}>
            <div style={{
              fontSize: 10, fontWeight: 700, color: '#64748b',
              textTransform: 'uppercase', letterSpacing: '0.08em',
              padding: '8px 12px 4px',
            }}>
              {type}
            </div>
            {items.map(block => (
              <div
                key={block.id}
                draggable
                onDragStart={e => {
                  e.dataTransfer.setData('blockId', block.id)
                  e.dataTransfer.setData('blockType', block.type)
                  e.dataTransfer.setData('blockName', block.name)
                  e.dataTransfer.effectAllowed = 'copy'
                  setPopover(null)
                }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '5px 8px 5px 12px', cursor: 'grab', borderRadius: 4,
                }}
                onMouseEnter={e => (e.currentTarget.style.background = '#1e293b')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <BlockShape type={block.type as BlockType} size={22} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 11, color: '#e2e8f0', fontWeight: 500 }}>
                    {block.name}
                  </div>
                  <div style={{ fontSize: 10, color: '#475569' }}>
                    v{block.version}
                    {block.verified && <span style={{ color: '#22d3b8', marginLeft: 4 }}>●</span>}
                  </div>
                </div>
                <button
                  onClick={e => handleInfoClick(e, block)}
                  title="Block info"
                  style={{
                    flexShrink: 0,
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: popover?.block.id === block.id ? '#6f5fe8' : '#64748b',
                    lineHeight: 1, padding: '3px 3px', borderRadius: 4,
                    display: 'flex', alignItems: 'center',
                  }}
                >
                  <InfoIcon />
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>

      {popover && (
        <InfoPopover
          block={popover.block}
          top={popover.top}
          onClose={() => setPopover(null)}
        />
      )}
    </div>
  )
}
