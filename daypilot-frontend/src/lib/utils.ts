import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(date))
}

export function formatDateTime(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(date))
}

export function isOverdue(dueDate: string | null): boolean {
  if (!dueDate) return false
  return new Date(dueDate) < new Date()
}

export function priorityColor(priority: string): string {
  switch (priority) {
    case 'URGENT': return 'text-red-500'
    case 'HIGH':   return 'text-orange-500'
    case 'MEDIUM': return 'text-yellow-500'
    case 'LOW':    return 'text-green-500'
    default:       return 'text-muted-foreground'
  }
}

export function priorityBadge(priority: string): string {
  switch (priority) {
    case 'URGENT': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
    case 'HIGH':   return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
    case 'MEDIUM': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
    case 'LOW':    return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
    default:       return 'bg-muted text-muted-foreground'
  }
}
