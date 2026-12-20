import { useState, useEffect, useRef } from 'react'
import { Play, Pause, RotateCcw, Coffee, Brain, SkipForward } from 'lucide-react'

const MODES = {
  work:  { label: 'Focus',       mins: 25, color: 'hsl(var(--primary))',  bg: 'bg-primary',   textColor: 'text-primary' },
  short: { label: 'Short Break', mins: 5,  color: '#10b981',              bg: 'bg-emerald-500', textColor: 'text-emerald-500' },
  long:  { label: 'Long Break',  mins: 15, color: '#f59e0b',              bg: 'bg-amber-500',   textColor: 'text-amber-500' },
}

type Mode = keyof typeof MODES

const TIPS = [
  'Silence notifications for deep work',
  'Work in a comfortable, tidy space',
  'Stay hydrated during your focus session',
  'After 4 sessions, take a long break',
  'Write down distracting thoughts to clear your mind',
  'One task at a time — stay focused',
]

export default function Focus() {
  const [mode, setMode] = useState<Mode>('work')
  const [seconds, setSeconds] = useState(MODES.work.mins * 60)
  const [running, setRunning] = useState(false)
  const [sessions, setSessions] = useState(0)
  const [tipIdx] = useState(() => Math.floor(Math.random() * TIPS.length))
  const intervalRef = useRef<number>()

  const cfg = MODES[mode]
  const total = cfg.mins * 60

  useEffect(() => {
    if (running) {
      intervalRef.current = window.setInterval(() => {
        setSeconds(s => {
          if (s <= 1) {
            clearInterval(intervalRef.current)
            setRunning(false)
            if (mode === 'work') {
              const next = sessions + 1
              setSessions(next)
              const nextMode: Mode = next % 4 === 0 ? 'long' : 'short'
              setMode(nextMode)
              return MODES[nextMode].mins * 60
            } else {
              setMode('work')
              return MODES.work.mins * 60
            }
          }
          return s - 1
        })
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [running, mode, sessions])

  const switchMode = (m: Mode) => {
    clearInterval(intervalRef.current)
    setRunning(false)
    setMode(m)
    setSeconds(MODES[m].mins * 60)
  }

  const reset = () => {
    clearInterval(intervalRef.current)
    setRunning(false)
    setSeconds(total)
  }

  const skip = () => {
    clearInterval(intervalRef.current)
    setRunning(false)
    if (mode === 'work') {
      const next = sessions + 1
      setSessions(next)
      const nextMode: Mode = next % 4 === 0 ? 'long' : 'short'
      setMode(nextMode)
      setSeconds(MODES[nextMode].mins * 60)
    } else {
      setMode('work')
      setSeconds(MODES.work.mins * 60)
    }
  }

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0')
  const secs = String(seconds % 60).padStart(2, '0')
  const progress = (1 - seconds / total) * 100
  const circumference = 2 * Math.PI * 44

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-5 pt-5 pb-4">
        <h1 className="text-lg font-bold">Focus Timer</h1>
        <p className="text-xs text-muted-foreground">Pomodoro technique</p>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-28 gap-8 max-w-sm mx-auto w-full">

        {/* Mode tabs */}
        <div className="flex gap-1.5 p-1 bg-muted rounded-full w-full">
          {(Object.keys(MODES) as Mode[]).map(m => (
            <button key={m} onClick={() => switchMode(m)}
              className={`flex-1 py-2 px-1 rounded-full text-xs font-medium transition-all ${mode === m ? 'bg-background shadow text-foreground' : 'text-muted-foreground'}`}>
              {MODES[m].label}
            </button>
          ))}
        </div>

        {/* Timer ring */}
        <div className="relative w-56 h-56">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="44" fill="none" stroke="hsl(var(--muted))" strokeWidth="6" />
            <circle cx="50" cy="50" r="44" fill="none"
              stroke={cfg.color}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress / 100)}
              style={{ transition: running ? 'stroke-dashoffset 1s linear' : 'none' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
            <span className="text-5xl font-bold tabular-nums tracking-tight">{mins}:{secs}</span>
            <span className={`text-xs font-medium ${cfg.textColor}`}>{cfg.label}</span>
            {sessions > 0 && (
              <div className="flex gap-1 mt-1">
                {Array.from({ length: Math.min(sessions, 8) }).map((_, i) => (
                  <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary/60" />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-5">
          <button onClick={reset}
            className="w-12 h-12 rounded-full bg-muted flex items-center justify-center active:scale-95 transition-transform">
            <RotateCcw className="w-5 h-5 text-muted-foreground" />
          </button>
          <button onClick={() => setRunning(r => !r)}
            className={`w-18 h-18 w-[4.5rem] h-[4.5rem] rounded-full flex items-center justify-center shadow-lg active:scale-95 transition-transform ${cfg.bg} text-white`}>
            {running ? <Pause className="w-7 h-7" /> : <Play className="w-7 h-7 ml-1" />}
          </button>
          <button onClick={skip}
            className="w-12 h-12 rounded-full bg-muted flex items-center justify-center active:scale-95 transition-transform">
            <SkipForward className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Session count */}
        <div className="text-center">
          {sessions > 0 ? (
            <p className="text-sm text-muted-foreground">
              🍅 <span className="font-semibold text-foreground">{sessions}</span> session{sessions !== 1 ? 's' : ''} completed
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">Press play to start</p>
          )}
        </div>

        {/* Tip card */}
        <div className="w-full bg-card border border-border rounded-2xl px-4 py-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-1">Tip</p>
          <p className="text-sm">{TIPS[tipIdx]}</p>
        </div>

        {/* Guide */}
        <div className="w-full bg-muted/50 rounded-2xl px-4 py-4 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">How it works</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-2">
              <Brain className="w-3.5 h-3.5 text-primary shrink-0" />
              <span>25 min — Focus</span>
            </div>
            <div className="flex items-center gap-2">
              <Coffee className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>5 min — Short break</span>
            </div>
            <div className="flex items-center gap-2">
              <Coffee className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>15 min — Long break</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-base">🍅</span>
              <span>Every 4 sessions</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
