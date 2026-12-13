export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
export type TaskStatus = 'PENDING' | 'COMPLETED' | 'ARCHIVED'
export type FrequencyType = 'DAILY' | 'WEEKDAYS' | 'WEEKENDS' | 'CUSTOM' | 'WEEKLY'
export type EventType = 'EVENT' | 'EXAM' | 'DEADLINE' | 'REMINDER'
export type ReminderStatus = 'PENDING' | 'SENT' | 'SNOOZED' | 'DISMISSED'
export type EmailProvider = 'GMAIL' | 'OUTLOOK' | 'YAHOO' | 'IMAP'
export type EmailCategory = 'INBOX' | 'NEWSLETTER' | 'NOTIFICATION' | 'ACTION_REQUIRED' | 'MEETING' | 'INVOICE' | 'OTHER'

export interface Task {
  id: string
  title: string
  description?: string
  priority: Priority
  category?: string
  scheduledDate?: string
  dueDate?: string
  status: TaskStatus
  carryForward: boolean
  overdue: boolean
  completedAt?: string
  createdAt: string
  updatedAt: string
}

export interface Habit {
  id: string
  title: string
  description?: string
  icon?: string
  color?: string
  frequencyType: FrequencyType
  recurrenceRule?: Record<string, unknown>
  isActive: boolean
  isPaused: boolean
  completedToday: boolean
  scheduledToday: boolean
  currentStreak: number
  createdAt: string
}

export interface HabitStats {
  habitId: string
  title: string
  totalCompletions: number
  currentStreak: number
  longestStreak: number
  completionDates: string[]
}

export interface CalendarEvent {
  id: string
  title: string
  description?: string
  startTime: string
  endTime?: string
  allDay: boolean
  eventType: EventType
  color?: string
  location?: string
  createdAt: string
}

export interface Reminder {
  id: string
  title: string
  description?: string
  remindAt: string
  status: ReminderStatus
  isRecurring: boolean
  recurrenceRule?: string
  taskId?: string
  snoozedUntil?: string
  createdAt: string
}

export interface UserProfile {
  id: string
  email: string
  fullName?: string
  avatarUrl?: string
  timezone: string
  theme: string
  createdAt: string
}

export interface DashboardData {
  greeting: string
  formattedDate: string
  totalTasksToday: number
  completedTasksToday: number
  completionPercentage: number
  pendingTasks: Task[]
  overdueTasks: Task[]
  habitsToday: Habit[]
  actionableEmailCount: number
}

export interface AnalyticsData {
  completedTasks: number
  pendingTasks: number
  overdueTasks: number
  dailyData: { date: string; completed: number }[]
}

export interface EmailAccount {
  id: string
  displayName: string
  emailAddress: string
  provider: EmailProvider
  isActive: boolean
  lastFetchedAt?: string
  fetchError?: string
  createdAt: string
}

export interface Note {
  id: string
  title: string
  content?: string
  color?: string
  pinned: boolean
  tag?: string
  createdAt: string
  updatedAt: string
}

export interface EmailItem {
  id: string
  accountId: string
  subject: string
  sender: string
  senderName?: string
  preview?: string
  receivedAt: string
  isRead: boolean
  needsAction: boolean
  actionReason?: string
  category: EmailCategory
  taskCreated: boolean
  taskId?: string
}
