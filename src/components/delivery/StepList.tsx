import type { DeliveryStep } from '../../types'

interface StepListProps {
  steps: DeliveryStep[]
  deliveryId: string
  onApprove: () => void
  onReject: () => void
}

function stepDotStyle(status: DeliveryStep['status']): React.CSSProperties {
  switch (status) {
    case 'Completed':
      return { background: 'var(--axon-green-d)', border: '2px solid var(--axon-green)', color: 'var(--axon-green)' }
    case 'Running':
      return { background: 'var(--axon-nx-glow)', border: '2px solid var(--axon-nexus2)', color: 'var(--axon-nexus2)' }
    case 'AwaitingHuman':
      return { background: 'var(--axon-amber-d)', border: '2px solid var(--axon-amber)', color: 'var(--axon-amber)' }
    case 'Failed':
      return { background: 'var(--axon-red-d)', border: '2px solid var(--axon-red)', color: 'var(--axon-red)' }
    default:
      return { background: 'var(--axon-bg3)', border: '2px solid var(--axon-border2)', color: 'var(--axon-t4)' }
  }
}

function statusBadge(status: DeliveryStep['status']) {
  const styles: Record<string, React.CSSProperties> = {
    Completed: { background: 'var(--axon-green-d)', color: 'var(--axon-green)', border: '1px solid rgba(16,185,129,0.2)' },
    Running: { background: 'var(--axon-nx-glow)', color: 'var(--axon-nexus2)', border: '1px solid rgba(111,95,232,0.2)' },
    AwaitingHuman: { background: 'var(--axon-amber-d)', color: 'var(--axon-amber)', border: '1px solid rgba(245,158,11,0.2)' },
    Failed: { background: 'var(--axon-red-d)', color: 'var(--axon-red)', border: '1px solid rgba(239,68,68,0.2)' },
    Pending: { background: 'rgba(100,116,139,0.12)', color: 'var(--axon-t3)', border: '1px solid rgba(100,116,139,0.2)' },
  }
  const labels: Record<string, string> = {
    Completed: 'Done', Running: 'Running', AwaitingHuman: 'Gate', Failed: 'Failed', Pending: 'Pending', Skipped: 'Skipped',
  }
  const s = styles[status] ?? styles.Pending
  return (
    <span style={{
      ...s,
      display: 'inline-flex', alignItems: 'center', gap: 3,
      fontSize: 10, fontWeight: 600, padding: '2px 7px',
      borderRadius: 20, letterSpacing: '0.3px', marginLeft: 6,
      verticalAlign: 'middle',
    }}>
      {status === 'Running' && <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor', flexShrink: 0 }} />}
      {labels[status] ?? status}
    </span>
  )
}

export default function StepList({ steps, onApprove, onReject }: StepListProps) {
  return (
    <div>
      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--axon-t1)', marginBottom: 14 }}>
        Pipeline Execution
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {steps.map((step, i) => {
          const isLast = i === steps.length - 1
          return (
            <div key={step.id} style={{ display: 'flex', gap: 12, position: 'relative' }}>
              {/* Connector line */}
              {!isLast && (
                <div style={{
                  position: 'absolute', left: 17, top: 38,
                  width: 2, background: 'var(--axon-border)', bottom: -2, zIndex: 0,
                }} />
              )}

              {/* Step dot */}
              <div style={{
                width: 36, height: 36, borderRadius: 9,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: step.status === 'Pending' ? 11 : 14,
                flexShrink: 0, position: 'relative', zIndex: 1,
                fontWeight: 600,
                ...(step.status === 'Running' ? {
                  ...stepDotStyle(step.status),
                  animation: 'axon-step-glow 2s infinite',
                } : stepDotStyle(step.status)),
              }}>
                {step.status === 'Completed' && '✓'}
                {step.status === 'Running' && '⚡'}
                {step.status === 'AwaitingHuman' && '🚦'}
                {step.status === 'Failed' && '✕'}
                {(step.status === 'Pending' || step.status === 'Skipped') && (i + 1)}
              </div>

              {/* Step content */}
              <div style={{ flex: 1, paddingBottom: 18 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--axon-t1)', marginBottom: 2 }}>
                  {step.name}
                  {statusBadge(step.status)}
                </div>

                {step.status === 'Pending' && (
                  <div style={{ fontSize: 11, color: 'var(--axon-t4)', lineHeight: 1.6 }}>
                    Waiting — runs after previous step
                  </div>
                )}

                {(step.status === 'Completed' || step.status === 'Running') && step.agentOutput?.summary && (
                  <>
                    <div style={{ fontSize: 11, color: 'var(--axon-t3)', lineHeight: 1.6 }}>
                      {step.nodeName ?? step.name}
                    </div>
                    <div style={{
                      fontFamily: 'var(--font-mono)', fontSize: 10.5,
                      color: 'var(--axon-teal)', background: 'var(--axon-bg3)',
                      border: '1px solid var(--axon-border)', borderRadius: 8,
                      padding: '7px 9px', marginTop: 6, lineHeight: 1.7,
                    }}>
                      {step.agentOutput.summary}
                    </div>
                  </>
                )}

                {step.status === 'Running' && !step.agentOutput?.summary && (
                  <div style={{ fontSize: 11, color: 'var(--axon-t3)', lineHeight: 1.6 }}>
                    {step.nodeName ?? step.name} — running…
                  </div>
                )}

                {(step.status === 'Completed' || step.status === 'Running') && (step.duration || step.tokenCount) && (
                  <div style={{ fontSize: 10, color: 'var(--axon-t4)', marginTop: 3 }}>
                    {step.status === 'Running' ? `Running` : step.duration}
                    {step.tokenCount ? ` · ${step.tokenCount.toLocaleString()} tokens` : ''}
                    {step.agentOutput?.confidence != null
                      ? ` · ${Math.round(step.agentOutput.confidence * 100)}% confidence`
                      : ''}
                  </div>
                )}

                {step.status === 'AwaitingHuman' && (
                  <div style={{
                    background: 'var(--axon-bg2)', border: '1.5px solid var(--axon-amber)',
                    borderRadius: 12, padding: 14, marginTop: 6,
                    boxShadow: '0 0 18px rgba(245,158,11,0.07)',
                  }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--axon-amber)', marginBottom: 5, display: 'flex', alignItems: 'center', gap: 5 }}>
                      🚦 Approval required
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--axon-t2)', lineHeight: 1.6, marginBottom: 10 }}>
                      {step.agentOutput?.humanGateReason ?? 'Human review required before proceeding.'}
                    </div>
                    <div style={{ display: 'flex', gap: 7 }}>
                      <button
                        onClick={() => { console.log('Gate approved'); onApprove() }}
                        style={{
                          background: 'var(--axon-green-d)', color: 'var(--axon-green)',
                          border: '1px solid rgba(16,185,129,0.25)',
                          padding: '6px 12px', borderRadius: 8,
                          fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                        }}
                      >
                        ✓ Approve
                      </button>
                      <button
                        onClick={() => { console.log('Gate rejected'); onReject() }}
                        style={{
                          background: 'var(--axon-amber-d)', color: 'var(--axon-amber)',
                          border: '1px solid rgba(245,158,11,0.25)',
                          padding: '6px 12px', borderRadius: 8,
                          fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                        }}
                      >
                        ↺ Redirect
                      </button>
                    </div>
                  </div>
                )}

                {step.status === 'Failed' && (
                  <div style={{
                    background: 'var(--axon-bg2)', border: '1.5px solid var(--axon-red)',
                    borderRadius: 12, padding: 14, marginTop: 6,
                  }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--axon-red)', marginBottom: 5 }}>
                      ✕ Step failed
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--axon-t2)', lineHeight: 1.6, marginBottom: 10 }}>
                      {step.errorMessage ?? 'An error occurred during this step.'}
                    </div>
                    <div>
                      <button style={{
                        background: 'transparent', color: 'var(--axon-t2)',
                        border: '1px solid var(--axon-border2)',
                        padding: '5px 10px', borderRadius: 8,
                        fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                      }}>
                        View logs
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
