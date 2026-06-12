import { useState } from 'react'
import RecordPage from './pages/RecordPage'
import StatsPage from './pages/StatsPage'

export default function App() {
  const [refresh, setRefresh] = useState(0)

  return (
    <div className="max-w-5xl mx-auto p-6 flex gap-8 items-start">
      <div className="w-96 shrink-0">
        <RecordPage onRefresh={() => setRefresh((r) => r + 1)} />
      </div>
      <div className="flex-1 min-w-0">
        <StatsPage refresh={refresh} />
      </div>
    </div>
  )
}
