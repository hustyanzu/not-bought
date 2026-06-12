import { useState } from 'react'
import { addEntry } from '@shared/storage'
import Calculator from '@shared/Calculator'

interface RecordPageProps {
  onRefresh: () => void
}

export default function RecordPage({ onRefresh }: RecordPageProps) {
  const [message, setMessage] = useState('')

  const handleConfirm = async (amount: number) => {
    await addEntry(amount)
    setMessage(amount >= 0 ? `赚了 ¥${amount}` : `花了 ¥${Math.abs(amount)}`)
    onRefresh()
    setTimeout(() => setMessage(''), 1500)
  }

  const handleUndo = () => {
    setMessage('已撤销')
    onRefresh()
    setTimeout(() => setMessage(''), 1500)
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-gray-800 text-center">今天又赚了多少钱？</h1>

      <Calculator onConfirm={handleConfirm} onUndo={handleUndo} />

      {message && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 px-6 py-3 bg-emerald-600 text-white font-bold rounded-xl shadow-lg">
          {message}
        </div>
      )}
    </div>
  )
}
