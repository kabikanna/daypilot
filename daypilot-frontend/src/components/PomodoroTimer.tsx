import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Timer, X, RotateCcw, Play, Pause, SkipForward } from 'lucide-react'

type Phase = 'work' | 'short' | 'long'

const PHASES: Record<Phase, { label: string; minutes: number; color: string }> = {
  work:  { label: 'Focus',       minutes: 25, color: 'text-primary' },
  short: { label: 'Short Break', minutes: 5,  color: 'text-green-500' },
  long:  { label: 'Long Break',  minutes: 15, color: 'text-blue-500' },
}

function fmt(secs: number) {
  const m = Math.floor(secs / 60).toString().padStart(2, '0')
  const s = (secs % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function PomodoroTimer() {
  const [open, setOpen] = useState(false)
  const [phase, setPhase] = useState<Phase>('work')
  const [secs, setSecs] = useState(PHASES.work.minutes * 60)
  const [running, setRunning] = useState(false)
  const [rounds, setRounds] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSecs(s => {
          if (s <= 1) {
            new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAA==').play().catch(() => {})
            nextPhase()
            return 0
          }
          return s - 1
        })
      }, 1000)
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [running, phase])

  const nextPhase = () => {
    setRunning(false)
    if (phase === 'work') {
      const newRounds = rounds + 1
      setRounds(newRounds)
      const next: Phase = newRounds % 4 === 0 ? 'long' : 'short'
      setPhase(next)
      setSecs(PHASES[next].minutes * 60)
    } else {
      setPhase('work')
      setSecs(PHASES.work.minutes * 60)
    }
  }

  const reset = () => {
    setRunning(false)
    setSecs(PHASES[phase].minutes * 60)
  }

  const switchPhase = (p: Phase) => {
    setRunning(false)
    setPhase(p)
    setSecs(PHASES[p].minutes * 60)
  }

  const total = PHASES[phase].minutes * 60
  const progress = ((total - secs) / total) * 100
  const circumference = 2 * Math.PI * 54

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(o => !o)}
        title="Pomodoro Timer"
        className={`fixed bottom-36 right-5 lg:bottom-20 lg:right-6 z-40 w-10 h-10 rounded-full border border-border bg-card shadow-md hover:scale-105 transition-transform flex items-center justify-center ${running ? 'text-primary animate-pulse' : 'text-muted-foreground'}`}
      >
        <Timer className="w-4 h-4" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            className="fixed bottom-48 right-5 lg:bottom-32 lg:right-6 z-40 w-64 bg-card border border-border rounded-2xl shadow-xl p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <span className={`text-sm font-semibold ${PHASES[phase].color}`}>{PHASES[phase].label}</span>
              <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Phase tabs */}
            <div className="flex gap-1 mb-4">
              {(Object.keys(PHASES) as Phase[]).map(p => (
                <button
                  key={p}
                  onClick={() => switchPhase(p)}
                  className={`flex-1 text-xs py-1 rounded-md transition-colors ${phase === p ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-accent'}`}
                >
                  {p === 'work' ? '25m' : p === 'short' ? '5m' : '15m'}
                </button>
              ))}
            </div>

            {/* Circle timer */}
            <div className="flex justify-center mb-4">
              <div className="relative w-32 h-32">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="54" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
                  <circle
                    cx="60" cy="60" r="54" fill="none"
                    stroke="hsl(var(--primary))" strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference - (progress / 100) * circumference}
                    className="transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-mono font-bold">{fmt(secs)}</span>
                  <span className="text-xs text-muted-foreground">round {rounds + 1}</span>
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-3">
              <button onClick={reset} className="p-2 rounded-full hover:bg-muted text-muted-foreground">
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setRunning(r => !r)}
                className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:opacity-90"
              >
                {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>
              <button onClick={nextPhase} className="p-2 rounded-full hover:bg-muted text-muted-foreground">
                <SkipForward className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
