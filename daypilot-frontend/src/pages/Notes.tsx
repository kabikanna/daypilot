import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pin, Trash2, X, Search, Tag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { notesApi } from '@/services/api'
import { toast } from '@/hooks/use-toast'
import type { Note } from '@/types'

const NOTE_COLORS = [
  { value: 'default', bg: 'bg-card', border: 'border-border' },
  { value: 'yellow',  bg: 'bg-yellow-50 dark:bg-yellow-950/30', border: 'border-yellow-200 dark:border-yellow-800' },
  { value: 'blue',    bg: 'bg-blue-50 dark:bg-blue-950/30',   border: 'border-blue-200 dark:border-blue-800' },
  { value: 'green',   bg: 'bg-green-50 dark:bg-green-950/30', border: 'border-green-200 dark:border-green-800' },
  { value: 'pink',    bg: 'bg-pink-50 dark:bg-pink-950/30',   border: 'border-pink-200 dark:border-pink-800' },
  { value: 'purple',  bg: 'bg-purple-50 dark:bg-purple-950/30', border: 'border-purple-200 dark:border-purple-800' },
]

function colorClass(color?: string) {
  const c = NOTE_COLORS.find(n => n.value === color) ?? NOTE_COLORS[0]
  return `${c.bg} ${c.border}`
}

function NoteCard({ note, onDelete, onPin, onEdit }: {
  note: Note
  onDelete: (id: string) => void
  onPin: (note: Note) => void
  onEdit: (note: Note) => void
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`relative group rounded-xl border p-4 cursor-pointer transition-shadow hover:shadow-md ${colorClass(note.color)}`}
      onClick={() => onEdit(note)}
    >
      {note.pinned && (
        <Pin className="absolute top-3 right-3 w-3.5 h-3.5 text-primary fill-primary" />
      )}
      <h3 className="font-semibold text-sm mb-2 pr-6 line-clamp-2">{note.title}</h3>
      {note.content && (
        <p className="text-xs text-muted-foreground line-clamp-4 whitespace-pre-wrap">{note.content}</p>
      )}
      {note.tag && (
        <span className="inline-flex items-center gap-1 mt-2 text-xs text-muted-foreground">
          <Tag className="w-3 h-3" />{note.tag}
        </span>
      )}
      <div className="absolute bottom-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={e => { e.stopPropagation(); onPin(note) }}
          className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10"
          title={note.pinned ? 'Unpin' : 'Pin'}
        >
          <Pin className={`w-3.5 h-3.5 ${note.pinned ? 'fill-primary text-primary' : 'text-muted-foreground'}`} />
        </button>
        <button
          onClick={e => { e.stopPropagation(); onDelete(note.id) }}
          className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30"
          title="Delete"
        >
          <Trash2 className="w-3.5 h-3.5 text-muted-foreground hover:text-red-500" />
        </button>
      </div>
    </motion.div>
  )
}

