import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Flame, PauseCircle, PlayCircle, Trash2, CheckCircle2, Pencil, X, Check } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { habitsApi } from '@/services/api'
import { toast } from '@/hooks/use-toast'
import type { FrequencyType } from '@/types'

const FREQUENCIES: FrequencyType[] = ['DAILY', 'WEEKDAYS', 'WEEKENDS', 'WEEKLY']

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
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['habits'] }); toast({ title: 'Habit deleted' }) },
  })

  const update = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => habitsApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['habits'] }); toast({ title: 'Habit updated' }) },
  })

  return (
    <div className="pb-28 lg:pb-6 max-w-3xl mx-auto">
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-5 pt-5 pb-4 flex items-center justify-between">
        <h1 className="text-lg font-bold">Habits</h1>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1.5 bg-primary text-primary-foreground px-4 py-2 rounded-full text-sm font-medium">
          <Plus className="w-4 h-4" /> Add
        </button>
      </div>

      <div className="px-4 pt-4 space-y-3">
        <AnimatePresence>
          {showForm && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <HabitForm onDone={() => { setShowForm(false); qc.invalidateQueries({ queryKey: ['habits'] }) }} />
            </motion.div>
          )}
        </AnimatePresence>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <div key={i} className="h-20 bg-muted rounded-2xl animate-pulse" />)}
          </div>
        ) : habits?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-6xl mb-4">🔥</div>
            <p className="font-semibold text-lg">No habits yet</p>
            <p className="text-sm text-muted-foreground mt-1">Build your first streak!</p>
            <button onClick={() => setShowForm(true)}
              className="mt-5 bg-primary text-primary-foreground px-6 py-2.5 rounded-full text-sm font-medium">
              Add First Habit
            </button>
          </div>
        ) : (
          habits?.map(habit => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onToggle={() => toggle.mutate(habit.id)}
              onPause={() => pause.mutate(habit.id)}
              onResume={() => resume.mutate(habit.id)}
              onDelete={() => del.mutate(habit.id)}
              onUpdate={(data) => update.mutate({ id: habit.id, data })}
            />
          ))
        )}
      </div>
    </div>
  )
}

function HabitCard({ habit, onToggle, onPause, onResume, onDelete, onUpdate }: {
  habit: any
  onToggle: () => void
  onPause: () => void
  onResume: () => void
  onDelete: () => void
  onUpdate: (data: any) => void
}) {
  const [editing, setEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [editTitle, setEditTitle] = useState(habit.title)
  const [editIcon, setEditIcon] = useState(habit.icon || '⚡')
  const [editFreq, setEditFreq] = useState<FrequencyType>(habit.frequencyType)

  if (editing) {
    return (
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex gap-2">
            <Input value={editIcon} onChange={e => setEditIcon(e.target.value)} className="w-14 text-center text-xl" maxLength={2} />
            <Input autoFocus value={editTitle} onChange={e => setEditTitle(e.target.value)}
              onKeyDown={e => e.key === 'Escape' && setEditing(false)} className="flex-1" placeholder="Habit name…" />
          </div>
          <div className="flex gap-1 flex-wrap">
            {FREQUENCIES.map(f => (
              <button key={f} onClick={() => setEditFreq(f)}
                className={`text-xs px-2.5 py-1 rounded-full border transition-all capitalize ${editFreq === f ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
                {f.toLowerCase()}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => { onUpdate({ title: editTitle, icon: editIcon, frequencyType: editFreq }); setEditing(false) }} disabled={!editTitle}>
              <Check className="w-3.5 h-3.5 mr-1" /> Save
            </Button>
            <Button size="sm" variant="ghost" onClick={() => { setEditing(false); setEditTitle(habit.title); setEditIcon(habit.icon || '⚡'); setEditFreq(habit.frequencyType) }}>Cancel</Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className={`bg-card border border-border/50 rounded-2xl px-4 py-3.5 flex items-center gap-3 ${habit.isPaused ? 'opacity-60' : ''}`}>
      {/* Icon */}
      <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0"
        style={{ backgroundColor: habit.color ? `${habit.color}20` : '#6366f120' }}>
        {habit.icon || '⚡'}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="font-semibold truncate">{habit.title}</p>
          {habit.isPaused && <span className="text-[10px] bg-yellow-100 text-yellow-700 dark:bg-yellow-950/50 dark:text-yellow-300 px-1.5 py-0.5 rounded-full shrink-0">Paused</span>}
        </div>
        <div className="flex items-center gap-3 mt-0.5">
          <span className="text-xs text-muted-foreground capitalize">{habit.frequencyType.toLowerCase()}</span>
          <div className="flex items-center gap-1 text-xs text-orange-500">
            <Flame className="w-3 h-3" />
            <span>{habit.currentStreak} streak</span>
          </div>
        </div>
      </div>

      {/* Actions — always visible */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* Pause / Resume */}
        {habit.isPaused ? (
          <button onClick={onResume} className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center">
            <PlayCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
          </button>
        ) : (
          <button onClick={onPause} className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
            <PauseCircle className="w-4 h-4 text-muted-foreground" />
          </button>
        )}

        {/* Edit */}
        {!confirmDelete && (
          <button onClick={() => setEditing(true)} className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
            <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        )}

        {/* Delete with confirm */}
        {confirmDelete ? (
          <>
            <button onClick={onDelete} className="px-2.5 h-8 rounded-lg bg-destructive text-destructive-foreground text-xs font-bold">Del</button>
            <button onClick={() => setConfirmDelete(false)} className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
              <X className="w-3.5 h-3.5" />
            </button>
          </>
        ) : (
          <button onClick={() => setConfirmDelete(true)} className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center">
            <Trash2 className="w-3.5 h-3.5 text-destructive" />
          </button>
        )}

        {/* Complete toggle */}
        {habit.scheduledToday && !habit.isPaused && (
          <button onClick={onToggle}
            className={`w-9 h-9 rounded-full border-2 flex items-center justify-center transition-all ${habit.completedToday ? 'bg-primary border-primary text-primary-foreground' : 'border-border'}`}>
            {habit.completedToday && <CheckCircle2 className="w-4 h-4" />}
          </button>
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
          <Input value={icon} onChange={e => setIcon(e.target.value)} className="w-14 text-center text-xl" maxLength={2} />
          <Input autoFocus placeholder="Habit name…" value={title} onChange={e => setTitle(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && title && create.mutate({ title, frequencyType: frequency, icon })} className="flex-1" />
        </div>
        <div className="flex gap-1 flex-wrap">
          {FREQUENCIES.map(f => (
            <button key={f} onClick={() => setFrequency(f)}
              className={`text-xs px-2.5 py-1 rounded-full border transition-all capitalize ${frequency === f ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
              {f.toLowerCase()}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={() => title && create.mutate({ title, frequencyType: frequency, icon })} disabled={!title || create.isPending}>
            Create
          </Button>
          <Button size="sm" variant="ghost" onClick={onDone}>Cancel</Button>
        </div>
      </CardContent>
    </Card>
  )
}
