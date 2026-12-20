import { supabase } from '@/lib/supabase'
import type {
  Task, Habit, HabitStats, CalendarEvent,
  UserProfile, DashboardData, EmailAccount, EmailItem, Note,
  BankAccount, CreditCard, Loan, SalaryProfile, FinanceTransaction, FinanceOverview, DebtSlice
} from '@/types'

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

async function getAuthHeaders(): Promise<Record<string, string>> {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.access_token) throw new Error('Not authenticated')
  return {
    'Authorization': `Bearer ${session.access_token}`,
    'Content-Type': 'application/json',
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = await getAuthHeaders()
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { ...headers, ...options.headers },
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }))
    throw new Error(err.message || `Request failed: ${res.status}`)
  }
  if (res.status === 204) return undefined as T
  return res.json()
}

// Dashboard
export const dashboardApi = {
  get: () => request<DashboardData>('/dashboard'),
}

// Tasks
export const tasksApi = {
  getAll: () => request<Task[]>('/tasks'),
  getToday: () => request<Task[]>('/tasks/today'),
  getOverdue: () => request<Task[]>('/tasks/overdue'),
  getCompleted: () => request<Task[]>('/tasks/completed'),
  getById: (id: string) => request<Task>(`/tasks/${id}`),
  create: (data: Partial<Task>) => request<Task>('/tasks', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<Task>) => request<Task>(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  complete: (id: string) => request<Task>(`/tasks/${id}/complete`, { method: 'PATCH' }),
  uncomplete: (id: string) => request<Task>(`/tasks/${id}/uncomplete`, { method: 'PATCH' }),
  postpone: (id: string, date: string) => request<Task>(`/tasks/${id}/postpone`, { method: 'PATCH', body: JSON.stringify({ date }) }),
  delete: (id: string) => request<void>(`/tasks/${id}`, { method: 'DELETE' }),
}

// Habits
export const habitsApi = {
  getAll: () => request<Habit[]>('/habits'),
  getById: (id: string) => request<Habit>(`/habits/${id}`),
  getStats: (id: string) => request<HabitStats>(`/habits/${id}/stats`),
  create: (data: Partial<Habit>) => request<Habit>('/habits', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<Habit>) => request<Habit>(`/habits/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  toggleComplete: (id: string, date?: string) => request<Habit>(`/habits/${id}/complete`, { method: 'POST', body: JSON.stringify(date ? { date } : {}) }),
  pause: (id: string) => request<Habit>(`/habits/${id}/pause`, { method: 'PATCH' }),
  resume: (id: string) => request<Habit>(`/habits/${id}/resume`, { method: 'PATCH' }),
  delete: (id: string) => request<void>(`/habits/${id}`, { method: 'DELETE' }),
}

// Calendar
export const calendarApi = {
  get: (start: string, end: string) => request<{ events: CalendarEvent[] }>(`/calendar?start=${start}&end=${end}`),
  createEvent: (data: Partial<CalendarEvent>) => request<CalendarEvent>('/calendar/events', { method: 'POST', body: JSON.stringify(data) }),
  updateEvent: (id: string, data: Partial<CalendarEvent>) => request<CalendarEvent>(`/calendar/events/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteEvent: (id: string) => request<void>(`/calendar/events/${id}`, { method: 'DELETE' }),
}


// Finance
export const financeApi = {
  getOverview: (ym: string) => {
    const [y, m] = ym.split('-')
    return request<FinanceOverview>(`/finance/overview?year=${y}&month=${parseInt(m)}`)
  },
  getTransactions: (ym: string) => {
    const [y, m] = ym.split('-')
    return request<FinanceTransaction[]>(`/finance/transactions?year=${y}&month=${parseInt(m)}`)
  },
  createTransaction: (data: Partial<FinanceTransaction>) => request<FinanceTransaction>('/finance/transactions', { method: 'POST', body: JSON.stringify(data) }),
  updateTransaction: (id: string, data: Partial<FinanceTransaction>) => request<FinanceTransaction>(`/finance/transactions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteTransaction: (id: string) => request<void>(`/finance/transactions/${id}`, { method: 'DELETE' }),

  getBankAccounts: () => request<BankAccount[]>('/finance/bank-accounts'),
  createBankAccount: (data: Partial<BankAccount>) => request<BankAccount>('/finance/bank-accounts', { method: 'POST', body: JSON.stringify(data) }),
  updateBankAccount: (id: string, data: Partial<BankAccount>) => request<BankAccount>(`/finance/bank-accounts/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteBankAccount: (id: string) => request<void>(`/finance/bank-accounts/${id}`, { method: 'DELETE' }),

  getCreditCards: () => request<CreditCard[]>('/finance/credit-cards'),
  createCreditCard: (data: Partial<CreditCard>) => request<CreditCard>('/finance/credit-cards', { method: 'POST', body: JSON.stringify(data) }),
  updateCreditCard: (id: string, data: Partial<CreditCard>) => request<CreditCard>(`/finance/credit-cards/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCreditCard: (id: string) => request<void>(`/finance/credit-cards/${id}`, { method: 'DELETE' }),

  getLoans: () => request<Loan[]>('/finance/loans'),
  createLoan: (data: Partial<Loan>) => request<Loan>('/finance/loans', { method: 'POST', body: JSON.stringify(data) }),
  updateLoan: (id: string, data: Partial<Loan>) => request<Loan>(`/finance/loans/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteLoan: (id: string) => request<void>(`/finance/loans/${id}`, { method: 'DELETE' }),

  getSalary: () => request<SalaryProfile>('/finance/salary'),
  saveSalary: (data: Partial<SalaryProfile>) => request<SalaryProfile>('/finance/salary', { method: 'PUT', body: JSON.stringify(data) }),
}

// Profile
export const profileApi = {
  get: () => request<UserProfile>('/profile'),
  update: (data: Partial<UserProfile>) => request<UserProfile>('/profile', { method: 'PUT', body: JSON.stringify(data) }),
  deleteAccount: () => request<void>('/profile', { method: 'DELETE' }),
}

// Email Accounts
export const emailApi = {
  getAccounts: () => request<EmailAccount[]>('/email-accounts'),
  addAccount: (data: Record<string, unknown>) => request<EmailAccount>('/email-accounts', { method: 'POST', body: JSON.stringify(data) }),
  deleteAccount: (id: string) => request<void>(`/email-accounts/${id}`, { method: 'DELETE' }),
  toggleAccount: (id: string) => request<EmailAccount>(`/email-accounts/${id}/toggle`, { method: 'PATCH' }),
  getEmails: (page = 0) => request<EmailItem[]>(`/email-accounts/emails?page=${page}`),
  getActionableEmails: () => request<EmailItem[]>('/email-accounts/emails/actionable'),
  getEmailsByAccount: (accountId: string) => request<EmailItem[]>(`/email-accounts/${accountId}/emails`),
  archiveEmail: (id: string) => request<void>(`/email-accounts/emails/${id}/archive`, { method: 'PATCH' }),
  createTaskFromEmail: (emailId: string) => request<{ taskId: string }>(`/email-accounts/emails/${emailId}/create-task`, { method: 'POST' }),
  countActionable: () => request<{ count: number }>('/email-accounts/emails/count-actionable'),
}

// Task items (sub-tasks)
export const taskItemsApi = {
  getAll: (taskId: string) => request<{ id: string; title: string; completed: boolean; position: number }[]>(`/tasks/${taskId}/items`),
  add: (taskId: string, title: string) => request<{ id: string; title: string; completed: boolean; position: number }>(`/tasks/${taskId}/items`, { method: 'POST', body: JSON.stringify({ title }) }),
  toggle: (taskId: string, itemId: string) => request<{ id: string; title: string; completed: boolean; position: number }>(`/tasks/${taskId}/items/${itemId}/toggle`, { method: 'PATCH' }),
  delete: (taskId: string, itemId: string) => request<void>(`/tasks/${taskId}/items/${itemId}`, { method: 'DELETE' }),
}

// Documents
export const documentsApi = {
  getFolders: () => request<any[]>('/documents/folders'),
  createFolder: (data: { name: string; icon: string }) => request<any>('/documents/folders', { method: 'POST', body: JSON.stringify(data) }),
  deleteFolder: (id: string) => request<void>(`/documents/folders/${id}`, { method: 'DELETE' }),
  getFiles: (folderId: string) => request<any[]>(`/documents/folders/${folderId}/files`),
  saveFile: (folderId: string, data: { name: string; filePath: string; fileSize: number; fileType: string }) =>
    request<any>(`/documents/folders/${folderId}/files`, { method: 'POST', body: JSON.stringify(data) }),
  deleteFile: (id: string) => request<void>(`/documents/files/${id}`, { method: 'DELETE' }),
}

// Vehicles
export const vehicleApi = {
  getAll: () => request<any[]>('/vehicles'),
  create: (data: any) => request<any>('/vehicles', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => request<any>(`/vehicles/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => request<void>(`/vehicles/${id}`, { method: 'DELETE' }),
  getFuelLogs: (vehicleId: string) => request<any[]>(`/vehicles/${vehicleId}/fuel-logs`),
  addFuelLog: (vehicleId: string, data: any) => request<any>(`/vehicles/${vehicleId}/fuel-logs`, { method: 'POST', body: JSON.stringify(data) }),
  deleteFuelLog: (vehicleId: string, logId: string) => request<void>(`/vehicles/${vehicleId}/fuel-logs/${logId}`, { method: 'DELETE' }),
  getServiceLogs: (vehicleId: string) => request<any[]>(`/vehicles/${vehicleId}/service-logs`),
  addServiceLog: (vehicleId: string, data: any) => request<any>(`/vehicles/${vehicleId}/service-logs`, { method: 'POST', body: JSON.stringify(data) }),
  deleteServiceLog: (vehicleId: string, logId: string) => request<void>(`/vehicles/${vehicleId}/service-logs/${logId}`, { method: 'DELETE' }),
  getStats: (vehicleId: string) => request<any>(`/vehicles/${vehicleId}/stats`),
}

// Journal
export const journalApi = {
  getToday: () => request<any>('/journal/today').catch(() => null),
  getMonth: (year: number, month: number) => request<any[]>(`/journal/month?year=${year}&month=${month}`),
  upsert: (data: { mood: number; content: string; date: string }) =>
    request<any>('/journal', { method: 'POST', body: JSON.stringify(data) }),
  delete: (id: string) => request<void>(`/journal/${id}`, { method: 'DELETE' }),
}

// Notes
export const notesApi = {
  getAll: () => request<Note[]>('/notes'),
  create: (data: { title: string; content?: string; color?: string; pinned?: boolean; tag?: string }) =>
    request<Note>('/notes', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<{ title: string; content: string; color: string; pinned: boolean; tag: string }>) =>
    request<Note>(`/notes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => request<void>(`/notes/${id}`, { method: 'DELETE' }),
}

// Debt Slice Tracker
export const debtApi = {
  getAll: () => request<DebtSlice[]>('/debt-slices'),
  create: (data: object) => request<DebtSlice>('/debt-slices', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: object) => request<DebtSlice>(`/debt-slices/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => request<void>(`/debt-slices/${id}`, { method: 'DELETE' }),
  settle: (id: string) => request<DebtSlice>(`/debt-slices/${id}/settle`, { method: 'POST' }),
  addPayment: (id: string, data: object) => request<DebtSlice>(`/debt-slices/${id}/payments`, { method: 'POST', body: JSON.stringify(data) }),
  deletePayment: (id: string, paymentId: string) => request<DebtSlice>(`/debt-slices/${id}/payments/${paymentId}`, { method: 'DELETE' }),
}
