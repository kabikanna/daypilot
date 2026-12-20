import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, CheckCircle2, Circle, Trash2, ChevronDown, AlertCircle, Pencil, Check, X, ChevronRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { tasksApi, taskItemsApi } from '@/services/api'
import { priorityBadge, formatDate } from '@/lib/utils'
import { toast } from '@/hooks/use-toast'
import type { Task, Priority } from '@/types'

export default function Tasks() {
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [tab, setTab] = useState<'today' | 'all' | 'completed' | 'overdue'>('today')

  const { data: todayTasks } = useQuery({ queryKey: ['tasks', 'today'], queryFn: tasksApi.getToday })
  const { data: allTasks } = useQuery({ queryKey: ['tasks', 'all'], queryFn: tasksApi.getAll })
  const { data: completedTasks } = useQuery({ queryKey: ['tasks', 'completed'], queryFn: tasksApi.getCompleted })
  const { data: overdueTasks } = useQuery({ queryKey: ['tasks', 'overdue'], queryFn: tasksApi.getOverdue })

  const complete = useMutation({
    mutationFn: tasksApi.complete,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tasks'] }); qc.invalidateQueries({ queryKey: ['dashboard'] }) },
  })

  const del = useMutation({
    mutationFn: tasksApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  })

  const tasks = tab === 'today' ? todayTasks : tab === 'all' ? allTasks : tab === 'completed' ? completedTasks : overdueTasks

  return (
    <div className="pb-28 lg:pb-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="px-5 pt-6 pb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Tasks</h1>
        <Button onClick={() => setShowForm(true)} size="sm" className="rounded-xl h-9 px-4 gap-1.5">
          <Plus className="w-4 h-4" /> Add
        </Button>
      </div>

      {/* Quick Add Form */}
      <div className="px-4">
        <AnimatePresence>
          {showForm && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mb-4">
              <QuickAddTask onDone={() => { setShowForm(false); qc.invalidateQueries({ queryKey: ['tasks'] }) }} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Tabs - scrollable on mobile */}
      <div className="px-4 mb-4">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {(['today', 'all', 'overdue', 'completed'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all capitalize whitespace-nowrap ${
                tab === t
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              {t}
              {t === 'overdue' && overdueTasks?.length ? (
                <span className={`ml-1.5 text-xs rounded-full px-1.5 py-0.5 ${tab === t ? 'bg-white/20' : 'bg-red-500 text-white'}`}>{overdueTasks.length}</span>
              ) : null}
            </button>
          ))}
        </div>
      </div>

      {/* Task list */}
      <div className="px-4 space-y-2 pb-4">
        {!tasks?.length ? (
          <div className="text-center py-16 text-muted-foreground">
            <div className="text-5xl mb-3">📋</div>
            <p className="font-medium">No tasks here</p>
          </div>
        ) : (
          tasks.map(task => (
            <motion.div
              key={task.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <TaskCard
                task={task}
                onComplete={() => complete.mutate(task.id)}
                onDelete={() => del.mutate(task.id)}
              />
            </motion.div>
          ))
        )}
      </div>
    </div>
  )
}

function TaskCard({ task, onComplete, onDelete }: { task: Task; onComplete: () => void; onDelete: () => void }) {
  const qc = useQueryClient()
  const [editing, setEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(task.title)
  const [showItems, setShowItems] = useState(false)
  const [newItemText, setNewItemText] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const { data: items = [] } = useQuery({
    queryKey: ['task-items', task.id],
    queryFn: () => taskItemsApi.getAll(task.id),
    enabled: showItems,
  })

  const updateTask = useMutation({
    mutationFn: (title: string) => tasksApi.update(task.id, { title }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tasks'] }); setEditing(false) },
  })

  const addItem = useMutation({
    mutationFn: (title: string) => taskItemsApi.add(task.id, title),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['task-items', task.id] }); setNewItemText('') },
  })

  const toggleItem = useMutation({
    mutationFn: (itemId: string) => taskItemsApi.toggle(task.id, itemId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['task-items', task.id] }),
  })

  const deleteItem = useMutation({
    mutationFn: (itemId: string) => taskItemsApi.delete(task.id, itemId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['task-items', task.id] }),
  })

  return (
    <Card className={`group ${task.overdue ? 'border-red-200 dark:border-red-900/50' : ''}`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <button onClick={onComplete} disabled={task.status === 'COMPLETED'} className="mt-0.5 shrink-0">
            {task.status === 'COMPLETED'
              ? <CheckCircle2 className="w-5 h-5 text-primary" />
              : <Circle className="w-5 h-5 text-muted-foreground hover:text-primary transition-colors" />
            }
          </button>

          <div className="flex-1 min-w-0">
            {editing ? (
              <div className="flex items-center gap-2">
                <input
                  autoFocus
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') updateTask.mutate(editTitle)
                    if (e.key === 'Escape') { setEditing(false); setEditTitle(task.title) }
                  }}
                  className="flex-1 text-base font-medium bg-transparent border-b border-primary outline-none"
                />
                <button onClick={() => updateTask.mutate(editTitle)} className="text-primary"><Check className="w-4 h-4" /></button>
                <button onClick={() => { setEditing(false); setEditTitle(task.title) }} className="text-muted-foreground"><X className="w-4 h-4" /></button>
              </div>
            ) : (
              <p className={`font-medium ${task.status === 'COMPLETED' ? 'line-through text-muted-foreground' : ''}`}>
                {task.title}
              </p>
            )}
            {task.description && !editing && (
              <p className="text-sm text-muted-foreground mt-0.5 truncate">{task.description}</p>
            )}
            <div className="flex flex-wrap gap-2 mt-2">
              <span className={`text-xs px-2 py-0.5 rounded-full ${priorityBadge(task.priority)}`}>
                {task.priority.toLowerCase()}
              </span>
              {task.category && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{task.category}</span>
              )}
              {task.dueDate && (
                <span className={`text-xs ${task.overdue ? 'text-red-500' : 'text-muted-foreground'}`}>
                  {task.overdue && <AlertCircle className="w-3 h-3 inline mr-1" />}
                  {formatDate(task.dueDate)}
                </span>
              )}
              {task.carryForward && task.scheduledDate && (
                <span className="text-xs text-blue-500">↻ carry-forward</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button onClick={() => { setShowItems(s => !s) }} className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground">
              <ChevronRight className={`w-4 h-4 transition-transform ${showItems ? 'rotate-90' : ''}`} />
            </button>
            {!editing && !confirmDelete && (
              <button onClick={() => setEditing(true)} className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground">
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
            {confirmDelete ? (
              <>
                <button onClick={onDelete} className="px-2.5 h-8 rounded-lg bg-destructive text-destructive-foreground text-xs font-bold">Del</button>
                <button onClick={() => setConfirmDelete(false)} className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                  <X className="w-3.5 h-3.5" />
                </button>
              </>
            ) : (
              <button onClick={() => setConfirmDelete(true)} className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Sub-tasks */}
        {showItems && (
          <div className="mt-3 ml-8 space-y-1.5 border-t border-border pt-3">
            {items.map(item => (
              <div key={item.id} className="flex items-center gap-2 group/item">
                <button onClick={() => toggleItem.mutate(item.id)} className="shrink-0">
                  {item.completed
                    ? <CheckCircle2 className="w-4 h-4 text-primary" />
                    : <Circle className="w-4 h-4 text-muted-foreground hover:text-primary" />
                  }
                </button>
                <span className={`text-sm flex-1 ${item.completed ? 'line-through text-muted-foreground' : ''}`}>{item.title}</span>
                <button onClick={() => deleteItem.mutate(item.id)}
                  className="w-6 h-6 rounded flex items-center justify-center text-muted-foreground active:text-destructive shrink-0">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <div className="flex items-center gap-2 mt-2">
              <input
                value={newItemText}
                onChange={e => setNewItemText(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && newItemText.trim()) addItem.mutate(newItemText.trim()) }}
                placeholder="Add sub-task…"
                className="flex-1 text-sm bg-transparent border-b border-border outline-none py-0.5 placeholder:text-muted-foreground/50 focus:border-primary"
              />
              {newItemText && (
                <button onClick={() => addItem.mutate(newItemText.trim())} className="text-primary text-xs">Add</button>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function QuickAddTask({ onDone }: { onDone: () => void }) {
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<Priority>('MEDIUM')
  const [dueDate, setDueDate] = useState('')

  const create = useMutation({
    mutationFn: tasksApi.create,
    onSuccess: () => { toast({ title: 'Task created' }); onDone() },
    onError: (e: any) => toast({ title: 'Failed', description: e.message, variant: 'destructive' }),
  })

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <Input
          autoFocus
          placeholder="Task title…"
          value={title}
          onChange={e => setTitle(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && title && create.mutate({ title, priority, dueDate: dueDate || undefined })}
        />
        <div className="flex gap-2 flex-wrap">
          {(['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as Priority[]).map(p => (
            <button
              key={p}
              onClick={() => setPriority(p)}
              className={`text-xs px-2 py-1 rounded-full border transition-all ${
                priority === p ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'
              }`}
            >
              {p.toLowerCase()}
            </button>
          ))}
          <input
            type="date"
            value={dueDate}
            onChange={e => setDueDate(e.target.value)}
            className="text-xs px-2 py-1 rounded-md border border-border bg-background text-muted-foreground"
          />
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={() => title && create.mutate({ title, priority, dueDate: dueDate || undefined })} disabled={!title || create.isPending}>
            Add
          </Button>
          <Button size="sm" variant="ghost" onClick={onDone}>Cancel</Button>
        </div>
      </CardContent>
    </Card>
  )
}
