import { useEffect, useState } from 'react'
import { clearEntries, getEntries } from '@shared/storage'
import type { Entry } from '@shared/types'

interface StatsPageProps {
  refresh: number
}

function formatDate(iso: string) {
  const d = new Date(iso)
  return `${d.getMonth() + 1}/${d.getDate()}`
}

function isToday(iso: string) {
  const d = new Date(iso)
  const now = new Date()
  return d.toDateString() === now.toDateString()
}

function isThisWeek(iso: string) {
  const d = new Date(iso)
  const now = new Date()
  const weekStart = new Date(now)
  weekStart.setDate(now.getDate() - now.getDay())
  weekStart.setHours(0, 0, 0, 0)
  return d >= weekStart
}

function isThisMonth(iso: string) {
  const d = new Date(iso)
  const now = new Date()
  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
}

function groupByDate(entries: Entry[]) {
  const map = new Map<string, number>()
  for (const e of entries) {
    const key = formatDate(e.createdAt)
    map.set(key, (map.get(key) || 0) + e.amount)
  }
  return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]))
}

export default function StatsPage({ refresh }: StatsPageProps) {
  const [entries, setEntries] = useState<Entry[]>([])
  const [showConfirm, setShowConfirm] = useState(false)

  useEffect(() => {
    getEntries().then(setEntries)
  }, [refresh])

  const total = entries.reduce((s, e) => s + e.amount, 0)
  const todayTotal = entries.filter((e) => isToday(e.createdAt)).reduce((s, e) => s + e.amount, 0)
  const weekTotal = entries.filter((e) => isThisWeek(e.createdAt)).reduce((s, e) => s + e.amount, 0)
  const monthTotal = entries.filter((e) => isThisMonth(e.createdAt)).reduce((s, e) => s + e.amount, 0)
  const dailyData = groupByDate(entries)

  const handleClear = () => {
    clearEntries()
    setEntries([])
    setShowConfirm(false)
  }

  const maxAmount = Math.max(...dailyData.map(([, v]) => v), 1)

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-gray-800">统计</h1>

      <div className="grid grid-cols-2 gap-4">
        <StatCard label="总计" value={total} />
        <StatCard label="本月" value={monthTotal} />
        <StatCard label="本周" value={weekTotal} />
        <StatCard label="今日" value={todayTotal} />
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4 text-gray-700">每日趋势</h2>
        <div className="flex items-end gap-2 h-40">
          {dailyData.map(([date, amt]) => (
            <div key={date} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-xs text-gray-500">{amt}</span>
              <div
                className="w-full bg-emerald-400 rounded-t transition-all"
                style={{ height: `${(amt / maxAmount) * 100}%`, minHeight: '4px' }}
              />
              <span className="text-xs text-gray-500">{date}</span>
            </div>
          ))}
        </div>
        {dailyData.length === 0 && (
          <p className="text-gray-400 text-center py-8">还没有数据</p>
        )}
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4 text-gray-700">最近记录</h2>
        <div className="space-y-2">
          {entries
            .slice()
            .reverse()
            .slice(0, 20)
            .map((e) => (
              <div key={e.id} className="flex justify-between bg-white rounded-lg px-4 py-2 shadow-sm">
                <span className="text-gray-500 text-sm">
                  {new Date(e.createdAt).toLocaleString('zh-CN')}
                </span>
                <span className={`font-semibold ${e.amount >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>¥{e.amount}</span>
              </div>
            ))}
          {entries.length === 0 && (
            <p className="text-gray-400 text-center py-4">还没有记录</p>
          )}
        </div>
      </div>

      {entries.length > 0 && (
        <div className="text-center">
          {!showConfirm ? (
            <button
              onClick={() => setShowConfirm(true)}
              className="text-sm text-red-400 hover:text-red-600 transition-colors cursor-pointer"
            >
              清除所有数据
            </button>
          ) : (
            <div className="space-x-4">
              <button
                onClick={handleClear}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors cursor-pointer"
              >
                确认清除
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 text-gray-500 hover:text-gray-700 transition-colors cursor-pointer"
              >
                取消
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm text-center">
      <div className="text-sm text-gray-500 mb-1">{label}</div>
      <div className={`text-2xl font-bold ${value >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>¥{value}</div>
    </div>
  )
}
