import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Bell, Plus, Clock, Trash2, CheckCircle2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { remindersApi } from '@/services/api'
import { toast } from '@/hooks/use-toast'
import { formatDateTime } from '@/lib/utils'

export default function Reminders() {
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const { data: reminders, isLoading } = useQuery({ queryKey: ['reminders'], queryFn: remindersApi.getAll })

  const dismiss = useMutation({
    mutationFn: remindersApi.dismiss,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reminders'] }),
  })

  const snooze = useMutation({
    mutationFn: ({ id, minutes }: { id: string; minutes: number }) => remindersApi.snooze(id, minutes),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['reminders'] }); toast({ title: 'Snoozed for 10 minutes' }) },
  })

  const del = useMutation({
    mutationFn: remindersApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reminders'] }),
  })

  const pending = reminders?.filter(r => r.status === 'PENDING' || r.status === 'SNOOZED') ?? []
  const past = reminders?.filter(r => r.status === 'SENT' || r.status === 'DISMISSED') ?? []

  return (
    <div className="p-6 pb-24 lg:pb-6 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Reminders</h1>
        <Button onClick={() => setShowForm(!showForm)} size="sm">
          <Plus className="w-4 h-4 mr-1" /> New Reminder
        </Button>
      </div>

      {showForm && (
        <ReminderForm onDone={() => { setShowForm(false); qc.invalidateQueries({ queryKey: ['reminders'] }) }} />
      )}

      {pending.length === 0 && past.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Bell className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No reminders yet</p>
        </div>
      ) : (
        <>
          {pending.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Upcoming</h2>
              {pending.map(r => (
                <Card key={r.id} className={r.status === 'SNOOZED' ? 'opacity-70' : ''}>
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Bell className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{r.title}</p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                        <Clock className="w-3 h-3" />
                        {r.status === 'SNOOZED' && r.snoozedUntil
                          ? `Snoozed until ${formatDateTime(r.snoozedUntil)}`
                          : formatDateTime(r.remindAt)
                        }
                      </div>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button
                        onClick={() => snooze.mutate({ id: r.id, minutes: 10 })}
                        className="text-xs px-2 py-1 rounded bg-muted text-muted-foreground hover:bg-accent"
                      >
                        +10m
                      </button>
                      <button
                        onClick={() => dismiss.mutate(r.id)}
                        className="text-xs px-2 py-1 rounded bg-muted text-muted-foreground hover:bg-accent"
                      >
                        Done
                      </button>
                      <button onClick={() => del.mutate(r.id)} className="text-muted-foreground hover:text-destructive p-1">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

function ReminderForm({ onDone }: { onDone: () => void }) {
  const [title, setTitle] = useState('')
  const [remindAt, setRemindAt] = useState('')

  const create = useMutation({
    mutationFn: remindersApi.create,
    onSuccess: () => { toast({ title: 'Reminder set' }); onDone() },
    onError: (e: any) => toast({ title: 'Failed', description: e.message, variant: 'destructive' }),
  })

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label>Title</Label>
            <Input autoFocus placeholder="Reminder…" value={title} onChange={e => setTitle(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>When</Label>
            <Input type="datetime-local" value={remindAt} onChange={e => setRemindAt(e.target.value)} />
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            onClick={() => title && remindAt && create.mutate({ title, remindAt: new Date(remindAt).toISOString() })}
            disabled={!title || !remindAt}
          >
            Set Reminder
          </Button>
          <Button size="sm" variant="ghost" onClick={onDone}>Cancel</Button>
        </div>
      </CardContent>
    </Card>
  )
}
