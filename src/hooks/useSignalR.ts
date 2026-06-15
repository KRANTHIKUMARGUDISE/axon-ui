import { useEffect } from 'react'
import { HubConnectionBuilder } from '@microsoft/signalr'

export interface StepStartedEvent {
  deliveryId: string
  stepId: string
  stepName: string
  startedAt: string
}

export interface StepCompletedEvent {
  deliveryId: string
  stepId: string
  stepName: string
  output?: string
  completedAt: string
}

export interface StepFailedEvent {
  deliveryId: string
  stepId: string
  stepName: string
  error: string
  failedAt: string
}

export interface GateReachedEvent {
  deliveryId: string
  stepId: string
  stepName: string
  message: string
}

export interface DeliveryCompletedEvent {
  deliveryId: string
  completedAt: string
  duration: string
}

export interface DeliveryFailedEvent {
  deliveryId: string
  error: string
  failedAt: string
}

interface SignalRCallbacks {
  onStepStarted?: (event: StepStartedEvent) => void
  onStepCompleted?: (event: StepCompletedEvent) => void
  onStepFailed?: (event: StepFailedEvent) => void
  onGateReached?: (event: GateReachedEvent) => void
  onDeliveryCompleted?: (event: DeliveryCompletedEvent) => void
  onDeliveryFailed?: (event: DeliveryFailedEvent) => void
}

export function useSignalR(deliveryId: string | null, callbacks: SignalRCallbacks) {
  useEffect(() => {
    if (!deliveryId) return

    const connection = new HubConnectionBuilder()
      .withUrl(`${import.meta.env.VITE_API_URL}/hubs/delivery`)
      .withAutomaticReconnect()
      .build()

    if (callbacks.onStepStarted) connection.on('StepStarted', callbacks.onStepStarted)
    if (callbacks.onStepCompleted) connection.on('StepCompleted', callbacks.onStepCompleted)
    if (callbacks.onStepFailed) connection.on('StepFailed', callbacks.onStepFailed)
    if (callbacks.onGateReached) connection.on('GateReached', callbacks.onGateReached)
    if (callbacks.onDeliveryCompleted) connection.on('DeliveryCompleted', callbacks.onDeliveryCompleted)
    if (callbacks.onDeliveryFailed) connection.on('DeliveryFailed', callbacks.onDeliveryFailed)

    connection.start().then(() => {
      connection.invoke('JoinDelivery', deliveryId)
    }).catch((e) => {
      console.warn('[SignalR] connection failed (backend unavailable):', e)
    })

    return () => {
      connection.invoke('LeaveDelivery', deliveryId).catch(() => {}).finally(() => {
        connection.stop()
      })
    }
  }, [deliveryId])
}
