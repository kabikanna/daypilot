import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, Circle, Flame, Sun, Loader2 } from 'lucide-react'
import { tasksApi, habitsApi } from '@/services/api'
import { toast } from '@/hooks/use-toast'
import { priorityColor } from '@/lib/utils'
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
      className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
        done ? 'opacity-50 bg-muted/40' : 'bg-card'
      }`}
    >
      <button
        onClick={() => !done && onComplete(task.id)}
        disabled={done || completing}
        className="shrink-0 text-muted-foreground hover:text-primary transition-colors disabled:cursor-not-allowed"
      >
        {completing
          ? <Loader2 className="w-5 h-5 animate-spin" />
          : done
            ? <CheckCircle2 className="w-5 h-5 text-green-500" />
            : <Circle className="w-5 h-5" />
        }
      </button>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium truncate ${done ? 'line-through text-muted-foreground' : ''}`}>
          {task.title}
        </p>
        {task.category && <p className="text-xs text-muted-foreground">{task.category}</p>}
      </div>
      <span className={`text-xs font-medium shrink-0 ${priorityColor(task.priority)}`}>
        {task.priority}
      </span>
    </motion.div>
  )
}

function HabitRow({ habit, toggling, onToggle }: {
  habit: Habit
  toggling: boolean
  onToggle: (id: string) => void
}) {
  return (
    <motion.div
      layout
      className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
        habit.completedToday ? 'opacity-50 bg-muted/40' : 'bg-card'
      }`}
    >
      <button
        onClick={() => onToggle(habit.id)}
        disabled={toggling}
        className="shrink-0 text-muted-foreground hover:text-orange-500 transition-colors disabled:cursor-not-allowed"
      >
        {toggling
          ? <Loader2 className="w-5 h-5 animate-spin" />
          : habit.completedToday
            ? <CheckCircle2 className="w-5 h-5 text-green-500" />
            : <Circle className="w-5 h-5" />
        }
      </button>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium truncate ${habit.completedToday ? 'line-through text-muted-foreground' : ''}`}>
          {habit.icon && <span className="mr-1">{habit.icon}</span>}
          {habit.title}
        </p>
        {habit.currentStreak > 0 && (
          <p className="text-xs text-orange-500 flex items-center gap-1">
            <Flame className="w-3 h-3" /> {habit.currentStreak} day streak
          </p>
        )}
      </div>
      <span className="text-xs text-muted-foreground shrink-0 capitalize">
        {habit.frequencyType.toLowerCase()}
      </span>
    </motion.div>
  )
}

export default function Today() {
  const qc = useQueryClient()

  const { data: tasks = [] } = useQuery({ queryKey: ['tasks', 'today'], queryFn: tasksApi.getToday })
  const { data: habits = [] } = useQuery({ queryKey: ['habits'], queryFn: habitsApi.getAll })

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

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <div className="p-6 pb-24 lg:pb-6 max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
          <Sun className="w-4 h-4" /> {today}
        </div>
        <h1 className="text-2xl font-bold">Today</h1>
      </div>

      {/* Progress bar */}
      {totalItems > 0 && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{doneItems} of {totalItems} done</span>
            <span>{percent}%</span>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${percent}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
        </div>
      )}

      {/* Tasks section */}
      {tasks.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Tasks ({completedTasks.length}/{tasks.length})
          </h2>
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
        </section>
      )}

      {/* Habits section */}
      {todayHabits.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Habits ({completedHabits.length}/{todayHabits.length})
          </h2>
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
        </section>
      )}

      {totalItems === 0 && (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-4xl mb-3">🌅</p>
          <p>Nothing scheduled for today.</p>
          <p className="text-sm mt-1">Add tasks or habits to get started!</p>
        </div>
      )}

      {totalItems > 0 && doneItems === totalItems && (
        <div className="text-center py-6">
          <p className="text-2xl mb-1">🎉</p>
          <p className="text-sm font-medium text-green-600 dark:text-green-400">All done for today!</p>
        </div>
      )}
    </div>
  )
}
