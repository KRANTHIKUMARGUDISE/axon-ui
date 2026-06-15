import { useState, useRef, useEffect } from 'react'
import { toast } from 'sonner'
import { mockBlocks, delay } from '../../services/mockData'
import BlockShape from './BlockShape'
import type { BuildingBlock, BlockType, BlockPort } from '../../types'

/* ── constants ───────────────────────────────────────────────────── */

const BLOCK_TYPES: BlockType[] = ['Decision', 'Execution', 'Knowledge', 'Control', 'Utility', 'IO']

const ADAPTER_OPTIONS = [
  { value: 'claude-skill', help: 'Agent is a Claude Code skill in Marketplace (most common)' },
  { value: 'mock',         help: 'Simulated agent for testing pipelines' },
  { value: 'native',       help: 'Agent speaks AXON contract directly' },
  { value: 'legacy-json',  help: 'Agent has custom input/output format — requires mapping' },
] as const
type AdapterType = (typeof ADAPTER_OPTIONS)[number]['value']

const CTX_CHIPS = [
  { key: 'ticket',        desc: 'Jira ticket details' },
  { key: 'spec',          desc: 'Generated specification' },
  { key: 'domainDocs',    desc: 'MINERVA domain documents' },
  { key: 'repoStructure', desc: 'Repository file structure' },
  { key: 'repoPath',      desc: 'Workspace repository path' },
  { key: 'changedFiles',  desc: 'List of modified files' },
  { key: 'testResults',   desc: 'Test run output' },
  { key: 'testConfig',    desc: 'Test configuration' },
  { key: 'prUrl',         desc: 'Created PR link' },
  { key: 'summary',       desc: 'Running delivery summary' },
]

const OUT_CHIPS = [
  { key: 'score',          desc: 'Numeric score (e.g. RRA score)' },
  { key: 'readinessLevel', desc: 'Ready / NeedsInfo / OutOfScope' },
  { key: 'missingFields',  desc: 'List of missing items' },
  { key: 'changedFiles',   desc: 'Files modified' },
  { key: 'testResults',    desc: 'Test pass/fail breakdown' },
  { key: 'coverage',       desc: 'Test coverage percentage' },
  { key: 'prUrl',          desc: 'Created PR URL' },
  { key: 'prNumber',       desc: 'PR number' },
  { key: 'decision',       desc: 'Pass / Fail decision' },
  { key: 'summary',        desc: 'Text summary' },
]

/* ── shared styles ───────────────────────────────────────────────── */

const inp: React.CSSProperties = {
  width: '100%', padding: '7px 10px', borderRadius: 6, fontSize: 13,
  background: 'var(--axon-bg4)', border: '1px solid var(--axon-border2)',
  color: 'var(--axon-t1)', outline: 'none', boxSizing: 'border-box',
}
const lbl: React.CSSProperties = {
  fontSize: 11.5, color: 'var(--axon-t3)', marginBottom: 5, display: 'block',
}
const secHdr: React.CSSProperties = {
  fontSize: 10.5, fontWeight: 700, color: 'var(--axon-t3)', textTransform: 'uppercase',
  letterSpacing: '0.08em', marginBottom: 10,
}
const helper: React.CSSProperties = {
  fontSize: 11, color: 'var(--axon-t3)', marginTop: 4, display: 'block', lineHeight: 1.5,
}
const divider: React.CSSProperties = {
  borderTop: '1px solid var(--axon-border)', margin: '14px 0',
}

/* ── ChipPicker ──────────────────────────────────────────────────── */