function NoteEditor({ note, onClose, onSave }: {
  note: Partial<Note> | null
  onClose: () => void
  onSave: (data: Partial<Note> & { title: string }) => void
}) {
  const [title, setTitle] = useState(note?.title ?? '')
  const [content, setContent] = useState(note?.content ?? '')
  const [color, setColor] = useState(note?.color ?? 'default')
  const [tag, setTag] = useState(note?.tag ?? '')
  const [pinned, setPinned] = useState(note?.pinned ?? false)

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`w-full max-w-lg rounded-2xl border shadow-xl p-6 space-y-4 max-h-[85vh] overflow-y-auto ${colorClass(color)}`}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <input
            autoFocus
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Title"
            className="flex-1 bg-transparent font-semibold text-lg outline-none placeholder:text-muted-foreground/50"
          />
          <button onClick={onClose} className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="Take a note…"
          rows={6}
          className="w-full bg-transparent text-base md:text-sm outline-none resize-none placeholder:text-muted-foreground/50"
        />

        {/* Color picker */}
        <div className="flex items-center gap-2">
          {NOTE_COLORS.map(c => (
            <button
              key={c.value}
              onClick={() => setColor(c.value)}
              className={`w-6 h-6 rounded-full border-2 ${c.bg} ${color === c.value ? 'ring-2 ring-primary ring-offset-1' : 'border-border'}`}
              title={c.value}
            />
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Input
            value={tag}
            onChange={e => setTag(e.target.value)}
            placeholder="Tag (optional)"
            className="h-8 text-sm"
          />
          <button
            onClick={() => setPinned(!pinned)}
            className={`p-1.5 rounded border ${pinned ? 'bg-primary/10 border-primary text-primary' : 'border-border text-muted-foreground'}`}
            title={pinned ? 'Unpin' : 'Pin'}
          >
            <Pin className="w-4 h-4" />
          </button>
        </div>

        <Button
          className="w-full"
          disabled={!title.trim()}
          onClick={() => onSave({ title: title.trim(), content: content.trim() || undefined, color, tag: tag.trim() || undefined, pinned })}
        >
          Save
        </Button>
      </motion.div>
    </div>
  )
}

export default function Notes() {
  const qc = useQueryClient()
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<Partial<Note> | null | false>(false)

  const { data: notes = [], isLoading } = useQuery({ queryKey: ['notes'], queryFn: notesApi.getAll })

  const createMutation = useMutation({
    mutationFn: notesApi.create,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['notes'] }); setEditing(false) },
    onError: () => toast({ title: 'Failed to save note', variant: 'destructive' }),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof notesApi.update>[1] }) => notesApi.update(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['notes'] }); setEditing(false) },
    onError: () => toast({ title: 'Failed to update note', variant: 'destructive' }),
  })

  const deleteMutation = useMutation({
    mutationFn: notesApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notes'] }),
  })

  const handleSave = (data: Partial<Note> & { title: string }) => {
    if (editing && 'id' in editing && editing.id) {
      updateMutation.mutate({ id: editing.id, data })
    } else {
      createMutation.mutate(data as Parameters<typeof notesApi.create>[0])
    }
  }

  const handlePin = (note: Note) => {
    updateMutation.mutate({ id: note.id, data: { pinned: !note.pinned } })
  }

  const filtered = notes.filter(n =>
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.content?.toLowerCase().includes(search.toLowerCase()) ||
    n.tag?.toLowerCase().includes(search.toLowerCase())
  )

  const pinned = filtered.filter(n => n.pinned)
  const unpinned = filtered.filter(n => !n.pinned)

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-5 pt-5 pb-4">
        <div className="flex items-center justify-between mb-3 max-w-5xl mx-auto">
          <h1 className="text-lg font-bold">Notes</h1>
          <button onClick={() => setEditing({})}
            className="flex items-center gap-1.5 bg-primary text-primary-foreground px-4 py-2 rounded-full text-sm font-medium">
            <Plus className="w-4 h-4" /> New Note
          </button>
        </div>
        <div className="relative max-w-5xl mx-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search notes…"
            className="pl-9"
          />
        </div>
      </div>

    <div className="p-5 pb-28 lg:pb-6 max-w-5xl mx-auto space-y-6">

      {isLoading ? (
        <div className="text-center py-16 text-muted-foreground">Loading…</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <p className="text-4xl mb-3">📝</p>
          <p>{search ? 'No notes match your search' : 'No notes yet — create one!'}</p>
        </div>
      ) : (
        <div className="space-y-6">
          {pinned.length > 0 && (
            <section>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Pinned</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <AnimatePresence>
                  {pinned.map(n => (
                    <NoteCard key={n.id} note={n} onDelete={id => deleteMutation.mutate(id)} onPin={handlePin} onEdit={n => setEditing(n)} />
                  ))}
                </AnimatePresence>
              </div>
            </section>
          )}
          {unpinned.length > 0 && (
            <section>
              {pinned.length > 0 && <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">Others</p>}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <AnimatePresence>
                  {unpinned.map(n => (
                    <NoteCard key={n.id} note={n} onDelete={id => deleteMutation.mutate(id)} onPin={handlePin} onEdit={n => setEditing(n)} />
                  ))}
                </AnimatePresence>
              </div>
            </section>
          )}
        </div>
      )}

      <AnimatePresence>
        {editing !== false && (
          <NoteEditor
            note={editing}
            onClose={() => setEditing(false)}
            onSave={handleSave}
          />
        )}
      </AnimatePresence>
    </div>
    </div>
  )
}
