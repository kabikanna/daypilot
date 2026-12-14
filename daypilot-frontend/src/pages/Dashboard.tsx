import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { CheckCircle2, Circle, AlertCircle, Mail, TrendingUp, Flame, ChevronRight } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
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
    <div className="pb-28 lg:pb-6 max-w-2xl mx-auto">
      {/* Hero header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-5 pt-6 pb-5 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent"
      >
        <p className="text-xs font-medium text-muted-foreground mb-0.5 uppercase tracking-wider">{data.formattedDate}</p>
        <h1 className="text-2xl font-bold tracking-tight">{data.greeting} 👋</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {completionPct === 100
            ? "You've crushed everything today! 🎉"
            : `${data.completedTasksToday} of ${data.totalTasksToday} tasks done`}
        </p>

        {/* Progress bar */}
        {data.totalTasksToday > 0 && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
              <span>Daily progress</span>
              <span className="font-semibold text-foreground">{completionPct}%</span>
            </div>
            <div className="h-2 bg-primary/15 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${completionPct}%` }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
                className="h-full rounded-full bg-primary"
              />
            </div>
          </div>
        )}
      </motion.div>

      <div className="px-4 space-y-5 mt-2">
        {/* Stats row */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            label="Completion"
            value={`${completionPct}%`}
            sub={`${data.completedTasksToday}/${data.totalTasksToday} tasks`}
            gradient="from-violet-500/20 to-purple-500/10"
            iconBg="bg-violet-500/15"
            iconColor="text-violet-600 dark:text-violet-400"
            icon={<TrendingUp className="w-4 h-4" />}
          />
          <StatCard
            label="Pending"
            value={String(data.pendingTasks.length)}
            sub="tasks today"
            gradient="from-amber-500/20 to-yellow-500/10"
            iconBg="bg-amber-500/15"
            iconColor="text-amber-600 dark:text-amber-400"
            icon={<Circle className="w-4 h-4" />}
          />
          <StatCard
            label="Overdue"
            value={String(data.overdueTasks.length)}
            sub="need attention"
            gradient="from-red-500/20 to-rose-500/10"
            iconBg="bg-red-500/15"
            iconColor="text-red-600 dark:text-red-400"
            icon={<AlertCircle className="w-4 h-4" />}
          />
          <StatCard
            label="Emails"
            value={String(data.actionableEmailCount)}
            sub="actionable"
            gradient="from-blue-500/20 to-sky-500/10"
            iconBg="bg-blue-500/15"
            iconColor="text-blue-600 dark:text-blue-400"
            icon={<Mail className="w-4 h-4" />}
          />
        </div>

        {/* Today's Tasks */}
        <section>
          <SectionHeader title="Today's Tasks" count={data.pendingTasks.length} />
          <Card className="overflow-hidden border-border/50">
            <CardContent className="p-0">
              {data.pendingTasks.length === 0 ? (
                <EmptyState emoji="✅" message="All caught up!" />
              ) : (
                data.pendingTasks.slice(0, 8).map((task, i) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    onComplete={() => completeMutation.mutate(task.id)}
                    isLast={i === Math.min(data.pendingTasks.length, 8) - 1}
                  />
                ))
              )}
            </CardContent>
          </Card>
        </section>

        {/* Today's Habits */}
        <section>
          <SectionHeader title="Today's Habits" count={data.habitsToday.filter(h => !h.completedToday).length} />
          <Card className="overflow-hidden border-border/50">
            <CardContent className="p-0">
              {data.habitsToday.length === 0 ? (
                <EmptyState emoji="🔥" message="No habits scheduled today" />
              ) : (
                data.habitsToday.map((habit, i) => (
                  <div
                    key={habit.id}
                    className={`flex items-center gap-3 px-4 py-3.5 ${i < data.habitsToday.length - 1 ? 'border-b border-border/40' : ''}`}
                  >
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0"
                      style={{ backgroundColor: habit.color ? `${habit.color}20` : 'hsl(var(--primary)/0.12)' }}
                    >
                      {habit.icon || '⚡'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{habit.title}</p>
                      {habit.currentStreak > 0 && (
                        <p className="text-xs text-orange-500 flex items-center gap-1 mt-0.5">
                          <Flame className="w-3 h-3" />
                          <span>{habit.currentStreak} day streak</span>
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => toggleHabit.mutate(habit.id)}
                      className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all shrink-0 ${
                        habit.completedToday
                          ? 'bg-primary border-primary text-primary-foreground'
                          : 'border-muted-foreground/40 hover:border-primary'
                      }`}
                    >
                      {habit.completedToday && <span className="text-xs font-bold">✓</span>}
                    </button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </section>

        {/* Overdue tasks */}
        {data.overdueTasks.length > 0 && (
          <section>
            <SectionHeader
              title={`Overdue (${data.overdueTasks.length})`}
              titleClass="text-red-500 dark:text-red-400"
            />
            <Card className="overflow-hidden border-red-200/50 dark:border-red-900/30">
              <CardContent className="p-0">
                {data.overdueTasks.map((task, i) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    onComplete={() => completeMutation.mutate(task.id)}
                    overdue
                    isLast={i === data.overdueTasks.length - 1}
                  />
                ))}
              </CardContent>
            </Card>
          </section>
        )}

        {/* Bottom spacer for mobile nav */}
        <div className="h-2" />
      </div>
    </div>
  )
}

function SectionHeader({
  title,
  count,
  titleClass,
}: {
  title: string
  count?: number
  titleClass?: string
}) {
  return (
    <div className="flex items-center justify-between mb-2 px-1">
      <h2 className={`text-sm font-semibold ${titleClass ?? 'text-foreground'}`}>{title}</h2>
      {count !== undefined && count > 0 && (
        <span className="text-xs text-muted-foreground font-medium">{count} left</span>
      )}
    </div>
  )
}

function TaskRow({
  task,
  onComplete,
  overdue,
  isLast,
}: {
  task: Task
  onComplete: () => void
  overdue?: boolean
  isLast?: boolean
}) {
  return (
    <div
      className={`flex items-center gap-3 px-4 py-3.5 group active:bg-accent/40 transition-colors ${
        isLast ? '' : 'border-b border-border/40'
      }`}
    >
      <button
        onClick={onComplete}
        className="shrink-0 w-6 h-6 rounded-full border-2 border-muted-foreground/40 hover:border-primary hover:bg-primary/10 transition-all flex items-center justify-center"
        style={{ minWidth: 24 }}
      >
        <CheckCircle2 className="w-3.5 h-3.5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
      </button>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{task.title}</p>
        {task.dueDate && (
          <p className={`text-xs mt-0.5 ${overdue ? 'text-red-500' : 'text-muted-foreground'}`}>
            {overdue ? '⚠ ' : ''}Due {formatDate(task.dueDate)}
          </p>
        )}
      </div>
      <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${priorityBadge(task.priority)}`}>
        {task.priority.toLowerCase()}
      </span>
      <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/40 shrink-0" />
    </div>
  )
}

function StatCard({
  label,
  value,
  sub,
  gradient,
  iconBg,
  iconColor,
  icon,
}: {
  label: string
  value: string
  sub: string
  gradient: string
  iconBg: string
  iconColor: string
  icon: React.ReactNode
}) {
  return (
    <div className={`rounded-2xl bg-gradient-to-br ${gradient} p-4 border border-border/30`}>
      <div className={`w-8 h-8 rounded-xl ${iconBg} ${iconColor} flex items-center justify-center mb-3`}>
        {icon}
      </div>
      <div className="text-2xl font-bold tracking-tight">{value}</div>
      <div className="text-xs font-medium text-foreground/70 mt-0.5">{label}</div>
      <div className="text-xs text-muted-foreground">{sub}</div>
    </div>
  )
}

function EmptyState({ emoji, message }: { emoji: string; message: string }) {
  return (
    <div className="py-8 text-center">
      <div className="text-2xl mb-1.5">{emoji}</div>
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="pb-28 lg:pb-6 max-w-2xl mx-auto animate-pulse">
      <div className="px-5 pt-6 pb-5 bg-gradient-to-br from-primary/5 to-transparent">
        <div className="h-3 bg-muted rounded w-32 mb-2" />
        <div className="h-7 bg-muted rounded w-48" />
        <div className="h-2 bg-muted rounded-full mt-5" />
      </div>
      <div className="px-4 mt-4 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 bg-muted rounded-2xl" />
          ))}
        </div>
        <div className="h-48 bg-muted rounded-2xl" />
        <div className="h-48 bg-muted rounded-2xl" />
      </div>
    </div>
  )
}
