import { useState, useCallback } from 'react'
import type React from 'react'

interface Toast {
  id: string
  title?: string
  description?: string
  variant?: 'default' | 'destructive'
  action?: React.ReactNode
}

let toastCount = 0

const toastListeners: Array<(toasts: Toast[]) => void> = []
let toastStore: Toast[] = []

function notifyListeners() {
  toastListeners.forEach(listener => listener([...toastStore]))
}

function dismissToast(id: string) {
  toastStore = toastStore.filter(t => t.id !== id)
  notifyListeners()
}

export function toast(options: Omit<Toast, 'id'>) {
  const id = String(++toastCount)
  toastStore = [...toastStore, { ...options, id }]
  notifyListeners()
  setTimeout(() => dismissToast(id), 3500)
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([])

  const subscribe = useCallback(() => {
    toastListeners.push(setToasts)
    setToasts([...toastStore])
    return () => {
      const idx = toastListeners.indexOf(setToasts)
      if (idx > -1) toastListeners.splice(idx, 1)
    }
  }, [])

  useState(subscribe)

  return { toasts, toast, dismiss: dismissToast }
}
