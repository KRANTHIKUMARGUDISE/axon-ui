import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { useDelivery, useApproveGate, useRejectGate } from '../hooks/useDeliveries'
import { useSignalR } from '../hooks/useSignalR'
import type { DeliveryStep } from '../types'
import type {
  StepStartedEvent, StepCompletedEvent, StepFailedEvent,
  GateReachedEvent, DeliveryCompletedEvent, DeliveryFailedEvent,
} from '../hooks/useSignalR'
import RraBanner from '../components/delivery/RraBanner'
import StepList from '../components/delivery/StepList'

interface SignalREvent {
  type: 'StepStarted' | 'StepCompleted' | 'StepFailed' | 'GateReached' | 'DeliveryCompleted' | 'DeliveryFailed'
  body: string
  timestamp: string
}

const signalTypeColor: Record<SignalREvent['type'], string> = {
  StepStarted: 'var(--axon-nexus2)',
  StepCompleted: 'var(--axon-green)',
  StepFailed: 'var(--axon-red)',
  GateReached: 'var(--axon-amber)',
  DeliveryCompleted: 'var(--axon-green)',
  DeliveryFailed: 'var(--axon-red)',
}

function timeAgo(iso: string) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  return `${Math.floor(diff / 3600)}h ago`
}

function statusBadgeStyle(status: string): React.CSSProperties {
  switch (status) {
    case 'Running': return { background: 'var(--axon-nx-glow)', color: 'var(--axon-nexus2)', border: '1px solid rgba(111,95,232,0.2)' }
    case 'Paused': return { background: 'var(--axon-amber-d)', color: 'var(--axon-amber)', border: '1px solid rgba(245,158,11,0.2)' }
    case 'Completed': return { background: 'var(--axon-green-d)', color: 'var(--axon-green)', border: '1px solid rgba(16,185,129,0.2)' }
    case 'Failed': return { background: 'var(--axon-red-d)', color: 'var(--axon-red)', border: '1px solid rgba(239,68,68,0.2)' }
    case 'Pending': return { background: 'rgba(100,116,139,0.12)', color: 'var(--axon-t3)', border: '1px solid rgba(100,116,139,0.2)' }
    default: return { background: 'var(--axon-bg3)', color: 'var(--axon-t2)', border: '1px solid var(--axon-border2)' }
  }
}

function autonomyColor(level: string) {
  if (level === 'Autonomous') return 'var(--axon-green)'
  if (level === 'Supervised') return 'var(--axon-nexus2)'
  return 'var(--axon-amber)'
}

