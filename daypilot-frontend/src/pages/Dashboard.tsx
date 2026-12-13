import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { CheckCircle2, Circle, AlertCircle, Mail, TrendingUp, Flame } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { dashboardApi, tasksApi, habitsApi } from '@/services/api'
import { priorityBadge, formatDate } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'
import type { Task } from '@/types'

export default function Dashboard() {
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: dashboardApi.get })

  const completeMutation = useMutation({
    mutationFn: tasksApi.complete,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      toast({ title: 'Task completed!' })
    },
  })

  const toggleHabit = useMutation({
    mutationFn: (id: string) => habitsApi.toggleComplete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['dashboard'] })
      qc.invalidateQueries({ queryKey: ['habits'] })
    },
  })

  if (isLoading) return <DashboardSkeleton />

  if (!data) return null

  const completionPct = Math.round(data.completionPercentage)

  return (
    <div className="p-6 pb-24 lg:pb-6 max-w-5xl mx-auto space-y-6">
      {/* Greeting */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold">{data.greeting} 👋</h1>
        <p className="text-muted-foreground">{data.formattedDate}</p>
      </motion.div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Completion"
          value={`${completionPct}%`}
          sub={`${data.completedTasksToday}/${data.totalTasksToday} tasks`}
          color="text-primary"
          icon={<TrendingUp className="w-5 h-5" />}
        />
        <StatCard
          label="Pending"
          value={String(data.pendingTasks.length)}
          sub="tasks today"
          color="text-yellow-500"
          icon={<Circle className="w-5 h-5" />}
        />
        <StatCard
          label="Overdue"
          value={String(data.overdueTasks.length)}
          sub="need attention"
          color="text-red-500"
          icon={<AlertCircle className="w-5 h-5" />}
        />
        <StatCard
          label="Emails"
          value={String(data.actionableEmailCount)}
          sub="need action"
          color="text-blue-500"
          icon={<Mail className="w-5 h-5" />}
        />
      </div>

      {/* Progress bar */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex justify-between text-sm mb-2">
            <span className="font-medium">Daily Progress</span>
            <span className="text-muted-foreground">{completionPct}%</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${completionPct}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="h-full bg-primary rounded-full"
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Pending tasks */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Today's Tasks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.pendingTasks.length === 0 ? (
              <p className="text-muted-foreground text-sm py-4 text-center">All caught up! 🎉</p>
            ) : (
              data.pendingTasks.slice(0, 8).map(task => (
                <TaskRow key={task.id} task={task} onComplete={() => completeMutation.mutate(task.id)} />
              ))
            )}
          </CardContent>
        </Card>

        {/* Habits */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Today's Habits</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.habitsToday.length === 0 ? (
              <p className="text-muted-foreground text-sm py-4 text-center">No habits scheduled today</p>
            ) : (
              data.habitsToday.map(habit => (
                <div key={habit.id} className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${habit.color ? '' : 'bg-primary/10'}`}
                    style={{ backgroundColor: habit.color ? `${habit.color}20` : undefined }}>
                    {habit.icon || '⚡'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{habit.title}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Flame className="w-3 h-3" />
                      <span>{habit.currentStreak} day streak</span>
                    </div>
                  </div>
                  <button
                    onClick={() => toggleHabit.mutate(habit.id)}
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all hover:scale-110 ${
                      habit.completedToday
                        ? 'bg-primary border-primary text-primary-foreground'
                        : 'border-muted-foreground hover:border-primary'
                    }`}
                  >
                    {habit.completedToday && <span className="text-xs">✓</span>}
                  </button>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Overdue tasks */}
      {data.overdueTasks.length > 0 && (
        <Card className="border-red-200 dark:border-red-900/50">
          <CardHeader>
            <CardTitle className="text-base text-red-600 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Overdue Tasks ({data.overdueTasks.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.overdueTasks.map(task => (
              <TaskRow key={task.id} task={task} onComplete={() => completeMutation.mutate(task.id)} overdue />
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function TaskRow({ task, onComplete, overdue }: { task: Task; onComplete: () => void; overdue?: boolean }) {
  return (
    <div className={`flex items-center gap-3 p-2 rounded-lg group hover:bg-accent/50 transition-colors ${overdue ? 'opacity-90' : ''}`}>
      <button
        onClick={onComplete}
        className="shrink-0 w-5 h-5 rounded-full border-2 border-muted-foreground hover:border-primary hover:bg-primary/10 transition-all flex items-center justify-center"
      >
        <CheckCircle2 className="w-3 h-3 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
      </button>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{task.title}</p>
        {task.dueDate && (
          <p className={`text-xs ${overdue ? 'text-red-500' : 'text-muted-foreground'}`}>
            Due {formatDate(task.dueDate)}
          </p>
        )}
      </div>
      <span className={`text-xs px-2 py-0.5 rounded-full ${priorityBadge(task.priority)}`}>
        {task.priority.toLowerCase()}
      </span>
    </div>
  )
}

function StatCard({ label, value, sub, color, icon }: {
  label: string; value: string; sub: string; color: string; icon: React.ReactNode
}) {
  return (
    <Card>
      <CardContent className="pt-4 pb-4">
        <div className={`${color} mb-2`}>{icon}</div>
        <div className="text-2xl font-bold">{value}</div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="text-xs text-muted-foreground/70">{sub}</div>
      </CardContent>
    </Card>
  )
}

function DashboardSkeleton() {
  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6 animate-pulse">
      <div className="h-8 bg-muted rounded w-48" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 bg-muted rounded-xl" />
        ))}
      </div>
      <div className="h-16 bg-muted rounded-xl" />
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="h-64 bg-muted rounded-xl" />
        <div className="h-64 bg-muted rounded-xl" />
      </div>
    </div>
  )
}
