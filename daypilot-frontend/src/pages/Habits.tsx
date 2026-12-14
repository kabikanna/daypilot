import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Plus, Flame, PauseCircle, PlayCircle, Trash2, CheckCircle2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { habitsApi } from '@/services/api'
import { toast } from '@/hooks/use-toast'
import type { FrequencyType } from '@/types'

export default function Habits() {
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const { data: habits, isLoading } = useQuery({ queryKey: ['habits'], queryFn: habitsApi.getAll })

  const toggle = useMutation({
    mutationFn: (id: string) => habitsApi.toggleComplete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['habits'] }),
  })

  const pause = useMutation({
    mutationFn: habitsApi.pause,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['habits'] }); toast({ title: 'Habit paused' }) },
  })

  const resume = useMutation({
    mutationFn: habitsApi.resume,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['habits'] }); toast({ title: 'Habit resumed' }) },
  })

  const del = useMutation({
    mutationFn: habitsApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['habits'] }),
  })

  return (
    <div className="pb-28 lg:pb-6 max-w-3xl mx-auto">
      <div className="px-5 pt-6 pb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Habits</h1>
        <Button onClick={() => setShowForm(!showForm)} size="sm" className="rounded-xl h-9 px-4 gap-1.5">
          <Plus className="w-4 h-4" /> Add
        </Button>
      </div>

      <div className="px-4 space-y-4">
      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <HabitForm onDone={() => { setShowForm(false); qc.invalidateQueries({ queryKey: ['habits'] }) }} />
        </motion.div>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => <div key={i} className="h-20 bg-muted rounded-xl animate-pulse" />)}
        </div>
      ) : habits?.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <div className="text-5xl mb-3">🔥</div>
          <p className="font-medium">No habits yet</p>
          <p className="text-sm mt-1">Build your first streak!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {habits?.map(habit => (
            <Card key={habit.id} className={`group ${habit.isPaused ? 'opacity-60' : ''}`}>
              <CardContent className="p-4 flex items-center gap-4">
                {/* Icon */}
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                  style={{ backgroundColor: habit.color ? `${habit.color}20` : '#6366f120' }}
                >
                  {habit.icon || '⚡'}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{habit.title}</p>
                    {habit.isPaused && (
                      <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">Paused</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-muted-foreground capitalize">
                      {habit.frequencyType.toLowerCase()}
                    </span>
                    <div className="flex items-center gap-1 text-xs text-orange-500">
                      <Flame className="w-3 h-3" />
                      <span>{habit.currentStreak} streak</span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  {habit.isPaused ? (
                    <button onClick={() => resume.mutate(habit.id)} className="text-green-500 hover:text-green-600">
                      <PlayCircle className="w-5 h-5" />
                    </button>
                  ) : (
                    <button onClick={() => pause.mutate(habit.id)} className="text-yellow-500 hover:text-yellow-600">
                      <PauseCircle className="w-5 h-5" />
                    </button>
                  )}
                  <button onClick={() => del.mutate(habit.id)} className="text-muted-foreground hover:text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Complete toggle */}
                {habit.scheduledToday && !habit.isPaused && (
                  <button
                    onClick={() => toggle.mutate(habit.id)}
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all shrink-0 ${
                      habit.completedToday
                        ? 'bg-primary border-primary text-primary-foreground'
                        : 'border-muted-foreground hover:border-primary'
                    }`}
                  >
                    {habit.completedToday && <CheckCircle2 className="w-4 h-4" />}
                  </button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      </div>
    </div>
  )
}

function HabitForm({ onDone }: { onDone: () => void }) {
  const [title, setTitle] = useState('')
  const [frequency, setFrequency] = useState<FrequencyType>('DAILY')
  const [icon, setIcon] = useState('⚡')

  const create = useMutation({
    mutationFn: habitsApi.create,
    onSuccess: () => { toast({ title: 'Habit created' }); onDone() },
    onError: (e: any) => toast({ title: 'Failed', description: e.message, variant: 'destructive' }),
  })

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="flex gap-2">
          <Input
            value={icon}
            onChange={e => setIcon(e.target.value)}
            className="w-16 text-center text-xl"
            maxLength={2}
          />
          <Input
            autoFocus
            placeholder="Habit name…"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="flex-1"
          />
        </div>
        <div className="flex gap-1 flex-wrap">
          {(['DAILY', 'WEEKDAYS', 'WEEKENDS', 'WEEKLY'] as FrequencyType[]).map(f => (
            <button
              key={f}
              onClick={() => setFrequency(f)}
              className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                frequency === f ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'
              }`}
            >
              {f.toLowerCase()}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={() => title && create.mutate({ title, frequencyType: frequency, icon })} disabled={!title}>
            Create
          </Button>
          <Button size="sm" variant="ghost" onClick={onDone}>Cancel</Button>
        </div>
      </CardContent>
    </Card>
  )
}