export default function DeliveryLiveView() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: delivery, isLoading } = useDelivery(id ?? '')
  const approveGate = useApproveGate(id ?? '')
  const rejectGate = useRejectGate(id ?? '')

  const [localSteps, setLocalSteps] = useState<DeliveryStep[]>([])
  const [signals, setSignals] = useState<SignalREvent[]>([])

  // Sync localSteps from initial fetch
  useEffect(() => {
    if (delivery) setLocalSteps(delivery.steps)
  }, [delivery])

  const addSignal = (type: SignalREvent['type'], body: string) => {
    setSignals((prev) => [{ type, body, timestamp: new Date().toISOString() }, ...prev].slice(0, 10))
  }

  useSignalR(id ?? null, {
    onStepStarted: (evt: StepStartedEvent) => {
      setLocalSteps((prev) =>
        prev.map((s) => s.id === evt.stepId
          ? { ...s, status: 'Running', startedAt: evt.startedAt }
          : s)
      )
      addSignal('StepStarted', `${evt.stepName} started`)
    },
    onStepCompleted: (evt: StepCompletedEvent) => {
      setLocalSteps((prev) =>
        prev.map((s) => s.id === evt.stepId
          ? { ...s, status: 'Completed', completedAt: evt.completedAt,
              agentOutput: { ...s.agentOutput, summary: evt.output } }
          : s)
      )
      addSignal('StepCompleted', `${evt.stepName} completed`)
    },
    onStepFailed: (evt: StepFailedEvent) => {
      setLocalSteps((prev) =>
        prev.map((s) => s.id === evt.stepId
          ? { ...s, status: 'Failed', errorMessage: evt.error }
          : s)
      )
      addSignal('StepFailed', `${evt.stepName} failed — ${evt.error}`)
    },
    onGateReached: (evt: GateReachedEvent) => {
      setLocalSteps((prev) =>
        prev.map((s) => s.id === evt.stepId
          ? { ...s, status: 'AwaitingHuman',
              agentOutput: { ...s.agentOutput, humanGateReason: evt.message } }
          : s)
      )
      addSignal('GateReached', `Gate reached — ${evt.stepName}`)
    },
    onDeliveryCompleted: (evt: DeliveryCompletedEvent) => {
      addSignal('DeliveryCompleted', `Delivery completed in ${evt.duration}`)
      queryClient.invalidateQueries({ queryKey: ['delivery', id] })
    },
    onDeliveryFailed: (evt: DeliveryFailedEvent) => {
      addSignal('DeliveryFailed', `Delivery failed — ${evt.error}`)
      queryClient.invalidateQueries({ queryKey: ['delivery', id] })
    },
  })

  if (isLoading || !delivery) {
    return (
      <div style={{ padding: 22 }}>
        {/* Skeleton */}
        <div style={{
          height: 50, background: 'var(--axon-bg2)', borderBottom: '1px solid var(--axon-border)',
          margin: '-22px -22px 22px', display: 'flex', alignItems: 'center', padding: '0 22px', gap: 14,
        }}>
          <div style={{ width: 90, height: 28, background: 'var(--axon-bg3)', borderRadius: 8 }} />
          <div style={{ width: 240, height: 18, background: 'var(--axon-bg3)', borderRadius: 6 }} />
        </div>
        <div style={{ height: 90, background: 'var(--axon-bg2)', border: '1px solid var(--axon-border)', borderRadius: 12, marginBottom: 16 }} />
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
          <div>
            {[1,2,3].map((n) => (
              <div key={n} style={{ height: 80, background: 'var(--axon-bg2)', border: '1px solid var(--axon-border)', borderRadius: 8, marginBottom: 12 }} />
            ))}
          </div>
          <div style={{ height: 300, background: 'var(--axon-bg2)', border: '1px solid var(--axon-border)', borderRadius: 8 }} />
        </div>
      </div>
    )
  }

  const completedCount = localSteps.filter((s) => s.status === 'Completed').length
  const pipelineName = delivery.pipelineSnapshot?.name ?? delivery.pipelineName
  const createdBy = delivery.createdBy ?? delivery.ownerName
  const branch = delivery.branch ?? `feat/${delivery.ticketId.toLowerCase()}`
  const workspace = delivery.workspacePath
    ? delivery.workspacePath.split('/').pop()
    : undefined

  return (
    <div style={{ padding: 22 }}>
      {/* Topbar */}
      <div style={{
        height: 50, background: 'var(--axon-bg2)', borderBottom: '1px solid var(--axon-border)',
        margin: '-22px -22px 22px', display: 'flex', alignItems: 'center', padding: '0 22px', gap: 14, flexShrink: 0,
      }}>
        <button
          onClick={() => navigate('/deliveries')}
          style={{
            background: 'transparent', color: 'var(--axon-t2)',
            border: '1px solid var(--axon-border2)',
            padding: '5px 10px', borderRadius: 8, fontSize: 12, fontWeight: 600,
            cursor: 'pointer', fontFamily: 'inherit',
          }}
        >
          ← Deliveries
        </button>
        <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--axon-t1)', flex: 1 }}>
          {delivery.ticketId} — {delivery.title}
        </div>
        <span style={{
          ...statusBadgeStyle(delivery.status),
          display: 'inline-flex', alignItems: 'center', gap: 3,
          fontSize: 10, fontWeight: 600, padding: '2px 7px', borderRadius: 20, letterSpacing: '0.3px',
        }}>
          {delivery.status === 'Running' && <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor', flexShrink: 0 }} />}
          {delivery.status}
        </span>
        {delivery.status === 'Running' && (
          <button style={{
            background: 'transparent', color: 'var(--axon-t2)',
            border: '1px solid var(--axon-border2)',
            padding: '5px 10px', borderRadius: 8, fontSize: 12, fontWeight: 600,
            cursor: 'pointer', fontFamily: 'inherit',
          }}>
            Pause
          </button>
        )}
      </div>

      {/* RRA Banner — only when pipeline includes an RRA step */}
      {localSteps.some((s) => s.name.includes('RRA') || s.nodeName?.includes('RRA')) && (
        <RraBanner steps={localSteps} autonomyLevel={delivery.autonomyLevel} />
      )}

      {/* Main grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
        {/* Left: Step list */}
        <div>
          <StepList
            steps={localSteps}
            deliveryId={delivery.id}
            onApprove={() => approveGate.mutate()}
            onReject={() => rejectGate.mutate()}
          />
        </div>

        {/* Right: Signals + Job details */}
        <div>
          {/* Live Signals */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--axon-t1)', marginBottom: 10 }}>
              Live Signals
            </div>
            {signals.length === 0 ? (
              <div style={{
                background: 'var(--axon-bg3)', border: '1px solid var(--axon-border)',
                borderRadius: 8, padding: '9px 11px', marginBottom: 6,
              }}>
                <div style={{ fontSize: 11, color: 'var(--axon-t4)' }}>
                  Waiting for live events…
                </div>
              </div>
            ) : (
              signals.map((sig, i) => (
                <div key={i} style={{
                  background: 'var(--axon-bg3)', border: '1px solid var(--axon-border)',
                  borderRadius: 8, padding: '9px 11px', marginBottom: 6,
                }}>
                  <div style={{
                    fontSize: 9, fontWeight: 700, textTransform: 'uppercase',
                    letterSpacing: '0.4px', marginBottom: 3,
                    color: signalTypeColor[sig.type],
                  }}>
                    {sig.type}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--axon-t2)', lineHeight: 1.5 }}>{sig.body}</div>
                  <div style={{ fontSize: 9, color: 'var(--axon-t4)', marginTop: 3, fontFamily: 'var(--font-mono)' }}>
                    {timeAgo(sig.timestamp)}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Divider */}
          <div style={{ height: 1, background: 'var(--axon-border)', margin: '14px 0' }} />

          {/* Job Details */}
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--axon-t1)', marginBottom: 8 }}>
            Job Details
          </div>
          <div style={{
            background: 'var(--axon-bg2)', border: '1px solid var(--axon-border)',
            borderRadius: 12, padding: '12px 14px', fontSize: 11,
          }}>
            {[
              { k: 'Pipeline', v: pipelineName },
              { k: 'Autonomy', v: delivery.autonomyLevel, color: autonomyColor(delivery.autonomyLevel) },
              { k: 'Triggered by', v: createdBy },
              { k: 'Branch', v: branch, mono: true },
              ...(workspace ? [{ k: 'Workspace', v: workspace, mono: true }] : []),
              { k: 'Step', v: `${completedCount} of ${localSteps.length}` },
            ].map(({ k, v, color, mono }, i, arr) => (
              <div key={k} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '5px 0', fontSize: 11,
                borderBottom: i < arr.length - 1 ? '1px solid var(--axon-border)' : 'none',
              }}>
                <span style={{ color: 'var(--axon-t3)' }}>{k}</span>
                <span style={{
                  color: color ?? 'var(--axon-t1)', fontWeight: 500,
                  fontFamily: mono ? 'var(--font-mono)' : 'inherit',
                  fontSize: mono ? 10 : 11,
                }}>
                  {v}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes axon-step-glow {
          0%, 100% { box-shadow: 0 0 0 0 var(--axon-nx-glow); }
          50% { box-shadow: 0 0 0 5px transparent; }
        }
      `}</style>
    </div>
  )
}