function ChipPicker({
  predefined, selected, onToggle, customInput, onCustomChange, onAddCustom,
}: {
  predefined: { key: string; desc: string }[]
  selected: string[]
  onToggle: (k: string) => void
  customInput: string
  onCustomChange: (v: string) => void
  onAddCustom: () => void
}) {
  const extras = selected.filter(s => !predefined.find(p => p.key === s))
  const all = [...predefined, ...extras.map(e => ({ key: e, desc: 'custom' }))]
  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
        {all.map(c => {
          const on = selected.includes(c.key)
          return (
            <button
              key={c.key}
              type="button"
              title={c.desc}
              onClick={() => onToggle(c.key)}
              style={{
                padding: '3px 9px', borderRadius: 12, fontSize: 11.5, cursor: 'pointer',
                border: `1px solid ${on ? '#22d3b8' : 'var(--axon-border2)'}`,
                background: on ? 'rgba(34,211,184,0.15)' : 'var(--axon-bg4)',
                color: on ? '#22d3b8' : 'var(--axon-t3)',
                fontWeight: on ? 600 : 400,
                transition: 'all 0.12s',
              }}
            >
              {c.key}
            </button>
          )
        })}
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        <input
          style={{ ...inp, flex: 1 }}
          placeholder="Custom field…"
          value={customInput}
          onChange={e => onCustomChange(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); onAddCustom() } }}
        />
        <button
          type="button"
          onClick={onAddCustom}
          style={{
            padding: '7px 10px', borderRadius: 6, border: '1px solid var(--axon-border2)',
            background: 'var(--axon-bg4)', color: 'var(--axon-t2)', fontSize: 12, cursor: 'pointer',
          }}
        >
          Add
        </button>
      </div>
    </div>
  )
}

/* ── CollapsibleSection ──────────────────────────────────────────── */

function CollapsibleSection({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: 'none', border: 'none', cursor: 'pointer', padding: '2px 0', marginBottom: open ? 10 : 0,
        }}
      >
        <span style={{ ...secHdr, marginBottom: 0 }}>{label}</span>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none"
          style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.18s', color: 'var(--axon-t3)', flexShrink: 0 }}
        >
          <path d="M2.5 4.5L7 9.5L11.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && children}
    </div>
  )
}

/* ── props ───────────────────────────────────────────────────────── */

interface CreateBlockFormProps {
  onClose: () => void
  onCreated: (block: BuildingBlock) => void
}

/* ── component ───────────────────────────────────────────────────── */

