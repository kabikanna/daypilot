import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { journalApi } from '@/services/api'
import { toast } from '@/hooks/use-toast'

const MOODS = [
  { value: 1, emoji: '😞', label: 'Rough',   color: 'bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300',    dot: 'bg-red-400' },
  { value: 2, emoji: '😐', label: 'Meh',     color: 'bg-orange-100 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300', dot: 'bg-orange-400' },
  { value: 3, emoji: '🙂', label: 'Okay',    color: 'bg-yellow-100 dark:bg-yellow-950/50 text-yellow-700 dark:text-yellow-300', dot: 'bg-yellow-400' },
  { value: 4, emoji: '😊', label: 'Good',    color: 'bg-green-100 dark:bg-green-950/50 text-green-700 dark:text-green-300',  dot: 'bg-green-400' },
  { value: 5, emoji: '🤩', label: 'Amazing', color: 'bg-violet-100 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300', dot: 'bg-violet-400' },
]

function getMood(value: number) { return MOODS.find(m => m.value === value) }

export default function Journal() {
  const qc = useQueryClient()
  const today = new Date()
  const [viewDate, setViewDate] = useState({ year: today.getFullYear(), month: today.getMonth() + 1 })
  const [selectedMood, setSelectedMood] = useState<number>(3)
  const [content, setContent] = useState('')
  const [saved, setSaved] = useState(false)

  const todayStr = today.toISOString().split('T')[0]

  const { data: todayEntry } = useQuery({
    queryKey: ['journal-today'],
    queryFn: journalApi.getToday,
    onSuccess: (entry: any) => {
      if (entry) { setSelectedMood(entry.mood); setContent(entry.content || '') }
    },
  } as any)

  const { data: monthEntries = [] } = useQuery({
    queryKey: ['journal-month', viewDate.year, viewDate.month],
    queryFn: () => journalApi.getMonth(viewDate.year, viewDate.month),
  })

  const upsert = useMutation({
    mutationFn: journalApi.upsert,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['journal-today'] })
      qc.invalidateQueries({ queryKey: ['journal-month', viewDate.year, viewDate.month] })
      toast({ title: '📔 Journal saved' })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    },
  })

  const daysInMonth = new Date(viewDate.year, viewDate.month, 0).getDate()
  const firstDay = new Date(viewDate.year, viewDate.month - 1, 1).getDay()

  const entryByDate = (monthEntries as any[]).reduce((acc: any, e: any) => {
    acc[e.entryDate] = e
    return acc
  }, {})

  const prevMonth = () => {
    setViewDate(v => v.month === 1 ? { year: v.year - 1, month: 12 } : { ...v, month: v.month - 1 })
  }
  const nextMonth = () => {
    setViewDate(v => v.month === 12 ? { year: v.year + 1, month: 1 } : { ...v, month: v.month + 1 })
  }

  const monthName = new Date(viewDate.year, viewDate.month - 1).toLocaleString('en', { month: 'long', year: 'numeric' })
  const currentMood = getMood(selectedMood)

  return (
    <div className="pb-28 lg:pb-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="px-5 pt-6 pb-5 bg-gradient-to-br from-violet-500/10 via-purple-500/5 to-transparent">
        <p className="text-xs font-medium text-muted-foreground mb-0.5 uppercase tracking-wider">
          {today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
        <h1 className="text-2xl font-bold tracking-tight">Daily Journal</h1>
        <p className="text-sm text-muted-foreground mt-1">How are you feeling today?</p>
      </div>

      <div className="px-4 space-y-4 mt-1">
        {/* Mood picker */}
        <div>
          <div className="flex justify-between gap-2">
            {MOODS.map(m => (
              <button
                key={m.value}
                onClick={() => setSelectedMood(m.value)}
                className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-2xl border-2 transition-all ${
                  selectedMood === m.value
                    ? `${m.color} border-current scale-105 shadow-sm`
                    : 'border-border bg-card'
                }`}
              >
                <span className="text-2xl">{m.emoji}</span>
                <span className="text-xs font-medium">{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Text entry */}
        <div className="bg-card border border-border/50 rounded-2xl p-4">
          <textarea
            value={content}
            onChange={e => { setContent(e.target.value); setSaved(false) }}
            placeholder="What's on your mind today? (optional)"
            rows={4}
            className="w-full bg-transparent outline-none text-sm resize-none placeholder:text-muted-foreground/50 leading-relaxed"
          />
          <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/40">
            <span className="text-xs text-muted-foreground">{content.length}/500</span>
            <motion.button
              onClick={() => upsert.mutate({ mood: selectedMood, content, date: todayStr })}
              disabled={upsert.isPending}
              animate={saved ? { scale: [1, 1.08, 1] } : {}}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                saved ? 'bg-green-500 text-white' : 'bg-primary text-primary-foreground'
              }`}
            >
              {saved ? '✓ Saved' : upsert.isPending ? 'Saving…' : 'Save'}
            </motion.button>
          </div>
        </div>

        {/* Monthly mood calendar */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <button onClick={prevMonth} className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-semibold">{monthName}</span>
            <button onClick={nextMonth} className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Day labels */}
          <div className="grid grid-cols-7 mb-1">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <div key={i} className="text-center text-xs text-muted-foreground py-1 font-medium">{d}</div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDay }).map((_, i) => <div key={`e${i}`} />)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1
              const dateStr = `${viewDate.year}-${String(viewDate.month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
              const entry = entryByDate[dateStr]
              const mood = entry ? getMood(entry.mood) : null
              const isToday = dateStr === todayStr
              return (
                <div key={day} className={`aspect-square rounded-lg flex flex-col items-center justify-center gap-0.5 ${isToday ? 'ring-2 ring-primary' : ''}`}>
                  {mood ? (
                    <div className={`w-full h-full rounded-lg flex flex-col items-center justify-center ${mood.color}`}>
                      <span className="text-base">{mood.emoji}</span>
                      <span className="text-[9px] font-bold">{day}</span>
                    </div>
                  ) : (
                    <div className={`w-full h-full rounded-lg flex items-center justify-center ${isToday ? 'bg-primary/10' : ''}`}>
                      <span className="text-xs text-muted-foreground">{day}</span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Recent entries */}
        {(monthEntries as any[]).length > 0 && (
          <div>
            <h2 className="text-sm font-semibold mb-2 px-1">This month</h2>
            <div className="space-y-2">
              {(monthEntries as any[]).slice(0, 7).map((e: any) => {
                const m = getMood(e.mood)!
                return (
                  <div key={e.id} className="bg-card border border-border/50 rounded-xl px-4 py-3 flex items-start gap-3">
                    <span className="text-xl mt-0.5">{m.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold">{m.label}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(e.entryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                      </div>
                      {e.content && <p className="text-sm text-muted-foreground mt-0.5 truncate">{e.content}</p>}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        <div className="h-2" />
      </div>
    </div>
  )
}
