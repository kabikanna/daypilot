import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, addMonths, subMonths } from 'date-fns'
import { ChevronLeft, ChevronRight, Plus, Pencil, Trash2, X, Check } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { calendarApi, tasksApi, habitsApi } from '@/services/api'
import { cn, formatDateTime } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'

export default function Calendar() {
  const qc = useQueryClient()
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [showForm, setShowForm] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [editingEventId, setEditingEventId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const start = startOfMonth(currentMonth)
  const end = endOfMonth(currentMonth)

  const { data: calData } = useQuery({
    queryKey: ['calendar', format(start, 'yyyy-MM'), format(end, 'yyyy-MM')],
    queryFn: () => calendarApi.get(format(start, 'yyyy-MM-dd'), format(end, 'yyyy-MM-dd')),
  })
  const { data: allTasks = [] } = useQuery({ queryKey: ['tasks', 'all'], queryFn: tasksApi.getAll })
  const { data: habits = [] } = useQuery({ queryKey: ['habits'], queryFn: habitsApi.getAll })

  const days = eachDayOfInterval({ start, end })

  const eventsByDay = (date: Date) =>
    calData?.events.filter(e => isSameDay(new Date(e.startTime), date)) ?? []

  const tasksByDay = (date: Date) =>
    allTasks.filter(t => t.scheduledDate && isSameDay(new Date(t.scheduledDate), date) && t.status !== 'COMPLETED')

  const dayOfWeekHabits = (date: Date) => {
    const dow = date.getDay()
    const isWeekend = dow === 0 || dow === 6
    return habits.filter(h => h.isActive && !h.isPaused && (
      h.frequencyType === 'DAILY' ||
      (h.frequencyType === 'WEEKDAYS' && !isWeekend) ||
      (h.frequencyType === 'WEEKENDS' && isWeekend)
    ))
  }

  const deleteEvent = useMutation({
    mutationFn: calendarApi.deleteEvent,
    onSuccess: () => { setConfirmDeleteId(null); qc.invalidateQueries({ queryKey: ['calendar'] }) },
  })

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-5 pt-5 pb-4 flex items-center justify-between">
        <h1 className="text-lg font-bold">Calendar</h1>
        <button onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 bg-primary text-primary-foreground px-4 py-2 rounded-full text-sm font-medium">
          <Plus className="w-4 h-4" /> Add Event
        </button>
      </div>

    <div className="p-5 pb-28 lg:pb-6 max-w-4xl mx-auto space-y-5">
      {showForm && (
        <AddEventForm
          onDone={() => { setShowForm(false); qc.invalidateQueries({ queryKey: ['calendar'] }) }}
        />
      )}

      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle>{format(currentMonth, 'MMMM yyyy')}</CardTitle>
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" onClick={() => setCurrentMonth(d => subMonths(d, 1))}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => setCurrentMonth(new Date())}>
                Today
              </Button>
              <Button variant="ghost" size="icon" onClick={() => setCurrentMonth(d => addMonths(d, 1))}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Day headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <div key={d} className="text-xs text-center text-muted-foreground font-medium py-1">{d}</div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1">
            {/* Empty cells for first week */}
            {Array.from({ length: start.getDay() }).map((_, i) => (
              <div key={`empty-${i}`} className="h-20" />
            ))}

            {days.map(day => {
              const events = eventsByDay(day)
              const dayTasks = tasksByDay(day)
              const dayHabits = dayOfWeekHabits(day)
              const today = isToday(day)
              const selected = selectedDate && isSameDay(day, selectedDate)
              const totalDots = events.length + dayTasks.length + (dayHabits.length > 0 ? 1 : 0)

              return (
                <div
                  key={day.toISOString()}
                  onClick={() => setSelectedDate(day)}
                  className={cn(
                    'h-20 p-1 rounded-lg border cursor-pointer transition-colors overflow-hidden',
                    today ? 'border-primary bg-primary/5' : 'border-transparent hover:bg-accent',
                    selected ? 'ring-2 ring-primary' : ''
                  )}
                >
                  <span className={cn(
                    'text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full',
                    today ? 'bg-primary text-primary-foreground' : ''
                  )}>
                    {format(day, 'd')}
                  </span>
                  <div className="mt-0.5 space-y-0.5">
                    {events.slice(0, 1).map(e => (
                      <div key={e.id} className="text-xs truncate px-1 rounded bg-primary/20">{e.title}</div>
                    ))}
                    {dayTasks.slice(0, 1).map(t => (
                      <div key={t.id} className="text-xs truncate px-1 rounded bg-yellow-500/20">✓ {t.title}</div>
                    ))}
                    {dayHabits.length > 0 && (
                      <div className="text-xs truncate px-1 rounded bg-orange-500/20">🔥 {dayHabits.length} habit{dayHabits.length > 1 ? 's' : ''}</div>
                    )}
                    {totalDots > 2 && (
                      <div className="text-xs text-muted-foreground px-1">+{totalDots - 2} more</div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Selected day detail */}
      {selectedDate && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{format(selectedDate, 'MMMM d, yyyy')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Events */}
            {eventsByDay(selectedDate).length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">Events</p>
                <div className="space-y-2">
                  {eventsByDay(selectedDate).map(e => (
                    <div key={e.id}>
                      {editingEventId === e.id ? (
                        <EditEventForm
                          event={e}
                          onDone={() => { setEditingEventId(null); qc.invalidateQueries({ queryKey: ['calendar'] }) }}
                          onCancel={() => setEditingEventId(null)}
                        />
                      ) : (
                        <div className="flex items-start gap-3 p-3 rounded-lg bg-accent/50">
                          <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: e.color || 'hsl(var(--primary))' }} />
                          <div className="flex-1">
                            <p className="text-sm font-medium">{e.title}</p>
                            <p className="text-xs text-muted-foreground">{formatDateTime(e.startTime)}</p>
                            {e.location && <p className="text-xs text-muted-foreground">📍 {e.location}</p>}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {confirmDeleteId === e.id ? (
                              <>
                                <button onClick={() => deleteEvent.mutate(e.id)}
                                  className="w-7 h-7 rounded-lg bg-destructive/10 text-destructive flex items-center justify-center">
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button onClick={() => setConfirmDeleteId(null)}
                                  className="w-7 h-7 rounded-lg bg-muted text-muted-foreground flex items-center justify-center">
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </>
                            ) : (
                              <>
                                <button onClick={() => setEditingEventId(e.id)}
                                  className="w-7 h-7 rounded-lg bg-muted text-muted-foreground flex items-center justify-center">
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button onClick={() => setConfirmDeleteId(e.id)}
                                  className="w-7 h-7 rounded-lg bg-muted text-muted-foreground flex items-center justify-center">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {/* Tasks */}
            {tasksByDay(selectedDate).length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">Tasks</p>
                <div className="space-y-1">
                  {tasksByDay(selectedDate).map(t => (
                    <div key={t.id} className="flex items-center gap-2 p-2 rounded-lg bg-yellow-50 dark:bg-yellow-950/20">
                      <span className="text-xs">✓</span>
                      <span className="text-sm">{t.title}</span>
                      <span className={`ml-auto text-xs px-1.5 py-0.5 rounded-full ${t.priority === 'URGENT' ? 'bg-red-100 text-red-700' : 'bg-muted text-muted-foreground'}`}>
                        {t.priority.toLowerCase()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {/* Habits */}
            {dayOfWeekHabits(selectedDate).length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">Habits</p>
                <div className="space-y-1">
                  {dayOfWeekHabits(selectedDate).map(h => (
                    <div key={h.id} className="flex items-center gap-2 p-2 rounded-lg bg-orange-50 dark:bg-orange-950/20">
                      <span>{h.icon || '🔥'}</span>
                      <span className="text-sm">{h.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {eventsByDay(selectedDate).length === 0 && tasksByDay(selectedDate).length === 0 && dayOfWeekHabits(selectedDate).length === 0 && (
              <p className="text-muted-foreground text-sm">Nothing scheduled this day</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
    </div>
  )
}

function EditEventForm({ event, onDone, onCancel }: { event: any; onDone: () => void; onCancel: () => void }) {
  const toLocalInput = (iso: string) => {
    const d = new Date(iso)
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
  }
  const [title, setTitle] = useState(event.title)
  const [startTime, setStartTime] = useState(toLocalInput(event.startTime))
  const [endTime, setEndTime] = useState(event.endTime ? toLocalInput(event.endTime) : '')
  const [color, setColor] = useState(event.color || '#6366f1')

  const update = useMutation({
    mutationFn: (data: any) => calendarApi.updateEvent(event.id, data),
    onSuccess: () => { toast({ title: 'Event updated' }); onDone() },
    onError: (e: any) => toast({ title: 'Failed', description: e.message, variant: 'destructive' }),
  })

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label>Event Title</Label>
            <Input autoFocus value={title} onChange={e => setTitle(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Color</Label>
            <div className="flex gap-2">
              {['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#3b82f6'].map(c => (
                <button key={c} onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-full border-2 transition-all ${color === c ? 'border-foreground scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c }} />
              ))}
            </div>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label>Start Time</Label>
            <Input type="datetime-local" value={startTime} onChange={e => setStartTime(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>End Time</Label>
            <Input type="datetime-local" value={endTime} onChange={e => setEndTime(e.target.value)} />
          </div>
        </div>
        <div className="flex gap-2">
          <Button size="sm"
            onClick={() => title && startTime && update.mutate({
              title,
              startTime: new Date(startTime).toISOString(),
              endTime: endTime ? new Date(endTime).toISOString() : undefined,
              color,
            })}
            disabled={!title || !startTime || update.isPending}>
            {update.isPending ? 'Saving…' : 'Save'}
          </Button>
          <Button size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>
        </div>
      </CardContent>
    </Card>
  )
}

function AddEventForm({ onDone }: { onDone: () => void }) {
  const [title, setTitle] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [color, setColor] = useState('#6366f1')

  const create = useMutation({
    mutationFn: calendarApi.createEvent,
    onSuccess: () => { toast({ title: 'Event created' }); onDone() },
    onError: (e: any) => toast({ title: 'Failed', description: e.message, variant: 'destructive' }),
  })

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label>Event Title</Label>
            <Input autoFocus placeholder="Meeting, Exam, Deadline…" value={title} onChange={e => setTitle(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Color</Label>
            <div className="flex gap-2">
              {['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#3b82f6'].map(c => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-full border-2 transition-all ${color === c ? 'border-foreground scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label>Start Time</Label>
            <Input type="datetime-local" value={startTime} onChange={e => setStartTime(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>End Time</Label>
            <Input type="datetime-local" value={endTime} onChange={e => setEndTime(e.target.value)} />
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            onClick={() => title && startTime && create.mutate({
              title,
              startTime: new Date(startTime).toISOString(),
              endTime: endTime ? new Date(endTime).toISOString() : undefined,
              color,
            })}
            disabled={!title || !startTime || create.isPending}
          >
            {create.isPending ? 'Adding…' : 'Add Event'}
          </Button>
          <Button size="sm" variant="ghost" onClick={onDone}>Cancel</Button>
        </div>
      </CardContent>
    </Card>
  )
}
