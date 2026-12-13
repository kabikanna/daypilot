import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, CheckSquare, StickyNote, Flame } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { tasksApi, notesApi, habitsApi } from '@/services/api'
import { toast } from '@/hooks/use-toast'

type Mode = 'task' | 'note' | 'habit'

export default function QuickCapture() {
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<Mode>('task')
  const [text, setText] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const qc = useQueryClient()

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setOpen(o => !o)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50)
    else setText('')
  }, [open])

  const createTask = useMutation({
    mutationFn: () => tasksApi.create({ title: text, priority: 'MEDIUM' }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tasks'] }); toast({ title: '✅ Task added' }); setOpen(false) },
  })

  const createNote = useMutation({
    mutationFn: () => notesApi.create({ title: text }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['notes'] }); toast({ title: '📝 Note saved' }); setOpen(false) },
  })

  const createHabit = useMutation({
    mutationFn: () => habitsApi.create({ title: text, frequencyType: 'DAILY' }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['habits'] }); toast({ title: '🔥 Habit created' }); setOpen(false) },
  })

  const handleSubmit = () => {
    if (!text.trim()) return
    if (mode === 'task') createTask.mutate()
    else if (mode === 'note') createNote.mutate()
    else createHabit.mutate()
  }

  const isPending = createTask.isPending || createNote.isPending || createHabit.isPending

  const modes: { id: Mode; label: string; icon: React.ReactNode; placeholder: string }[] = [
    { id: 'task', label: 'Task', icon: <CheckSquare className="w-4 h-4" />, placeholder: 'Add a task…' },
    { id: 'note', label: 'Note', icon: <StickyNote className="w-4 h-4" />, placeholder: 'Write a note…' },
    { id: 'habit', label: 'Habit', icon: <Flame className="w-4 h-4" />, placeholder: 'New habit…' },
  ]

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(true)}
        title="Quick capture (Ctrl+K)"
        className="fixed bottom-20 right-5 lg:bottom-6 lg:right-6 z-40 w-12 h-12 rounded-full bg-primary text-primary-foreground shadow-lg hover:scale-105 active:scale-95 transition-transform flex items-center justify-center text-2xl font-light"
      >
        +
      </button>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4" onClick={() => setOpen(false)}>
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="w-full max-w-lg bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* Mode tabs */}
              <div className="flex border-b border-border">
                {modes.map(m => (
                  <button
                    key={m.id}
                    onClick={() => setMode(m.id)}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${
                      mode === m.id
                        ? 'text-primary border-b-2 border-primary'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {m.icon} {m.label}
                  </button>
                ))}
                <button onClick={() => setOpen(false)} className="px-4 text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Input */}
              <div className="p-4">
                <input
                  ref={inputRef}
                  value={text}
                  onChange={e => setText(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit() } }}
                  placeholder={modes.find(m => m.id === mode)?.placeholder}
                  className="w-full text-base bg-transparent outline-none placeholder:text-muted-foreground/50"
                />
              </div>

              <div className="px-4 pb-4 flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Press Enter to save · Esc to close</span>
                <button
                  onClick={handleSubmit}
                  disabled={!text.trim() || isPending}
                  className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50"
                >
                  {isPending ? 'Saving…' : 'Save'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
