export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
export type TaskStatus = 'PENDING' | 'COMPLETED' | 'ARCHIVED'
export type FrequencyType = 'DAILY' | 'WEEKDAYS' | 'WEEKENDS' | 'CUSTOM' | 'WEEKLY'
export type EventType = 'EVENT' | 'EXAM' | 'DEADLINE' | 'REMINDER'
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

export interface BankAccount {
  id: string
  bankName: string
  accountName: string
  accountType: 'SAVINGS' | 'CURRENT' | 'FD' | 'RD'
  lastFourDigits?: string
  balance: number
  isPrimary: boolean
  createdAt: string
  updatedAt: string
}

export interface CreditCard {
  id: string
  bankName: string
  cardName: string
  lastFourDigits?: string
  creditLimit: number
  currentBalance: number
  statementDay?: number
  dueDay?: number
  minimumDue: number
  createdAt: string
  updatedAt: string
}

export interface Loan {
  id: string
  loanType: 'HOME' | 'CAR' | 'PERSONAL' | 'EDUCATION' | 'GOLD' | 'OTHER'
  lenderName: string
  principalAmount: number
  outstandingBalance: number
  interestRate?: number
  emiAmount: number
  emiDay?: number
  startDate?: string
  endDate?: string
  createdAt: string
  updatedAt: string
}

export interface SalaryProfile {
  id?: string
  employerName?: string
  grossSalary: number
  basicSalary: number
  hra: number
  da: number
  specialAllowance: number
  pfDeduction: number
  incomeTaxTds: number
  professionalTax: number
  otherDeductions: number
  netSalary: number
  creditDay: number
  updatedAt?: string
}

export interface FinanceTransaction {
  id: string
  type: 'INCOME' | 'EXPENSE'
  category: string
  amount: number
  transactionDate: string
  description?: string
  paymentMethod: 'UPI' | 'CASH' | 'CARD' | 'NETBANKING' | 'CHEQUE'
  bankAccountId?: string
  creditCardId?: string
  createdAt: string
}

export interface FinanceOverview {
  netSalary: number
  totalIncome: number
  totalExpenses: number
  savings: number
  savingsRate: number
  expensesByCategory: Record<string, number>
  upcomingDues: { name: string; amount: number; dueDate: string; type: 'credit_card' | 'loan'; minimumDue?: number }[]
}

export interface DebtPayment {
  id: string
  debtSliceId: string
  amount: number
  paymentDate: string
  notes?: string
}

export interface DebtSlice {
  id: string
  label: string
  personName?: string
  type: 'BORROWED' | 'LENT'
  totalAmount: number
  repaidAmount: number
  outstandingAmount: number
  isSettled: boolean
  createdDate: string
  notes?: string
  payments: DebtPayment[]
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