export default function CreateBlockForm({ onClose, onCreated }: CreateBlockFormProps) {
  const [name, setName]               = useState('')
  const [description, setDescription] = useState('')
  const [type, setType]               = useState<BlockType>('Execution')
  const [executorType, setExecutorType] = useState('')
  const [adapterType, setAdapterType] = useState<AdapterType>('claude-skill')
  const [tagInput, setTagInput]       = useState('')
  const [tags, setTags]               = useState<string[]>([])
  const [ctxSelected, setCtxSelected] = useState<string[]>([])
  const [ctxCustom, setCtxCustom]     = useState('')
  const [outSelected, setOutSelected] = useState<string[]>([])
  const [outCustom, setOutCustom]     = useState('')
  const [mktUrl, setMktUrl]           = useState('')
  const [mktPath, setMktPath]         = useState('')
  const [mktVer, setMktVer]           = useState('')
  const [errors, setErrors]           = useState<Record<string, string>>({})
  const [submitting, setSubmitting]   = useState(false)

  const nameRef = useRef<HTMLInputElement>(null)
  useEffect(() => { nameRef.current?.focus() }, [])

  const addTag = () => {
    const v = tagInput.trim()
    if (v && !tags.includes(v)) setTags(t => [...t, v])
    setTagInput('')
  }

  const toggleCtx = (k: string) =>
    setCtxSelected(p => p.includes(k) ? p.filter(x => x !== k) : [...p, k])
  const addCtxCustom = () => {
    const v = ctxCustom.trim()
    if (v && !ctxSelected.includes(v)) setCtxSelected(p => [...p, v])
    setCtxCustom('')
  }
  const toggleOut = (k: string) =>
    setOutSelected(p => p.includes(k) ? p.filter(x => x !== k) : [...p, k])
  const addOutCustom = () => {
    const v = outCustom.trim()
    if (v && !outSelected.includes(v)) setOutSelected(p => [...p, v])
    setOutCustom('')
  }

  const adapterHelp = ADAPTER_OPTIONS.find(a => a.value === adapterType)?.help ?? ''

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!name.trim())         errs.name = 'Name is required'
    if (!executorType.trim()) errs.executorType = 'Executor Type is required'
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    setSubmitting(true)
    await delay(600)
    const newBlock: BuildingBlock = {
      id: `blk-${Date.now()}`,
      name: name.trim(),
      description,
      type,
      version: '1.0.0',
      tags,
      verified: false,
      usageCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'Kranthi Gudise',
      usedInPipelineIds: [],
      inputs:  [] as BlockPort[],
      outputs: [] as BlockPort[],
    }
    console.log('Block created:', {
      ...newBlock, executorType, adapterType,
      contextRequirements: ctxSelected,
      outputSchema: outSelected,
      marketplaceSource: mktUrl ? { repoUrl: mktUrl, agentPath: mktPath, version: mktVer } : null,
    })
    mockBlocks.push(newBlock)
    setSubmitting(false)
    toast.success('Block created (dev mode — no backend)')
    onCreated(newBlock)
    onClose()
  }

  const canCreate = !!(name.trim() && executorType.trim())

  return (
    <div style={{
      width: 300, flexShrink: 0,
      background: 'var(--axon-bg3)', border: '1px solid var(--axon-border)', borderRadius: 10,
      display: 'flex', flexDirection: 'column', overflow: 'hidden',
    }}>

      {/* Header */}
      <div style={{
        padding: '14px 16px 12px', borderBottom: '1px solid var(--axon-border)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0,
      }}>
        <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--axon-t1)' }}>Create Block</span>
        <button
          type="button" onClick={onClose}
          style={{ background: 'none', border: 'none', color: 'var(--axon-t3)', cursor: 'pointer', fontSize: 18, lineHeight: 1, padding: 2 }}
        >×</button>
      </div>

      {/* Scrollable body */}
      <form
        onSubmit={handleSubmit}
        style={{ flex: 1, overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 0 }}
      >

        {/* ── Identity ─────────────────────────────────────────────── */}
        <div style={secHdr}>Identity</div>

        <div style={{ marginBottom: 12 }}>
          <label style={lbl}>Name <span style={{ color: '#ef4444' }}>*</span></label>
          <input
            ref={nameRef}
            style={{ ...inp, ...(errors.name ? { border: '1px solid #ef4444' } : {}) }}
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. ADC Integration Checker"
          />
          {errors.name && <span style={{ ...helper, color: '#ef4444' }}>{errors.name}</span>}
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={lbl}>Description</label>
          <textarea
            rows={3}
            style={{ ...inp, resize: 'vertical' }}
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="What does this block do?"
          />
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={lbl}>Type <span style={{ color: '#ef4444' }}>*</span></label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BlockShape type={type} size={20} />
            <select
              style={{ ...inp, flex: 1 }}
              value={type}
              onChange={e => setType(e.target.value as BlockType)}
            >
              {BLOCK_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>

        <div style={divider} />

        {/* ── Execution ────────────────────────────────────────────── */}
        <div style={secHdr}>Execution</div>

        <div style={{ marginBottom: 12 }}>
          <label style={lbl}>Executor Type <span style={{ color: '#ef4444' }}>*</span></label>
          <input
            style={{ ...inp, ...(errors.executorType ? { border: '1px solid #ef4444' } : {}) }}
            value={executorType}
            onChange={e => setExecutorType(e.target.value)}
            placeholder="e.g. rra-assessment, mock, human-gate"
          />
          {errors.executorType
            ? <span style={{ ...helper, color: '#ef4444' }}>{errors.executorType}</span>
            : <span style={helper}>How AXON routes execution to the right agent</span>
          }
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={lbl}>Adapter Type</label>
          <select style={inp} value={adapterType} onChange={e => setAdapterType(e.target.value as AdapterType)}>
            {ADAPTER_OPTIONS.map(a => <option key={a.value} value={a.value}>{a.value}</option>)}
          </select>
          <span style={helper}>{adapterHelp}</span>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={lbl}>Tags</label>
          <div style={{ display: 'flex', gap: 6, marginBottom: 7 }}>
            <input
              style={{ ...inp, flex: 1 }}
              value={tagInput}
              onChange={e => setTagInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
              placeholder="e.g. rra, assessment, quality"
            />
            <button
              type="button" onClick={addTag}
              style={{
                padding: '7px 10px', borderRadius: 6, border: '1px solid var(--axon-border2)',
                background: 'var(--axon-bg4)', color: 'var(--axon-t2)', fontSize: 12, cursor: 'pointer',
              }}
            >Add</button>
          </div>
          {tags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {tags.map(t => (
                <span key={t} style={{
                  display: 'flex', alignItems: 'center', gap: 4,
                  fontSize: 11, padding: '2px 8px', borderRadius: 10,
                  background: 'var(--axon-bg5)', color: 'var(--axon-t3)',
                  border: '1px solid var(--axon-border)',
                }}>
                  {t}
                  <button
                    type="button"
                    onClick={() => setTags(ts => ts.filter(x => x !== t))}
                    style={{ background: 'none', border: 'none', color: 'var(--axon-t3)', cursor: 'pointer', padding: 0, fontSize: 12, lineHeight: 1 }}
                  >×</button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div style={divider} />

        {/* ── Context Requirements ──────────────────────────────────── */}
        <div style={secHdr}>Context Requirements</div>
        <span style={{ ...helper, marginTop: 0, marginBottom: 10, display: 'block' }}>
          What delivery context fields does this block need as input?
          AXON will inject only these fields — keeps token cost low.
        </span>
        <div style={{ marginBottom: 12 }}>
          <ChipPicker
            predefined={CTX_CHIPS}
            selected={ctxSelected}
            onToggle={toggleCtx}
            customInput={ctxCustom}
            onCustomChange={setCtxCustom}
            onAddCustom={addCtxCustom}
          />
        </div>

        <div style={divider} />

        {/* ── Output Schema ─────────────────────────────────────────── */}
        <div style={secHdr}>Output Schema</div>
        <span style={{ ...helper, marginTop: 0, marginBottom: 10, display: 'block' }}>
          What fields does this block return in its result?
          Used for branch conditions in Pipeline Creator.
        </span>
        <div style={{ marginBottom: 12 }}>
          <ChipPicker
            predefined={OUT_CHIPS}
            selected={outSelected}
            onToggle={toggleOut}
            customInput={outCustom}
            onCustomChange={setOutCustom}
            onAddCustom={addOutCustom}
          />
        </div>

        <div style={divider} />

        {/* ── Marketplace Source (collapsible) ──────────────────────── */}
        <CollapsibleSection label="Marketplace Source (optional)">
          <span style={{ ...helper, marginTop: 0, marginBottom: 10, display: 'block' }}>
            If this block comes from the company Marketplace,
            link it here for sync and versioning.
          </span>
          <div style={{ marginBottom: 10 }}>
            <label style={lbl}>Marketplace Repo URL</label>
            <input style={inp} value={mktUrl} onChange={e => setMktUrl(e.target.value)} placeholder="github.com/org/marketplace" />
          </div>
          <div style={{ marginBottom: 10 }}>
            <label style={lbl}>Agent Path</label>
            <input style={inp} value={mktPath} onChange={e => setMktPath(e.target.value)} placeholder="agents/rra-assessment" />
          </div>
          <div style={{ marginBottom: 4 }}>
            <label style={lbl}>Version</label>
            <input style={inp} value={mktVer} onChange={e => setMktVer(e.target.value)} placeholder="1.3.0" />
          </div>
        </CollapsibleSection>

      </form>

      {/* Footer */}
      <div style={{
        padding: '12px 16px', borderTop: '1px solid var(--axon-border)',
        display: 'flex', gap: 8, flexShrink: 0,
      }}>
        <button
          type="button" onClick={onClose}
          style={{
            flex: 1, padding: '8px 0', borderRadius: 7,
            border: '1px solid var(--axon-border2)', background: 'none',
            color: 'var(--axon-t2)', fontSize: 13, cursor: 'pointer',
          }}
        >Cancel</button>
        <button
          type="submit" form=""
          disabled={!canCreate || submitting}
          onClick={handleSubmit}
          style={{
            flex: 2, padding: '8px 0', borderRadius: 7, border: 'none',
            background: canCreate && !submitting ? 'var(--axon-nexus)' : 'var(--axon-bg5)',
            color: canCreate && !submitting ? '#fff' : 'var(--axon-t3)',
            fontWeight: 600, fontSize: 13,
            cursor: canCreate && !submitting ? 'pointer' : 'default',
            transition: 'background 0.15s',
          }}
        >
          {submitting ? 'Creating…' : 'Create Block'}
        </button>
      </div>

    </div>
  )
}
