import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { usePipelines } from '@/hooks/usePipelines'
import { useCreateDelivery } from '@/hooks/useDeliveries'
import type { AutonomyLevel } from '@/types'

// ── hook ──────────────────────────────────────────────────────────────────────
export function useNewDeliveryModal() {
  const [isOpen, setIsOpen] = useState(false)
  const [defaultPipelineId, setDefaultPipelineId] = useState<string | undefined>()

  return {
    isOpen,
    defaultPipelineId,
    open: (pipelineId?: string) => {
      setDefaultPipelineId(pipelineId)
      setIsOpen(true)
    },
    close: () => setIsOpen(false),
  }
}

// ── autonomy hint ──────────────────────────────────────────────────────────────
const AUTONOMY_HINTS: Record<AutonomyLevel, string> = {
  Guided: 'Nexus asks before each major step',
  Supervised: 'Nexus asks before creating PR',
  Autonomous: 'Ticket to PR without interruption',
}

// ── component ─────────────────────────────────────────────────────────────────
interface NewDeliveryModalProps {
  isOpen: boolean
  onClose: () => void
  defaultPipelineId?: string
}

export default function NewDeliveryModal({
  isOpen,
  onClose,
  defaultPipelineId,
}: NewDeliveryModalProps) {
  const navigate = useNavigate()
  const { data: pipelines } = usePipelines()
  const createDelivery = useCreateDelivery()

  const [ticketId, setTicketId] = useState('')
  const [pipelineId, setPipelineId] = useState('')
  const [repository, setRepository] = useState('')
  const [autonomyLevel, setAutonomyLevel] = useState<AutonomyLevel>('Supervised')

  const ticketRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) {
      setTicketId('')
      setRepository('')
      setAutonomyLevel('Supervised')
      setPipelineId(defaultPipelineId ?? '')
      setTimeout(() => ticketRef.current?.focus(), 50)
    }
  }, [isOpen, defaultPipelineId])

  async function handleSubmit() {
    if (!ticketId || !pipelineId) return
    try {
      const delivery = await createDelivery.mutateAsync({
        ticketId,
        title: ticketId,
        pipelineId,
        autonomyLevel,
        repository: repository || undefined,
      })
      onClose()
      navigate(`/deliveries/${delivery.id}`)
    } catch {
      toast.error('Failed to start delivery. Please try again.')
    }
  }

  const canSubmit = ticketId.trim() !== '' && pipelineId !== ''

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="p-0 border gap-0"
        style={{
          background: 'var(--axon-bg2)',
          borderColor: 'var(--axon-border2)',
          borderRadius: 16,
          width: 480,
          maxWidth: '94vw',
          boxShadow: '0 24px 64px rgba(0,0,0,0.6)',
        }}
      >
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle style={{ fontSize: 16, fontWeight: 700, color: 'var(--axon-t1)' }}>
            New Delivery
          </DialogTitle>
        </DialogHeader>

        <div className="px-6 pt-4 pb-0 flex flex-col gap-3.5">
          {/* Ticket ID */}
          <div>
            <label className="block mb-1" style={{ fontSize: 11, fontWeight: 600, color: 'var(--axon-t2)' }}>
              Ticket ID <span style={{ color: 'var(--axon-red)' }}>*</span>
            </label>
            <input
              ref={ticketRef}
              value={ticketId}
              onChange={e => setTicketId(e.target.value)}
              placeholder="e.g. PROJ-2341"
              className="w-full outline-none transition-colors"
              style={{
                background: 'var(--axon-bg3)',
                border: `1px solid var(--axon-border2)`,
                borderRadius: 8,
                padding: '8px 10px',
                fontSize: 12,
                color: 'var(--axon-t1)',
                fontFamily: 'inherit',
              }}
              onFocus={e => (e.target.style.borderColor = 'rgba(111,95,232,0.5)')}
              onBlur={e => (e.target.style.borderColor = 'var(--axon-border2)')}
            />
          </div>

          {/* Pipeline */}
          <div>
            <label className="block mb-1" style={{ fontSize: 11, fontWeight: 600, color: 'var(--axon-t2)' }}>
              Pipeline <span style={{ color: 'var(--axon-red)' }}>*</span>
            </label>
            <select
              value={pipelineId}
              onChange={e => setPipelineId(e.target.value)}
              className="w-full outline-none cursor-pointer appearance-none"
              style={{
                background: 'var(--axon-bg3)',
                border: `1px solid var(--axon-border2)`,
                borderRadius: 8,
                padding: '8px 10px',
                fontSize: 12,
                color: pipelineId ? 'var(--axon-t1)' : 'var(--axon-t3)',
                fontFamily: 'inherit',
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%2364748b'/%3E%3C/svg%3E")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 10px center',
              }}
            >
              <option value="" disabled>Select a pipeline…</option>
              {pipelines?.map(p => (
                <option key={p.id} value={p.id} style={{ background: 'var(--axon-bg3)', color: 'var(--axon-t1)' }}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Repository */}
          <div>
            <label className="block mb-1" style={{ fontSize: 11, fontWeight: 600, color: 'var(--axon-t2)' }}>
              Repository <span style={{ fontSize: 10, fontWeight: 400, color: 'var(--axon-t4)' }}>(optional)</span>
            </label>
            <input
              value={repository}
              onChange={e => setRepository(e.target.value)}
              placeholder="github.com/org/repo (auto-detected from ticket)"
              className="w-full outline-none transition-colors"
              style={{
                background: 'var(--axon-bg3)',
                border: `1px solid var(--axon-border2)`,
                borderRadius: 8,
                padding: '8px 10px',
                fontSize: 12,
                color: 'var(--axon-t1)',
                fontFamily: 'inherit',
              }}
              onFocus={e => (e.target.style.borderColor = 'rgba(111,95,232,0.5)')}
              onBlur={e => (e.target.style.borderColor = 'var(--axon-border2)')}
            />
          </div>

          {/* Autonomy Level */}
          <div>
            <label className="block mb-1.5" style={{ fontSize: 11, fontWeight: 600, color: 'var(--axon-t2)' }}>
              Autonomy Level
            </label>
            <div className="flex gap-1.5">
              {(['Guided', 'Supervised', 'Autonomous'] as AutonomyLevel[]).map(level => (
                <button
                  key={level}
                  onClick={() => setAutonomyLevel(level)}
                  className="transition-all"
                  style={{
                    padding: '5px 12px',
                    borderRadius: 20,
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: autonomyLevel === level
                      ? '1.5px solid var(--axon-nexus2)'
                      : '1.5px solid var(--axon-border2)',
                    color: autonomyLevel === level ? 'var(--axon-nexus2)' : 'var(--axon-t2)',
                    background: autonomyLevel === level ? 'var(--axon-nx-glow)' : 'var(--axon-bg3)',
                    fontFamily: 'inherit',
                  }}
                >
                  {level}
                </button>
              ))}
            </div>
            <p className="mt-1.5" style={{ fontSize: 10, color: 'var(--axon-t3)' }}>
              {AUTONOMY_HINTS[autonomyLevel]}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div
          className="flex justify-end gap-2 px-6 py-4 mt-5"
          style={{ borderTop: `1px solid var(--axon-border)` }}
        >
          <button
            onClick={onClose}
            style={{
              padding: '6px 13px',
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              border: `1px solid var(--axon-border2)`,
              color: 'var(--axon-t2)',
              background: 'transparent',
              fontFamily: 'inherit',
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit || createDelivery.isPending}
            style={{
              padding: '6px 13px',
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 600,
              cursor: canSubmit ? 'pointer' : 'not-allowed',
              border: 'none',
              color: '#fff',
              background: canSubmit ? 'var(--axon-nexus)' : 'rgba(111,95,232,0.35)',
              fontFamily: 'inherit',
              opacity: createDelivery.isPending ? 0.7 : 1,
            }}
          >
            {createDelivery.isPending ? 'Starting…' : 'Start Delivery →'}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
