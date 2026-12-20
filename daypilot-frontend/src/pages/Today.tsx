import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, Flame, Sun, Loader2, Plus, CalendarDays, X } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { tasksApi, habitsApi, calendarApi } from '@/services/api'
import { toast } from '@/hooks/use-toast'
import { priorityColor, formatDateTime } from '@/lib/utils'
import { format } from 'date-fns'
import type { Task, Habit } from '@/types'

function TaskRow({ task, completing, onComplete }: {
  task: Task
  completing: boolean
  onComplete: (id: string) => void
}) {
  const done = task.status === 'COMPLETED'
  return (
    <motion.div
      layout
      className={`flex items-center gap-3 px-4 py-3.5 border-b border-border/40 last:border-0 transition-colors ${
        done ? 'bg-muted/30' : 'active:bg-accent/40'
      }`}
    >
      <button
        onClick={() => !done && onComplete(task.id)}
        disabled={done || completing}
        className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
          done
            ? 'border-green-500 bg-green-500/10'
            : 'border-muted-foreground/40 hover:border-primary hover:bg-primary/10'
        } disabled:cursor-not-allowed`}
      >
        {completing
          ? <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
          : done
            ? <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
            : null
        }
      </button>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium truncate ${done ? 'line-through text-muted-foreground' : ''}`}>
          {task.title}
        </p>
        {task.category && <p className="text-xs text-muted-foreground mt-0.5">{task.category}</p>}
      </div>
      <span className={`text-xs font-semibold shrink-0 ${priorityColor(task.priority)}`}>
        {task.priority[0]}
      </span>
    </motion.div>
  )
}

function HabitRow({ habit, toggling, onToggle }: {
  habit: Habit
  toggling: boolean
  onToggle: (id: string) => void
}) {
  const done = habit.completedToday
  return (
    <motion.div
      layout
      className={`flex items-center gap-3 px-4 py-3.5 border-b border-border/40 last:border-0 transition-colors ${
        done ? 'bg-muted/30' : 'active:bg-accent/40'
      }`}
    >
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0"
        style={{ backgroundColor: habit.color ? `${habit.color}20` : 'hsl(var(--primary)/0.12)' }}
      >
        {habit.icon || '⚡'}
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium truncate ${done ? 'line-through text-muted-foreground' : ''}`}>
          {habit.title}
        </p>
        {habit.currentStreak > 0 && (
          <p className="text-xs text-orange-500 flex items-center gap-1 mt-0.5">
            <Flame className="w-3 h-3" /> {habit.currentStreak}d streak
          </p>
        )}
      </div>
      <button
        onClick={() => onToggle(habit.id)}
        disabled={toggling}
        className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all shrink-0 ${
          done
            ? 'bg-primary border-primary text-primary-foreground'
            : 'border-muted-foreground/40 hover:border-primary'
        } disabled:cursor-not-allowed`}
      >
        {toggling
          ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
          : done
            ? <span className="text-xs font-bold text-primary-foreground">✓</span>
            : null
        }
      </button>
    </motion.div>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return { text: 'Good morning', emoji: '☀️' }
  if (h < 17) return { text: 'Good afternoon', emoji: '🌤️' }
  return { text: 'Good evening', emoji: '🌙' }
}

