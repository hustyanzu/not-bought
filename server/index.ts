import express from 'express'
import Database from 'better-sqlite3'
import path from 'path'
import crypto from 'crypto'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const app = express()
app.use(express.json())

const db = new Database(path.join(__dirname, 'data.db'))
db.pragma('journal_mode = WAL')
db.exec(`
  CREATE TABLE IF NOT EXISTS entries (
    id TEXT PRIMARY KEY,
    amount REAL NOT NULL,
    created_at TEXT NOT NULL
  )
`)

app.get('/api/entries', (_req, res) => {
  const rows = db.prepare('SELECT id, amount, created_at as createdAt FROM entries ORDER BY created_at').all()
  res.json(rows)
})

app.post('/api/entries', (req, res) => {
  const { amount } = req.body
  const id = crypto.randomUUID()
  const createdAt = new Date().toISOString()
  db.prepare('INSERT INTO entries (id, amount, created_at) VALUES (?, ?, ?)').run(id, amount, createdAt)
  res.json({ id, amount, createdAt })
})

app.delete('/api/entries/last', (_req, res) => {
  const row = db.prepare('SELECT id, amount FROM entries ORDER BY created_at DESC LIMIT 1').get() as {
    id: string
    amount: number
  } | undefined
  if (!row) return res.json(null)
  db.prepare('DELETE FROM entries WHERE id = ?').run(row.id)
  res.json(row.amount)
})

app.delete('/api/entries', (_req, res) => {
  db.prepare('DELETE FROM entries').run()
  res.json({ ok: true })
})

const distDir = path.join(__dirname, '..', 'dist')
app.use('/pc', express.static(path.join(distDir, 'pc')))
app.use('/pwa', express.static(path.join(distDir, 'pwa')))
app.get('/', (_req, res) => res.redirect('/pc/'))

const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log(`Server on :${PORT}`))
