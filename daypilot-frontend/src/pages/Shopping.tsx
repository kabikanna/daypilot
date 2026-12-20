import { useState, useEffect } from 'react'
import { Plus, Check, Trash2, X, ShoppingCart } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { toast } from '@/hooks/use-toast'

interface ShopItem { id: string; text: string; done: boolean; addedAt: number }

const KEY = 'daypilot-shopping'

function load(): ShopItem[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') }
  catch { return [] }
}

const CATEGORIES = ['🛒 Groceries', '💊 Pharmacy', '🏠 Home', '👕 Clothes', '📦 Other']

export default function Shopping() {
  const [items, setItems] = useState<ShopItem[]>(load)
  const [text, setText] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(items)) }, [items])

  const add = (val?: string) => {
    const t = (val ?? text).trim()
    if (!t) return
    setItems(prev => [{ id: Date.now().toString(), text: t, done: false, addedAt: Date.now() }, ...prev])
    setText('')
  }

  const toggle = (id: string) => setItems(prev => prev.map(i => i.id === id ? { ...i, done: !i.done } : i))
  const remove = (id: string) => setItems(prev => prev.filter(i => i.id !== id))

  const clearDone = () => {
    setItems(prev => prev.filter(i => !i.done))
    setConfirmClear(false)
    toast({ title: 'Cleared done items' })
  }

  const pending = items.filter(i => !i.done)
  const done    = items.filter(i => i.done)

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-5 pt-5 pb-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold">Shopping List</h1>
          <p className="text-xs text-muted-foreground">
            {pending.length > 0 ? `${pending.length} item${pending.length !== 1 ? 's' : ''} remaining` : 'All done!'}
          </p>
        </div>
        {done.length > 0 && (
          confirmClear ? (
            <div className="flex gap-2">
              <button onClick={clearDone}
                className="text-xs px-3 py-1.5 rounded-full bg-destructive text-destructive-foreground font-medium">
                Clear {done.length}
              </button>
              <button onClick={() => setConfirmClear(false)}
                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button onClick={() => setConfirmClear(true)}
              className="text-xs px-3 py-1.5 rounded-full bg-muted text-muted-foreground font-medium">
              Clear done
            </button>
          )
        )}
      </div>

      <div className="p-5 pb-28 max-w-lg mx-auto space-y-5">

        {/* Add input */}
        <div className="flex gap-2">
          <Input
            placeholder="Add item…"
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && add()}
            className="rounded-xl h-11"
          />
          <button onClick={() => add()} disabled={!text.trim()}
            className="w-11 h-11 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 disabled:opacity-40 active:scale-95 transition-transform">
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {/* Quick add chips */}
        <div>
          <p className="text-xs text-muted-foreground mb-2">Quick categories</p>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(c => (
              <button key={c} onClick={() => add(c)}
                className="text-xs px-3 py-1.5 rounded-full bg-muted text-muted-foreground active:scale-95 transition-transform font-medium">
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Empty state */}
        {items.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-20 h-20 rounded-3xl bg-muted flex items-center justify-center mb-4">
              <ShoppingCart className="w-10 h-10 text-muted-foreground" />
            </div>
            <p className="font-semibold text-lg">List is empty</p>
            <p className="text-sm text-muted-foreground mt-1">Add items or tap a quick category above</p>
          </div>
        )}

        {/* Pending items */}
        {pending.length > 0 && (
          <div className="space-y-2">
            {pending.map(item => (
              <div key={item.id}
                className="bg-card border border-border rounded-2xl px-4 py-3 flex items-center gap-3 active:bg-accent/40 transition-colors">
                <button onClick={() => toggle(item.id)}
                  className="w-6 h-6 rounded-full border-2 border-muted-foreground/40 flex items-center justify-center shrink-0 transition-colors hover:border-primary">
                </button>
                <span className="flex-1 text-sm font-medium">{item.text}</span>
                <button onClick={() => remove(item.id)}
                  className="w-8 h-8 rounded-xl bg-muted flex items-center justify-center shrink-0">
                  <X className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Done items */}
        {done.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground px-1">
              Done ({done.length})
            </p>
            {done.map(item => (
              <div key={item.id}
                className="bg-muted/40 border border-border/50 rounded-2xl px-4 py-3 flex items-center gap-3">
                <button onClick={() => toggle(item.id)}
                  className="w-6 h-6 rounded-full border-2 border-primary bg-primary flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5 text-primary-foreground" />
                </button>
                <span className="flex-1 text-sm text-muted-foreground line-through">{item.text}</span>
                <button onClick={() => remove(item.id)}
                  className="w-8 h-8 rounded-xl bg-muted flex items-center justify-center shrink-0">
                  <X className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
