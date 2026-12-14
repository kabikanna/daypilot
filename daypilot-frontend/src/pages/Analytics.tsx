import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { analyticsApi, habitsApi } from '@/services/api'
import HabitHeatmap from '@/components/HabitHeatmap'
import { format } from 'date-fns'

export default function Analytics() {
  const [period, setPeriod] = useState<'weekly' | 'monthly'>('weekly')

  const { data, isLoading } = useQuery({
    queryKey: ['analytics', period],
    queryFn: period === 'weekly' ? analyticsApi.getWeekly : analyticsApi.getMonthly,
  })

  const { data: habits = [] } = useQuery({ queryKey: ['habits'], queryFn: habitsApi.getAll })

  const chartData = data?.dailyData.map(d => ({
    day: format(new Date(d.date), period === 'weekly' ? 'EEE' : 'MMM d'),
    completed: d.completed,
  })) ?? []

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-5 pt-5 pb-4 flex items-center justify-between">
        <h1 className="text-lg font-bold">Analytics</h1>
        <div className="flex gap-1 p-1 bg-muted rounded-full">
          {(['weekly', 'monthly'] as const).map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all capitalize ${
                period === p ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

    <div className="p-5 pb-28 lg:pb-6 max-w-4xl mx-auto space-y-5">

      {/* Task stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <div className="text-3xl font-bold text-primary">{data?.completedTasks ?? 0}</div>
            <div className="text-sm text-muted-foreground">Completed</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <div className="text-3xl font-bold text-yellow-500">{data?.pendingTasks ?? 0}</div>
            <div className="text-sm text-muted-foreground">Pending</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4 text-center">
            <div className="text-3xl font-bold text-red-500">{data?.overdueTasks ?? 0}</div>
            <div className="text-sm text-muted-foreground">Overdue</div>
          </CardContent>
        </Card>
      </div>

      {/* Task completion chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Task Completion</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="h-48 bg-muted rounded-lg animate-pulse" />
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="completed" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Habit heatmaps */}
      {habits.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Habit History (last 15 weeks)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {habits.map(h => (
              <HabitHeatmap key={h.id} habitId={h.id} title={`${h.icon ?? ''} ${h.title}`.trim()} />
            ))}
          </CardContent>
        </Card>
      )}
    </div>
    </div>
  )
}
