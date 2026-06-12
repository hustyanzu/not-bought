import { useState, useRef } from 'react'
import { deleteLastEntry } from '@shared/storage'

interface CalculatorProps {
  onConfirm: (amount: number) => void
  onUndo: () => void
}

type Op = '+' | '-'

function Btn({ label, onClick, className = '', disabled }: { label: string; onClick: () => void; className?: string; disabled?: boolean }) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      className={`h-14 text-xl font-bold rounded-xl active:scale-95 transition-all cursor-pointer ${disabled ? 'opacity-30 cursor-not-allowed' : ''} ${className}`}
    >
      {label}
    </button>
  )
}

function round(n: number): number {
  return Math.round(n * 100) / 100
}

export default function Calculator({ onConfirm, onUndo }: CalculatorProps) {
  const [left, setLeft] = useState('')
  const [op, setOp] = useState<Op | null>(null)
  const [right, setRight] = useState('')
  const [result, setResult] = useState<number | null>(null)
  const [confirmed, setConfirmed] = useState(false)
  const [undoUsed, setUndoUsed] = useState(false)
  const delTimerRef = useRef<NodeJS.Timeout | null>(null)

  const calc = (a: number, b: number, o: Op): number => {
    switch (o) {
      case '+': return round(a + b)
      case '-': return round(a - b)
    }
  }

  const displayExpr = (): string => {
    if (result !== null) {
      const expr = op ? `${left}${op}${right || '0'}` : left || '0'
      return `${expr}=${result}`
    }
    if (op) {
      return right ? `${left || '0'}${op}${right}` : `${left || '0'}${op}`
    }
    return left || '0'
  }

  const isNegative = result !== null ? result < 0 : false

  const wake = () => {
    if (confirmed) setConfirmed(false)
    if (undoUsed) setUndoUsed(false)
  }

  const appendChar = (target: string, ch: string): string => {
    if (ch === '.' && target.includes('.')) return target
    if (target.length >= 10) return target
    if (target === '' && ch === '.') return '0.'
    return target + ch
  }

  const digit = (d: string) => {
    wake()
    if (result !== null) {
      setLeft(d)
      setOp(null)
      setRight('')
      setResult(null)
      return
    }
    if (op) {
      setRight(prev => appendChar(prev, d))
    } else {
      setLeft(prev => appendChar(prev, d))
    }
  }

  const dot = () => {
    wake()
    if (result !== null) {
      setLeft('0.')
      setOp(null)
      setRight('')
      setResult(null)
      return
    }
    if (op) {
      setRight(prev => appendChar(prev, '.'))
    } else {
      setLeft(prev => appendChar(prev, '.'))
    }
  }

  const operator = (nextOp: Op) => {
    wake()
    if (result !== null) {
      setLeft('0')
      setOp(nextOp)
      setRight('')
      setResult(null)
      return
    }
    if (op && right) {
      const a = parseFloat(left || '0')
      const b = parseFloat(right)
      const total = calc(a, b, op)
      setLeft(String(total))
      setOp(nextOp)
      setRight('')
    } else if (op && !right) {
      setOp(nextOp)
    } else {
      setLeft(prev => prev || '0')
      setOp(nextOp)
    }
  }

  const del = () => {
    wake()
    if (result !== null) {
      setLeft('')
      setOp(null)
      setRight('')
      setResult(null)
      return
    }
    if (right) {
      setRight(prev => prev.slice(0, -1))
    } else if (op) {
      setOp(null)
    } else if (left) {
      setLeft(prev => prev.slice(0, -1))
    }
  }

  const ac = () => {
    setLeft('')
    setOp(null)
    setRight('')
    setResult(null)
    setConfirmed(false)
    setUndoUsed(false)
  }

  const handleDelStart = () => {
    delTimerRef.current = setTimeout(() => {
      ac()
      delTimerRef.current = null
    }, 500)
  }

  const handleDelEnd = () => {
    if (delTimerRef.current) {
      clearTimeout(delTimerRef.current)
      delTimerRef.current = null
      del()
    }
  }

  const handleDelCancel = () => {
    if (delTimerRef.current) {
      clearTimeout(delTimerRef.current)
      delTimerRef.current = null
    }
  }

  const equals = () => {
    if (op) {
      const a = parseFloat(left || '0')
      const b = parseFloat(right || '0')
      const total = calc(a, b, op)
      setResult(total)
      setConfirmed(true)
      onConfirm(total)
    } else if (left) {
      const n = parseFloat(left)
      setResult(n)
      setConfirmed(true)
      onConfirm(n)
    }
  }

  const undo = async () => {
    if (!confirmed) return
    await deleteLastEntry()
    setUndoUsed(true)
    setResult(null)
    onUndo()
  }

  const numCls = 'bg-white border-2 border-gray-200 text-gray-800 shadow-sm hover:bg-gray-100'
  const opCls = 'bg-orange-50 border-2 border-orange-200 text-orange-600 hover:bg-orange-100'

  return (
    <div>
      <div className={`text-right text-4xl font-extrabold min-h-[4rem] flex items-center justify-end break-all ${isNegative ? 'text-red-500' : 'text-emerald-600'}`}>
        {displayExpr()}
      </div>

      <div className="grid grid-cols-4 gap-2 mt-4">
        {['7', '8', '9'].map(d => (
          <Btn key={d} label={d} onClick={() => digit(d)} className={numCls} />
        ))}
        <button
          onMouseDown={handleDelStart}
          onMouseUp={handleDelEnd}
          onMouseLeave={handleDelCancel}
          onTouchStart={handleDelStart}
          onTouchEnd={handleDelEnd}
          onTouchCancel={handleDelCancel}
          style={{ backgroundColor: '#ef4444', borderColor: '#dc2626', color: 'white' }}
          className="h-14 text-xl font-bold rounded-xl active:scale-95 transition-all cursor-pointer select-none border-2"
        >
          DEL
        </button>

        {['4', '5', '6'].map(d => (
          <Btn key={d} label={d} onClick={() => digit(d)} className={numCls} />
        ))}
        <Btn label="+" onClick={() => operator('+')} className={opCls} />

        {['1', '2', '3'].map(d => (
          <Btn key={d} label={d} onClick={() => digit(d)} className={numCls} />
        ))}
        <Btn label="−" onClick={() => operator('-')} className={opCls} />

        <Btn label="0" onClick={() => digit('0')} className={numCls} />
        <Btn label="." onClick={dot} className={numCls} />
        <Btn
          label="UNDO"
          onClick={undo}
          disabled={!confirmed || undoUsed}
          className="bg-gray-100 border-2 border-gray-200 text-gray-600 hover:bg-gray-200"
        />
        <Btn
          label="="
          onClick={equals}
          disabled={confirmed}
          className="bg-emerald-600 text-white shadow-lg hover:bg-emerald-700"
        />
      </div>
    </div>
  )
}
