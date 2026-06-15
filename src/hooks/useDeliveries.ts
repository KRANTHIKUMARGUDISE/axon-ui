import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { approveGate, rejectGate } from '../services/api'
import type { GetDeliveriesParams } from '../services/api'
import type { CreateDeliveryRequest } from '../types'
import { mockPagedDeliveries, mockCreateDelivery, mockDeliveries, delay } from '../services/mockData'

export function useDeliveries(params?: GetDeliveriesParams) {
  return useQuery({
    queryKey: ['deliveries', params],
    queryFn: async () => {
      await delay()
      return mockPagedDeliveries
    },
  })
}

export function useDelivery(id: string) {
  return useQuery({
    queryKey: ['delivery', id],
    queryFn: async () => {
      await delay(300)
      const d = mockDeliveries[id]
      if (!d) throw new Error('Delivery not found')
      return d
    },
  })
}

export function useCreateDelivery() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: CreateDeliveryRequest) => {
      await delay(600)
      return mockCreateDelivery(data)
    },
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
