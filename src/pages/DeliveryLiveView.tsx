import { useParams } from 'react-router-dom'

export default function DeliveryLiveView() {
  const { id } = useParams<{ id: string }>()
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Delivery Live View</h1>
      <p className="text-muted-foreground mt-2">Delivery {id} — coming in next session.</p>
    </div>
  )
}