export default function Today() {
  const qc = useQueryClient()
  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const [quickTitle, setQuickTitle] = useState('')

  const todayStr = format(new Date(), 'yyyy-MM-dd')

  const { data: tasks = [] } = useQuery({ queryKey: ['tasks', 'today'], queryFn: tasksApi.getToday })
  const { data: habits = [] } = useQuery({ queryKey: ['habits'], queryFn: habitsApi.getAll })
  const { data: calData } = useQuery({
    queryKey: ['calendar-today', todayStr],
    queryFn: () => calendarApi.get(todayStr, todayStr),
  })

  const todayEvents = calData?.events ?? []

  const quickAdd = useMutation({
    mutationFn: (title: string) => tasksApi.create({ title, priority: 'MEDIUM', scheduledDate: todayStr }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] })
      setQuickTitle(''); setShowQuickAdd(false)
      toast({ title: '✅ Task added' })
    },
    onError: (err: Error) => toast({ title: 'Failed', description: err.message, variant: 'destructive' }),
  })

  const completeTask = useMutation({
    mutationFn: tasksApi.complete,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      toast({ title: '✅ Task completed!' })
    },
    onError: (err: Error) => {
      toast({ title: 'Failed to complete task', description: err.message, variant: 'destructive' })
    },
  })

  const toggleHabit = useMutation({
    mutationFn: (id: string) => habitsApi.toggleComplete(id),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['habits'] })
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      toast({ title: data.completedToday ? '🔥 Habit done!' : 'Habit unmarked' })
    },
    onError: (err: Error) => {
      toast({ title: 'Failed to update habit', description: err.message, variant: 'destructive' })
    },
  })

  const todayHabits = habits.filter(h => h.scheduledToday && h.isActive && !h.isPaused)
  const pendingTasks = tasks.filter(t => t.status !== 'COMPLETED')
  const completedTasks = tasks.filter(t => t.status === 'COMPLETED')
  const completedHabits = todayHabits.filter(h => h.completedToday)

  const totalItems = tasks.length + todayHabits.length
  const doneItems = completedTasks.length + completedHabits.length
  const percent = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0

  const dateLabel = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
  const greeting = getGreeting()
  const allDone = totalItems > 0 && doneItems === totalItems

  return (
    <div className="pb-28 lg:pb-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="px-5 pt-6 pb-5 bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-transparent">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 text-xs font-medium mb-1">
              <Sun className="w-3.5 h-3.5" />
              <span>{dateLabel}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight">{greeting.emoji} {greeting.text}</h1>
          </div>
          <button onClick={() => setShowQuickAdd(v => !v)}
            className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md active:scale-95 transition-transform">
            {showQuickAdd ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
          </button>
        </div>

        {showQuickAdd && (
          <div className="mt-4 flex gap-2">
            <Input
              autoFocus
              placeholder="Add a task for today…"
              value={quickTitle}
              onChange={e => setQuickTitle(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && quickTitle.trim() && quickAdd.mutate(quickTitle)}
              className="rounded-xl"
            />
            <button
              onClick={() => quickTitle.trim() && quickAdd.mutate(quickTitle)}
              disabled={!quickTitle.trim() || quickAdd.isPending}
              className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium disabled:opacity-40 shrink-0">
              Add
            </button>
          </div>
        )}

        {totalItems > 0 && (
          <div className="mt-4">
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-muted-foreground">{doneItems} of {totalItems} done</span>
              <span className="font-semibold text-foreground">{percent}%</span>
            </div>
            <div className="h-2 rounded-full bg-primary/15 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-primary"
                initial={{ width: 0 }}
                animate={{ width: `${percent}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="px-4 space-y-4 mt-3">
        {/* Tasks */}
        {tasks.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-2 px-1">
              <h2 className="text-sm font-semibold">Tasks</h2>
              <span className="text-xs text-muted-foreground">
                {completedTasks.length}/{tasks.length} done
              </span>
            </div>
            <Card className="overflow-hidden border-border/50">
              <CardContent className="p-0">
                <AnimatePresence>
                  {pendingTasks.map(t => (
                    <TaskRow
                      key={t.id}
                      task={t}
                      completing={completeTask.isPending && completeTask.variables === t.id}
                      onComplete={id => completeTask.mutate(id)}
                    />
                  ))}
                  {completedTasks.map(t => (
                    <TaskRow key={t.id} task={t} completing={false} onComplete={() => {}} />
                  ))}
                </AnimatePresence>
              </CardContent>
            </Card>
          </section>
        )}

        {/* Habits */}
        {todayHabits.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-2 px-1">
              <h2 className="text-sm font-semibold">Habits</h2>
              <span className="text-xs text-muted-foreground">
                {completedHabits.length}/{todayHabits.length} done
              </span>
            </div>
            <Card className="overflow-hidden border-border/50">
              <CardContent className="p-0">
                <AnimatePresence>
                  {todayHabits.filter(h => !h.completedToday).map(h => (
                    <HabitRow
                      key={h.id}
                      habit={h}
                      toggling={toggleHabit.isPending && toggleHabit.variables === h.id}
                      onToggle={id => toggleHabit.mutate(id)}
                    />
                  ))}
                  {todayHabits.filter(h => h.completedToday).map(h => (
                    <HabitRow
                      key={h.id}
                      habit={h}
                      toggling={toggleHabit.isPending && toggleHabit.variables === h.id}
                      onToggle={id => toggleHabit.mutate(id)}
                    />
                  ))}
                </AnimatePresence>
              </CardContent>
            </Card>
          </section>
        )}

        {/* Today's Events */}
        {todayEvents.length > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-2 px-1">
              <CalendarDays className="w-4 h-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold">Today's Events</h2>
              <span className="text-xs text-muted-foreground ml-auto">{todayEvents.length}</span>
            </div>
            <Card className="overflow-hidden border-border/50">
              <CardContent className="p-0">
                {todayEvents.map((ev: any, i: number) => (
                  <div key={ev.id} className={`flex items-center gap-3 px-4 py-3 ${i < todayEvents.length - 1 ? 'border-b border-border/40' : ''}`}>
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: ev.color || 'hsl(var(--primary))' }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{ev.title}</p>
                      <p className="text-xs text-muted-foreground">{formatDateTime(ev.startTime)}</p>
                    </div>
                    {ev.location && <p className="text-xs text-muted-foreground truncate max-w-[80px]">📍 {ev.location}</p>}
                  </div>
                ))}
              </CardContent>
            </Card>
          </section>
        )}

        {totalItems === 0 && todayEvents.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <div className="text-5xl mb-4">🌅</div>
            <p className="font-medium">Nothing scheduled yet</p>
            <p className="text-sm mt-1">Tap + to add a task for today!</p>
          </div>
        )}

        {allDone && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-6 rounded-2xl bg-green-500/10 border border-green-500/20"
          >
            <div className="text-3xl mb-1.5">🎉</div>
            <p className="text-sm font-semibold text-green-600 dark:text-green-400">All done for today!</p>
            <p className="text-xs text-muted-foreground mt-1">Great work, keep it up!</p>
          </motion.div>
        )}

        <div className="h-2" />
      </div>
    </div>
  )
}
