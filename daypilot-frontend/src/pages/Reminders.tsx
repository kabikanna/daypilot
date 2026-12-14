import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Bell, Plus, Clock, Trash2, CheckCircle2, Pencil, X, Check } from 'lucide-react'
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
  const [editingId, setEditingId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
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
    onSuccess: () => { setConfirmDeleteId(null); qc.invalidateQueries({ queryKey: ['reminders'] }) },
  })

  const pending = reminders?.filter(r => r.status === 'PENDING' || r.status === 'SNOOZED') ?? []
  const past = reminders?.filter(r => r.status === 'SENT' || r.status === 'DISMISSED') ?? []

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-5 pt-5 pb-4 flex items-center justify-between">
        <h1 className="text-lg font-bold">Reminders</h1>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1.5 bg-primary text-primary-foreground px-4 py-2 rounded-full text-sm font-medium">
          <Plus className="w-4 h-4" /> New
        </button>
      </div>

      <div className="p-5 pb-28 lg:pb-6 max-w-3xl mx-auto space-y-4">
        {showForm && (
          <ReminderForm onDone={() => { setShowForm(false); qc.invalidateQueries({ queryKey: ['reminders'] }) }} />
        )}

        {pending.length === 0 && past.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 rounded-3xl bg-muted flex items-center justify-center mb-4">
              <Bell className="w-10 h-10 text-muted-foreground" />
            </div>
            <p className="font-semibold text-lg">No reminders yet</p>
            <p className="text-sm text-muted-foreground mt-1">Tap New to set a reminder</p>
          </div>
        ) : (
          <>
            {pending.length > 0 && (
              <div className="space-y-2">
                <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground px-1">Upcoming</h2>
                {pending.map(r => (
                  <div key={r.id}>
                    {editingId === r.id ? (
                      <EditReminderForm
                        reminder={r}
                        onDone={() => { setEditingId(null); qc.invalidateQueries({ queryKey: ['reminders'] }) }}
                        onCancel={() => setEditingId(null)}
                      />
                    ) : (
                      <div className={`bg-card border border-border rounded-2xl px-4 py-3 flex items-center gap-3 ${r.status === 'SNOOZED' ? 'opacity-70' : ''}`}>
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                          <Bell className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm">{r.title}</p>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                            <Clock className="w-3 h-3" />
                            {r.status === 'SNOOZED' && r.snoozedUntil
                              ? `Snoozed until ${formatDateTime(r.snoozedUntil)}`
                              : formatDateTime(r.remindAt)
                            }
                          </div>
                        </div>
                        <div className="flex gap-1.5 shrink-0">
                          <button onClick={() => snooze.mutate({ id: r.id, minutes: 10 })}
                            className="text-xs px-2.5 py-1.5 rounded-lg bg-muted text-muted-foreground font-medium">
                            +10m
                          </button>
                          <button onClick={() => dismiss.mutate(r.id)}
                            className="text-xs px-2.5 py-1.5 rounded-lg bg-primary/10 text-primary font-medium">
                            Done
                          </button>
                          <button onClick={() => setEditingId(r.id)}
                            className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                            <Pencil className="w-4 h-4 text-muted-foreground" />
                          </button>
                          {confirmDeleteId === r.id ? (
                            <>
                              <button onClick={() => del.mutate(r.id)}
                                className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center">
                                <Check className="w-4 h-4 text-destructive" />
                              </button>
                              <button onClick={() => setConfirmDeleteId(null)}
                                className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                                <X className="w-4 h-4 text-muted-foreground" />
                              </button>
                            </>
                          ) : (
                            <button onClick={() => setConfirmDeleteId(r.id)}
                              className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center">
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function EditReminderForm({ reminder, onDone, onCancel }: { reminder: any; onDone: () => void; onCancel: () => void }) {
  const toLocalInput = (iso: string) => {
    const d = new Date(iso)
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
  }
  const [title, setTitle] = useState(reminder.title)
  const [remindAt, setRemindAt] = useState(toLocalInput(reminder.remindAt))

  const update = useMutation({
    mutationFn: (data: { title: string; remindAt: string }) => remindersApi.update(reminder.id, data),
    onSuccess: () => { toast({ title: 'Reminder updated' }); onDone() },
    onError: (e: any) => toast({ title: 'Failed', description: e.message, variant: 'destructive' }),
  })

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label>Title</Label>
            <Input autoFocus value={title} onChange={e => setTitle(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>When</Label>
            <Input type="datetime-local" value={remindAt} onChange={e => setRemindAt(e.target.value)} />
          </div>
        </div>
        <div className="flex gap-2">
          <Button size="sm"
            onClick={() => title && remindAt && update.mutate({ title, remindAt: new Date(remindAt).toISOString() })}
            disabled={!title || !remindAt || update.isPending}>
            {update.isPending ? 'Saving…' : 'Save'}
          </Button>
          <Button size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>
        </div>
      </CardContent>
    </Card>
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
