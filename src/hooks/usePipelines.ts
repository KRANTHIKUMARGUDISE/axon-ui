import { useQuery } from '@tanstack/react-query'
import { mockPipelines, delay } from '../services/mockData'

export function usePipelines() {
  return useQuery({
    queryKey: ['pipelines'],
    queryFn: async () => {
      await delay()
      return mockPipelines
    },
  })
}
