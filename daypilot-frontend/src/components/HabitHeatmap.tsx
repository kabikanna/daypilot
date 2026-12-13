import { useQuery } from '@tanstack/react-query'
import { habitsApi } from '@/services/api'
import { subWeeks, format, eachDayOfInterval, startOfWeek, endOfWeek, isSameDay } from 'date-fns'

const WEEKS = 15

export default function HabitHeatmap({ habitId, title }: { habitId: string; title: string }) {
  const { data: stats } = useQuery({
    queryKey: ['habit-stats', habitId],
    queryFn: () => habitsApi.getStats(habitId),
  })

  const completionDates = (stats?.completionDates ?? []).map((d: string) => new Date(d))

  const today = new Date()
  const start = startOfWeek(subWeeks(today, WEEKS - 1))
  const end = endOfWeek(today)
  const days = eachDayOfInterval({ start, end })

  const isCompleted = (d: Date) => completionDates.some(cd => isSameDay(cd, d))

  const weeks: Date[][] = []
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7))
  }

  const completionRate = days.filter(d => d <= today && isCompleted(d)).length /
    Math.max(1, days.filter(d => d <= today).length)

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium truncate">{title}</span>
        <span className="text-xs text-muted-foreground shrink-0 ml-2">
          {Math.round(completionRate * 100)}% · {stats?.currentStreak ?? 0} day streak
        </span>
      </div>
      <div className="flex gap-0.5">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-0.5">
            {week.map((day, di) => {
              const future = day > today
              const done = !future && isCompleted(day)
              const past = !future && !done
              return (
                <div
                  key={di}
                  title={`${format(day, 'MMM d')}${done ? ' ✓' : ''}`}
                  className={`w-3 h-3 rounded-sm transition-colors ${
                    future ? 'bg-muted/30' :
                    done   ? 'bg-primary' :
                    past   ? 'bg-muted' : 'bg-muted'
                  }`}
                />
              )
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <span>Less</span>
        <div className="w-3 h-3 rounded-sm bg-muted" />
        <div className="w-3 h-3 rounded-sm bg-primary/30" />
        <div className="w-3 h-3 rounded-sm bg-primary/60" />
        <div className="w-3 h-3 rounded-sm bg-primary" />
        <span>More</span>
      </div>
    </div>
  )
}
