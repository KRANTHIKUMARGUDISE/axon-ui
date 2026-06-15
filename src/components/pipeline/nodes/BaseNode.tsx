import type React from 'react'
import { Handle, Position } from '@xyflow/react'
import BlockShape from '../../blocks/BlockShape'
import type { BlockType } from '../../../types'

const handleStyle = (color: string): React.CSSProperties => ({
  background: color, width: 8, height: 8, border: '2px solid #0f1117',
})

const TYPE_COLORS: Record<string, string> = {
  Decision:  '#ec4899',
  Execution: '#38bdf8',
  Knowledge: '#22d3b8',
  Control:   '#f59e0b',
  Utility:   '#9b87f5',
  IO:        '#10b981',
}

interface BaseNodeData {
  label: string
  blockId: string
  nodeType: BlockType
  config: Record<string, unknown>
  timeoutSeconds?: number
  condition?: string
}

interface Props {
  id: string
  data: BaseNodeData
  selected?: boolean
}

export default function BaseNode({ id, data, selected }: Props) {
  const color = TYPE_COLORS[data.nodeType] ?? '#6f5fe8'
  const borderColor = selected ? color : `${color}66`

  return (
    <div
      style={{
        background: '#1a1f2e',
        border: `1.5px solid ${borderColor}`,
        borderRadius: 8,
        minWidth: 160,
        boxShadow: selected ? `0 0 0 2px ${color}44` : undefined,
      }}
    >
      <Handle type="target" position={Position.Left}  id="left"   style={handleStyle(color)} />
      <Handle type="target" position={Position.Top}   id="top"    style={handleStyle(color)} />
      <Handle type="source" position={Position.Bottom} id="bottom" style={handleStyle(color)} />

      <div style={{ padding: '8px 10px', display: 'flex', alignItems: 'center', gap: 6 }}>
        <BlockShape type={data.nodeType} size={20} />
        <span style={{ color: '#e2e8f0', fontSize: 12, fontWeight: 600, flex: 1 }}>
          {data.label}
        </span>
        <span
          style={{
            fontSize: 9,
            background: `${color}22`,
            color,
            border: `1px solid ${color}44`,
            borderRadius: 4,
            padding: '1px 5px',
            whiteSpace: 'nowrap',
          }}
        >
          {data.nodeType}
        </span>
      </div>

      {data.condition && (
        <div
          style={{
            margin: '0 10px 8px',
            fontSize: 10,
            background: '#6f5fe822',
            border: '1px solid #6f5fe844',
            borderRadius: 4,
            padding: '2px 6px',
            color: '#a78bfa',
          }}
        >
          {data.condition}
        </div>
      )}

      <Handle type="source" position={Position.Right} id="right" style={handleStyle(color)} />
    </div>
  )
}
