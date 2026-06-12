import type { Entry } from './types'

export async function getEntries(): Promise<Entry[]> {
  const res = await fetch('/api/entries')
  return res.json()
}

export async function addEntry(amount: number): Promise<Entry> {
  const res = await fetch('/api/entries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount }),
  })
  return res.json()
}

export async function deleteLastEntry(): Promise<number | null> {
  const res = await fetch('/api/entries/last', { method: 'DELETE' })
  return res.json()
}

export async function clearEntries(): Promise<void> {
  await fetch('/api/entries', { method: 'DELETE' })
}
