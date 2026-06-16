import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from './components/ui/sonner'
import { AppShell } from './components/layout/AppShell'
import Dashboard from './pages/Dashboard'
import Deliveries from './pages/Deliveries'
import DeliveryLiveView from './pages/DeliveryLiveView'
import PipelineCreator from './pages/PipelineCreator'
import Pipelines from './pages/Pipelines'
import BuildingBlocks from './pages/BuildingBlocks'
import About from './pages/About'

const queryClient = new QueryClient()

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Toaster theme="dark" position="top-right" />
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/deliveries" element={<Deliveries />} />
            <Route path="/deliveries/:id" element={<DeliveryLiveView />} />
            <Route path="/pipelines" element={<Pipelines />} />
            <Route path="/pipelines/new" element={<PipelineCreator />} />
            <Route path="/pipelines/:id/edit" element={<PipelineCreator />} />
            <Route path="/blocks" element={<BuildingBlocks />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
