import { useEffect, useState } from 'react'
import { addEntry, getEntries } from '@shared/storage'
import Calculator from '@shared/Calculator'
import type { Entry } from '@shared/types'

export default function RecordPage() {
  const [message, setMessage] = useState('')
  const [refresh, setRefresh] = useState(0)
  const [entries, setEntries] = useState<Entry[]>([])

  useEffect(() => {
    getEntries().then(setEntries)
  }, [refresh])

  const total = entries.reduce((s, e) => s + e.amount, 0)
  const todayTotal = entries
    .filter((e) => new Date(e.createdAt).toDateString() === new Date().toDateString())
    .reduce((s, e) => s + e.amount, 0)

  const handleConfirm = async (amount: number) => {
    await addEntry(amount)
    setMessage(amount >= 0 ? `赚了 ¥${amount}` : `花了 ¥${Math.abs(amount)}`)
    setRefresh((r) => r + 1)
    setTimeout(() => setMessage(''), 1500)
  }

  const handleUndo = () => {
    setRefresh((r) => r + 1)
    setMessage('已撤销')
    setTimeout(() => setMessage(''), 1500)
  }

  return (
    <div className="max-w-sm mx-auto p-4 min-h-screen flex flex-col">
      <h1 className="text-2xl font-bold text-gray-800 text-center mt-4 mb-4">赚到了！</h1>

      <Calculator onConfirm={handleConfirm} onUndo={handleUndo} />

      {message && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 px-6 py-3 bg-emerald-600 text-white font-bold rounded-xl shadow-lg">
          {message}
        </div>
      )}

      <div className="mt-4 bg-white rounded-2xl p-4 shadow-sm space-y-3">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">统计</h2>
        <div className="flex justify-between">
          <span className="text-gray-600">今日</span>
          <span className={`font-bold ${todayTotal >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>¥{todayTotal}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">总计</span>
          <span className={`font-bold ${total >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>¥{total}</span>
        </div>
      </div>
    </div>
  )
}
