import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getDeliveries,
  getDelivery,
  createDelivery,
  approveGate,
  rejectGate,
} from '../services/api'
import type { GetDeliveriesParams } from '../services/api'
import type { CreateDeliveryRequest } from '../types'

export function useDeliveries(params?: GetDeliveriesParams) {
  return useQuery({
    queryKey: ['deliveries', params],
    queryFn: () => getDeliveries(params),
  })
}

export function useDelivery(id: string) {
  return useQuery({
    queryKey: ['delivery', id],
    queryFn: () => getDelivery(id),
    refetchInterval: (query) => {
      const status = query.state.data?.status
      return status === 'Running' || status === 'Paused' ? 5000 : false
    },
  })
}

export function useCreateDelivery() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateDeliveryRequest) => createDelivery(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['deliveries'] })
    },
  })
}

export function useApproveGate(deliveryId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => approveGate(deliveryId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['delivery', deliveryId] })
    },
  })
}

export function useRejectGate(deliveryId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => rejectGate(deliveryId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['delivery', deliveryId] })
    },
  })
}
