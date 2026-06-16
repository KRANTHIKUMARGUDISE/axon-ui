import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { mockPipelines } from '../services/mockData'
import type { Pipeline } from '../types'
import PipelineCard from '../components/pipeline/PipelineCard'
import NewDeliveryModal from '../components/delivery/NewDeliveryModal'

// Collect all unique tags
const allTags = Array.from(new Set(mockPipelines.flatMap(p => p.tags ?? [])))

export default function Pipelines() {
  const navigate = useNavigate()
  const [pipelines, setPipelines] = useState<Pipeline[]>(mockPipelines)
  const [search, setSearch] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [runTarget, setRunTarget] = useState<Pipeline | null>(null)

  const filtered = pipelines.filter(p => {
    const matchesSearch = !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.description ?? '').toLowerCase().includes(search.toLowerCase())
    const matchesTags = selectedTags.length === 0 ||
      selectedTags.some(t => (p.tags ?? []).includes(t))
    return matchesSearch && matchesTags
  })

  const activeCount = pipelines.filter(p => p.isActive).length
  const totalRuns = 42 // hardcoded from mock delivery total

  function toggleTag(tag: string) {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    )
  }

  function handleRun(pipeline: Pipeline) {
    setRunTarget(pipeline)
  }

  function handleEdit(pipeline: Pipeline) {
    navigate(`/pipelines/${pipeline.id}/edit`)
  }

  function handleDuplicate(pipeline: Pipeline) {
    const copy: Pipeline = {
      ...pipeline,
      id: Date.now().toString(),
      name: `${pipeline.name} (copy)`,
      versionLabel: '1',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setPipelines(prev => [copy, ...prev])
    toast.success(`Duplicated "${pipeline.name}"`)
  }

  function handleDelete(pipeline: Pipeline) {
    setPipelines(prev => prev.filter(p => p.id !== pipeline.id))
    toast.success(`Deleted "${pipeline.name}"`)
  }

  return (
    <div style={{ height: '100%', overflowY: 'auto', background: 'var(--axon-bg)', display: 'flex', flexDirection: 'column' }}>
      {/* Top bar */}
      <div style={{
        padding: '20px 24px 0',
        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        flexShrink: 0,
      }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--axon-t1)', margin: 0 }}>Pipelines</h1>
          <p style={{ fontSize: 13, color: 'var(--axon-t3)', margin: '4px 0 0' }}>
            Browse, run and manage your delivery pipelines
          </p>
        </div>
        <button
          onClick={() => navigate('/pipelines/new')}
          style={{
            background: 'var(--axon-nexus, #6f5fe8)', border: 'none', color: '#fff',
            borderRadius: 7, padding: '8px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer',
          }}
        >
          + New Pipeline
        </button>
      </div>

      {/* Stats row */}
      <div style={{ padding: '16px 24px 0', display: 'flex', gap: 12, flexShrink: 0 }}>
        {[
          { label: 'Total Pipelines', value: pipelines.length },
          { label: 'Active', value: activeCount },
          { label: 'Total Runs', value: totalRuns },
        ].map(stat => (
          <div key={stat.label} style={{
            background: 'var(--axon-bg2)', border: '1px solid var(--axon-border)',
            borderRadius: 8, padding: '10px 16px', minWidth: 120,
          }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--axon-t1)' }}>{stat.value}</div>
            <div style={{ fontSize: 11, color: 'var(--axon-t3)', marginTop: 2 }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Filter row */}
      <div style={{ padding: '12px 24px', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', flexShrink: 0 }}>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search pipelines..."
          style={{
            background: 'var(--axon-bg2)', border: '1px solid var(--axon-border)',
            borderRadius: 6, padding: '6px 12px', fontSize: 12, color: 'var(--axon-t1)',
            outline: 'none', width: 220,
          }}
        />
        {allTags.map(tag => (
          <button
            key={tag}
            onClick={() => toggleTag(tag)}
            style={{
              fontSize: 11, padding: '4px 10px', borderRadius: 5, cursor: 'pointer',
              fontWeight: selectedTags.includes(tag) ? 600 : 400,
              background: selectedTags.includes(tag) ? 'rgba(111,95,232,0.15)' : 'var(--axon-bg2)',
              color: selectedTags.includes(tag) ? '#a78bfa' : 'var(--axon-t3)',
              border: selectedTags.includes(tag) ? '1px solid rgba(111,95,232,0.35)' : '1px solid var(--axon-border)',
              transition: 'all 0.12s',
            }}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, padding: '0 24px 24px' }}>
        {pipelines.length === 0 ? (
          /* Empty state — no pipelines at all */
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, padding: '80px 0' }}>
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none" style={{ opacity: 0.2 }}>
              <rect x="4" y="18" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="2" />
              <rect x="36" y="18" width="8" height="12" rx="2" stroke="currentColor" strokeWidth="2" />
              <line x1="16" y1="24" x2="36" y2="24" stroke="currentColor" strokeWidth="2" />
              <circle cx="24" cy="24" r="3" fill="currentColor" />
            </svg>
            <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--axon-t2)' }}>No pipelines yet</div>
            <div style={{ fontSize: 13, color: 'var(--axon-t3)' }}>Create your first pipeline to start delivering autonomously</div>
            <button
              onClick={() => navigate('/pipelines/new')}
              style={{
                background: 'var(--axon-nexus, #6f5fe8)', border: 'none', color: '#fff',
                borderRadius: 7, padding: '8px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer', marginTop: 4,
              }}
            >
              + Create Pipeline
            </button>
          </div>
        ) : filtered.length === 0 ? (
          /* Empty state — no search results */
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '60px 0' }}>
            <div style={{ fontSize: 15, color: 'var(--axon-t2)' }}>No pipelines match your search</div>
            <button
              onClick={() => { setSearch(''); setSelectedTags([]) }}
              style={{ fontSize: 12, color: '#a78bfa', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          /* Grid */
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 16,
          }}>
            {filtered.map(pipeline => (
              <PipelineCard
                key={pipeline.id}
                pipeline={pipeline}
                onRun={handleRun}
                onEdit={handleEdit}
                onDuplicate={handleDuplicate}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      <NewDeliveryModal
        isOpen={!!runTarget}
        onClose={() => setRunTarget(null)}
        defaultPipelineId={runTarget?.id}
      />
    </div>
  )
}
