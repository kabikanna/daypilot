import { useState, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { financeApi, debtApi } from '@/services/api'
import type { BankAccount, CreditCard, Loan, SalaryProfile, FinanceTransaction, FinanceOverview, DebtSlice } from '@/types'
import { format, addMonths, subMonths, parseISO, differenceInMonths, isBefore } from 'date-fns'
import {
  ChevronLeft, ChevronRight, ChevronDown, Plus, Pencil, Trash2, X, Check,
  Wallet, CreditCard as CreditCardIcon, Building2, IndianRupee,
  TrendingDown, TrendingUp, PiggyBank, AlertCircle, Briefcase, Calculator
} from 'lucide-react'
import { cn } from '@/lib/utils'

// â”€â”€ Helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)

const EXPENSE_CATEGORIES = [
  'Rent', 'Home Loan EMI', 'Car Loan EMI', 'Personal Loan EMI',
  'Groceries', 'Vegetables & Fruits', 'Dining / Food Delivery',
  'Transport', 'Mobile & Internet', 'Electricity', 'Water & Gas',
  'OTT / Entertainment', 'Shopping', 'Medical / Pharmacy',
  'Insurance', 'Education', 'Investment (SIP/PPF)',
  'Credit Card Payment', 'Personal Care', 'Miscellaneous',
]
const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Interest', 'Dividend', 'Rental', 'Other Income']
const LOAN_TYPES = ['HOME', 'CAR', 'PERSONAL', 'EDUCATION', 'GOLD', 'OTHER'] as const
const ACCOUNT_TYPES = ['SAVINGS', 'CURRENT', 'FD', 'RD'] as const
const PAYMENT_METHODS = ['UPI', 'CASH', 'CARD', 'NETBANKING', 'CHEQUE'] as const

// â”€â”€ Main Page â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export default function Finance() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const ym = format(currentDate, 'yyyy-MM')

  const [showAddTxn, setShowAddTxn] = useState(false)
  const [editTxn, setEditTxn] = useState<FinanceTransaction | null>(null)
  const [deleteTxnId, setDeleteTxnId] = useState<string | null>(null)
  const [showAddBank, setShowAddBank] = useState(false)
  const [editBank, setEditBank] = useState<BankAccount | null>(null)
  const [deleteBankId, setDeleteBankId] = useState<string | null>(null)
  const [showAddCard, setShowAddCard] = useState(false)
  const [editCard, setEditCard] = useState<CreditCard | null>(null)
  const [deleteCardId, setDeleteCardId] = useState<string | null>(null)
  const [showAddLoan, setShowAddLoan] = useState(false)
  const [editLoan, setEditLoan] = useState<Loan | null>(null)
  const [deleteLoanId, setDeleteLoanId] = useState<string | null>(null)
  const [expandedLoanId, setExpandedLoanId] = useState<string | null>(null)
  const [showSalaryForm, setShowSalaryForm] = useState(false)
  const [showAddDebt, setShowAddDebt] = useState(false)
  const [editDebt, setEditDebt] = useState<DebtSlice | null>(null)
  const [expandedDebtId, setExpandedDebtId] = useState<string | null>(null)
  const [addPaymentDebtId, setAddPaymentDebtId] = useState<string | null>(null)
  const [deleteDebtId, setDeleteDebtId] = useState<string | null>(null)
  const [debtFilter, setDebtFilter] = useState<'ALL' | 'BORROWED' | 'LENT'>('ALL')

  const qc = useQueryClient()

  const { data: overview } = useQuery<FinanceOverview>({
    queryKey: ['finance-overview', ym],
    queryFn: () => financeApi.getOverview(ym),
  })
  const { data: transactions = [] } = useQuery<FinanceTransaction[]>({
    queryKey: ['finance-txns', ym],
    queryFn: () => financeApi.getTransactions(ym),
  })
  const { data: bankAccounts = [] } = useQuery<BankAccount[]>({
    queryKey: ['finance-banks'],
    queryFn: financeApi.getBankAccounts,
  })
  const { data: creditCards = [] } = useQuery<CreditCard[]>({
    queryKey: ['finance-cards'],
    queryFn: financeApi.getCreditCards,
  })
  const { data: loans = [] } = useQuery<Loan[]>({
    queryKey: ['finance-loans'],
    queryFn: financeApi.getLoans,
  })
  const { data: salary } = useQuery<SalaryProfile>({
    queryKey: ['finance-salary'],
    queryFn: financeApi.getSalary,
  })
  const { data: debtSlices = [] } = useQuery<DebtSlice[]>({
    queryKey: ['debt-slices'],
    queryFn: debtApi.getAll,
  })

  const refetchMonth = () => {
    qc.invalidateQueries({ queryKey: ['finance-overview'] })
    qc.invalidateQueries({ queryKey: ['finance-txns'] })
  }

  const delTxn = useMutation({
    mutationFn: (id: string) => financeApi.deleteTransaction(id),
    onSuccess: () => { setDeleteTxnId(null); refetchMonth() },
  })
  const delBank = useMutation({
    mutationFn: (id: string) => financeApi.deleteBankAccount(id),
    onSuccess: () => { setDeleteBankId(null); qc.invalidateQueries({ queryKey: ['finance-banks'] }); refetchMonth() },
  })
  const delCard = useMutation({
    mutationFn: (id: string) => financeApi.deleteCreditCard(id),
    onSuccess: () => { setDeleteCardId(null); qc.invalidateQueries({ queryKey: ['finance-cards'] }); refetchMonth() },
  })
  const delLoan = useMutation({
    mutationFn: (id: string) => financeApi.deleteLoan(id),
    onSuccess: () => { setDeleteLoanId(null); qc.invalidateQueries({ queryKey: ['finance-loans'] }); refetchMonth() },
  })

  const totalBankBalance = bankAccounts.reduce((s, a) => s + (a.balance || 0), 0)
  const totalEmi = loans.reduce((s, l) => s + (l.emiAmount || 0), 0)

  return (
    <div className="max-w-2xl mx-auto pb-24 lg:pb-8">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <IndianRupee className="w-5 h-5 text-primary" />
            <h1 className="text-lg font-semibold">Finance</h1>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => setCurrentDate(d => subMonths(d, 1))}
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-medium w-28 text-center">{format(currentDate, 'MMMM yyyy')}</span>
            <button onClick={() => setCurrentDate(d => addMonths(d, 1))}
              disabled={ym >= format(new Date(), 'yyyy-MM')}
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-muted transition-colors disabled:opacity-30">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 pt-4 space-y-5">

        {/* Overview */}
        <OverviewSection overview={overview} salary={salary} />

        {/* Upcoming Dues */}
        {(overview?.upcomingDues?.length ?? 0) > 0 && (
          <section>
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-4 h-4 text-orange-500" />
              <h2 className="text-sm font-semibold text-orange-600 dark:text-orange-400">Upcoming Dues (7 days)</h2>
            </div>
            <div className="space-y-2">
              {overview!.upcomingDues.map((d, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800 rounded-xl">
                  <div>
                    <p className="text-sm font-medium">{d.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Due {format(parseISO(d.dueDate), 'dd MMM')}
                      {d.type === 'credit_card' && d.minimumDue ? ` Â· Min ${inr(d.minimumDue)}` : ''}
                    </p>
                  </div>
                  <span className="font-semibold text-orange-700 dark:text-orange-300">{inr(d.amount)}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Transactions */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Transactions</h2>
            <button onClick={() => setShowAddTxn(true)} className="flex items-center gap-1 text-sm font-medium text-primary">
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
          {transactions.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">No transactions this month</p>
          ) : (
            <div className="space-y-1.5">
              {transactions.map(t => (
                <div key={t.id} className="flex items-center gap-3 p-3 bg-card border border-border rounded-xl">
                  <div className={cn('w-8 h-8 rounded-full flex items-center justify-center shrink-0',
                    t.type === 'INCOME' ? 'bg-green-100 dark:bg-green-900/40' : 'bg-red-100 dark:bg-red-900/40')}>
                    {t.type === 'INCOME'
                      ? <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
                      : <TrendingDown className="w-4 h-4 text-red-600 dark:text-red-400" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{t.category}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(parseISO(t.transactionDate), 'dd MMM')} Â· {t.paymentMethod}
                      {t.creditCardId
                        ? ` Â· ${creditCards.find(c => c.id === t.creditCardId)?.cardName ?? 'Card'}`
                        : t.bankAccountId
                        ? ` Â· ${bankAccounts.find(a => a.id === t.bankAccountId)?.accountName ?? 'Bank'}`
                        : ''}
                      {t.description ? ` Â· ${t.description}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className={cn('font-semibold text-sm',
                      t.type === 'INCOME' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400')}>
                      {t.type === 'INCOME' ? '+' : '-'}{inr(t.amount)}
                    </span>
                    <button onClick={() => setEditTxn(t)} className="p-1 hover:bg-muted rounded-lg ml-1">
                      <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                    </button>
                    {deleteTxnId === t.id ? (
                      <>
                        <button onClick={() => delTxn.mutate(t.id)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-lg">
                          <Check className="w-3.5 h-3.5 text-red-500" />
                        </button>
                        <button onClick={() => setDeleteTxnId(null)} className="p-1 hover:bg-muted rounded-lg">
                          <X className="w-3.5 h-3.5 text-muted-foreground" />
                        </button>
                      </>
                    ) : (
                      <button onClick={() => setDeleteTxnId(t.id)} className="p-1 hover:bg-muted rounded-lg">
                        <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Spending by Category */}
        {overview && Object.keys(overview.expensesByCategory).length > 0 && (
          <CategoryBreakdown categories={overview.expensesByCategory} total={overview.totalExpenses} />
        )}

        {/* Bank Accounts */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Bank Accounts</h2>
            </div>
            <button onClick={() => setShowAddBank(true)} className="flex items-center gap-1 text-sm font-medium text-primary">
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
          {bankAccounts.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No accounts added</p>
          ) : (
            <>
              <div className="space-y-2">
                {bankAccounts.map(a => (
                  <div key={a.id} className="flex items-center justify-between p-3 bg-card border border-border rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center">
                        <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {a.accountName}
                          {a.isPrimary && <span className="ml-2 text-[10px] bg-primary/10 text-primary rounded px-1.5 py-0.5">Primary</span>}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {a.bankName} Â· {a.accountType}{a.lastFourDigits ? ` Â·Â·Â·Â·${a.lastFourDigits}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-semibold text-sm">{inr(a.balance)}</span>
                      <button onClick={() => setEditBank(a)} className="p-1 hover:bg-muted rounded-lg ml-1">
                        <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                      </button>
                      {deleteBankId === a.id ? (
                        <>
                          <button onClick={() => delBank.mutate(a.id)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-lg">
                            <Check className="w-3.5 h-3.5 text-red-500" />
                          </button>
                          <button onClick={() => setDeleteBankId(null)} className="p-1 hover:bg-muted rounded-lg">
                            <X className="w-3.5 h-3.5 text-muted-foreground" />
                          </button>
                        </>
                      ) : (
                        <button onClick={() => setDeleteBankId(a.id)} className="p-1 hover:bg-muted rounded-lg">
                          <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground text-right mt-2">
                Total: <span className="font-semibold text-foreground">{inr(totalBankBalance)}</span>
              </p>
            </>
          )}
        </section>

        {/* Credit Cards */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <CreditCardIcon className="w-4 h-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Credit Cards</h2>
            </div>
            <button onClick={() => setShowAddCard(true)} className="flex items-center gap-1 text-sm font-medium text-primary">
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
          {creditCards.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No credit cards added</p>
          ) : (
            <div className="space-y-2">
              {creditCards.map(c => {
                const utilPct = c.creditLimit > 0 ? Math.min((c.currentBalance / c.creditLimit) * 100, 100) : 0
                return (
                  <div key={c.id} className="p-3 bg-card border border-border rounded-xl">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-sm font-medium">{c.cardName}</p>
                        <p className="text-xs text-muted-foreground">
                          {c.bankName}{c.lastFourDigits ? ` Â·Â·Â·Â·${c.lastFourDigits}` : ''}
                          {c.dueDay ? ` Â· Due on ${c.dueDay}th` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => setEditCard(c)} className="p-1 hover:bg-muted rounded-lg">
                          <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                        </button>
                        {deleteCardId === c.id ? (
                          <>
                            <button onClick={() => delCard.mutate(c.id)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-lg">
                              <Check className="w-3.5 h-3.5 text-red-500" />
                            </button>
                            <button onClick={() => setDeleteCardId(null)} className="p-1 hover:bg-muted rounded-lg">
                              <X className="w-3.5 h-3.5 text-muted-foreground" />
                            </button>
                          </>
                        ) : (
                          <button onClick={() => setDeleteCardId(c.id)} className="p-1 hover:bg-muted rounded-lg">
                            <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className={cn('h-full rounded-full', utilPct > 80 ? 'bg-red-500' : utilPct > 50 ? 'bg-orange-500' : 'bg-green-500')}
                          style={{ width: `${utilPct}%` }} />
                      </div>
                      <span className="text-xs text-muted-foreground shrink-0">
                        {inr(c.currentBalance)} / {inr(c.creditLimit)}
                      </span>
                    </div>
                    {c.minimumDue > 0 && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Min due: <span className="font-medium text-orange-500">{inr(c.minimumDue)}</span>
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* Loans / EMIs */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Loans / EMIs</h2>
            </div>
            <button onClick={() => setShowAddLoan(true)} className="flex items-center gap-1 text-sm font-medium text-primary">
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>
          {loans.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No loans added</p>
          ) : (
            <>
              <div className="space-y-2">
                {loans.map(l => {
                  const monthsLeft = l.endDate ? Math.max(0, differenceInMonths(parseISO(l.endDate), new Date())) : null
                  const isExpanded = expandedLoanId === l.id
                  return (
                    <div key={l.id} className="p-3 bg-card border border-border rounded-xl">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium bg-primary/10 text-primary rounded px-1.5 py-0.5">{l.loanType}</span>
                            <p className="text-sm font-medium truncate">{l.lenderName}</p>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            EMI {inr(l.emiAmount)}/mo{l.emiDay ? ` Â· Debit on ${l.emiDay}th` : ''}
                            {l.interestRate ? ` Â· ${l.interestRate}% p.a.` : ''}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Outstanding: <span className="font-medium text-foreground">{inr(l.outstandingBalance)}</span>
                            {monthsLeft !== null ? ` Â· ${monthsLeft} months left` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 ml-2">
                          <button onClick={() => setEditLoan(l)} className="p-1 hover:bg-muted rounded-lg">
                            <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                          </button>
                          {deleteLoanId === l.id ? (
                            <>
                              <button onClick={() => delLoan.mutate(l.id)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-lg">
                                <Check className="w-3.5 h-3.5 text-red-500" />
                              </button>
                              <button onClick={() => setDeleteLoanId(null)} className="p-1 hover:bg-muted rounded-lg">
                                <X className="w-3.5 h-3.5 text-muted-foreground" />
                              </button>
                            </>
                          ) : (
                            <button onClick={() => setDeleteLoanId(l.id)} className="p-1 hover:bg-muted rounded-lg">
                              <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                            </button>
                          )}
                        </div>
                      </div>
                      {/* Loan Slice Tracker toggle */}
                      <button
                        onClick={() => setExpandedLoanId(isExpanded ? null : l.id)}
                        className="mt-2.5 w-full flex items-center justify-center gap-1.5 text-xs text-primary/80 hover:text-primary font-medium border border-primary/20 rounded-lg py-1.5 transition-colors hover:bg-primary/5">
                        <span>Loan Tracker</span>
                        <ChevronDown className={cn('w-3.5 h-3.5 transition-transform duration-200', isExpanded && 'rotate-180')} />
                      </button>
                      {isExpanded && <LoanSlicePanel loan={l} />}
                    </div>
                  )
                })}
              </div>
              <p className="text-xs text-muted-foreground text-right mt-2">
                Total EMI: <span className="font-semibold text-foreground">{inr(totalEmi)}/mo</span>
              </p>
            </>
          )}
        </section>

        {/* Salary Profile */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Salary Profile</h2>
            </div>
            <button onClick={() => setShowSalaryForm(true)} className="flex items-center gap-1 text-sm font-medium text-primary">
              <Pencil className="w-3.5 h-3.5" /> Edit
            </button>
          </div>
          {salary && salary.grossSalary > 0 ? (
            <div className="p-4 bg-card border border-border rounded-xl space-y-2">
              {salary.employerName && <p className="text-sm font-semibold">{salary.employerName}</p>}
              <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
                <SalaryRow label="Gross CTC" value={inr(salary.grossSalary)} />
                <SalaryRow label="Basic" value={inr(salary.basicSalary)} />
                <SalaryRow label="HRA" value={inr(salary.hra)} />
                {salary.da > 0 && <SalaryRow label="DA" value={inr(salary.da)} />}
                {salary.specialAllowance > 0 && <SalaryRow label="Special Allowance" value={inr(salary.specialAllowance)} />}
                <div className="col-span-2 border-t border-border my-1" />
                {salary.pfDeduction > 0 && <SalaryRow label="PF (Employee)" value={`âˆ’${inr(salary.pfDeduction)}`} red />}
                {salary.incomeTaxTds > 0 && <SalaryRow label="Income Tax (TDS)" value={`âˆ’${inr(salary.incomeTaxTds)}`} red />}
                {salary.professionalTax > 0 && <SalaryRow label="Professional Tax" value={`âˆ’${inr(salary.professionalTax)}`} red />}
                {salary.otherDeductions > 0 && <SalaryRow label="Other Deductions" value={`âˆ’${inr(salary.otherDeductions)}`} red />}
                <div className="col-span-2 border-t border-border my-1" />
                <div className="col-span-2 flex justify-between">
                  <span className="font-semibold">Net In-Hand</span>
                  <span className="font-bold text-green-600 dark:text-green-400">{inr(salary.netSalary)}</span>
                </div>
                {salary.creditDay > 0 && (
                  <p className="col-span-2 text-xs text-muted-foreground">
                    Credited on {salary.creditDay}th of every month
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-6">
              <p className="text-sm text-muted-foreground mb-3">Set up your salary details</p>
              <button onClick={() => setShowSalaryForm(true)}
                className="text-sm font-medium text-primary border border-primary/30 px-4 py-2 rounded-xl">
                Add Salary Info
              </button>
            </div>
          )}
        </section>

        {/* Loan Cost Analyzer */}
        <LoanCalculatorSection />

        {/* â”€â”€ Debt Slice Tracker â”€â”€ */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Loan Slices</h2>
            </div>
            <button onClick={() => setShowAddDebt(true)} className="flex items-center gap-1 text-sm font-medium text-primary">
              <Plus className="w-4 h-4" /> Add
            </button>
          </div>

          {/* Filter pills */}
          <div className="flex gap-1.5 mb-3">
            {(['ALL', 'BORROWED', 'LENT'] as const).map(f => (
              <button key={f} onClick={() => setDebtFilter(f)}
                className={cn('px-3 py-1 rounded-full text-xs font-medium transition-colors',
                  debtFilter === f ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
                {f === 'ALL' ? 'All' : f === 'BORROWED' ? 'ðŸ“¥ Borrowed' : 'ðŸ“¤ Lent'}
              </button>
            ))}
          </div>

          {debtSlices.filter(d => debtFilter === 'ALL' || d.type === debtFilter).length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No loan slices added</p>
          ) : (
            <div className="space-y-2">
              {debtSlices
                .filter(d => debtFilter === 'ALL' || d.type === debtFilter)
                .map(d => {
                  const pct = d.totalAmount > 0 ? Math.min((d.repaidAmount / d.totalAmount) * 100, 100) : 0
                  const isExp = expandedDebtId === d.id
                  return (
                    <div key={d.id} className={cn('p-3 bg-card border rounded-xl', d.settled ? 'border-green-300 dark:border-green-700' : 'border-border')}>
                      {/* Header row */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={cn('text-[10px] font-semibold rounded px-1.5 py-0.5',
                              d.type === 'BORROWED' ? 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300'
                                : 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300')}>
                              {d.type === 'BORROWED' ? 'ðŸ“¥ BORROWED' : 'ðŸ“¤ LENT'}
                            </span>
                            {d.settled && <span className="text-[10px] font-semibold bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 rounded px-1.5 py-0.5">âœ“ SETTLED</span>}
                            <p className="text-sm font-semibold truncate">{d.label}</p>
                          </div>
                          {d.personName && <p className="text-xs text-muted-foreground mt-0.5">{d.personName}</p>}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button onClick={() => setEditDebt(d)} className="p-1 hover:bg-muted rounded-lg">
                            <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                          </button>
                          {deleteDebtId === d.id ? (
                            <>
                              <button onClick={() => { debtApi.delete(d.id).then(() => qc.invalidateQueries({ queryKey: ['debt-slices'] })); setDeleteDebtId(null) }}
                                className="p-1 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-lg">
                                <Check className="w-3.5 h-3.5 text-red-500" />
                              </button>
                              <button onClick={() => setDeleteDebtId(null)} className="p-1 hover:bg-muted rounded-lg">
                                <X className="w-3.5 h-3.5 text-muted-foreground" />
                              </button>
                            </>
                          ) : (
                            <button onClick={() => setDeleteDebtId(d.id)} className="p-1 hover:bg-muted rounded-lg">
                              <Trash2 className="w-3.5 h-3.5 text-muted-foreground" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Amounts */}
                      <div className="mt-2.5">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-muted-foreground">
                            {d.type === 'BORROWED' ? 'Repaid' : 'Received back'}: <span className="font-medium text-foreground">{inr(d.repaidAmount)}</span>
                          </span>
                          <span className="font-semibold">{inr(d.totalAmount)}</span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div className={cn('h-full rounded-full transition-all',
                            pct >= 100 ? 'bg-green-500' : pct > 60 ? 'bg-blue-500' : 'bg-primary')}
                            style={{ width: `${pct}%` }} />
                        </div>
                        <div className="flex justify-between mt-1">
                          <span className="text-xs text-muted-foreground">{pct.toFixed(0)}% done</span>
                          <span className="text-xs font-semibold text-orange-600 dark:text-orange-400">
                            Outstanding: {inr(d.outstandingAmount)}
                          </span>
                        </div>
                      </div>

                      {/* Action buttons */}
                      {!d.settled && (
                        <div className="flex gap-2 mt-2.5">
                          <button onClick={() => setAddPaymentDebtId(d.id)}
                            className="flex-1 flex items-center justify-center gap-1 text-xs font-medium text-primary border border-primary/20 rounded-lg py-1.5 hover:bg-primary/5">
                            <Plus className="w-3 h-3" /> {d.type === 'BORROWED' ? 'Log Repayment' : 'Log Receipt'}
                          </button>
                          {d.outstandingAmount <= 0 && (
                            <button onClick={() => debtApi.settle(d.id).then(() => qc.invalidateQueries({ queryKey: ['debt-slices'] }))}
                              className="text-xs font-medium text-green-700 dark:text-green-400 border border-green-300 dark:border-green-700 rounded-lg px-3 py-1.5 hover:bg-green-50 dark:hover:bg-green-950/30">
                              Mark Settled
                            </button>
                          )}
                        </div>
                      )}

                      {/* Payment history toggle */}
                      {d.payments.length > 0 && (
                        <button onClick={() => setExpandedDebtId(isExp ? null : d.id)}
                          className="mt-2 w-full flex items-center justify-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                          <ChevronDown className={cn('w-3.5 h-3.5 transition-transform', isExp && 'rotate-180')} />
                          {d.payments.length} payment{d.payments.length > 1 ? 's' : ''}
                        </button>
                      )}

                      {/* Payment history */}
                      {isExp && (
                        <div className="mt-2 space-y-1 pt-2 border-t border-border">
                          {d.payments.map(p => (
                            <div key={p.id} className="flex items-center justify-between text-xs py-1">
                              <span className="text-muted-foreground w-16 shrink-0">{p.paymentDate}</span>
                              <span className="font-semibold text-green-600 dark:text-green-400">{inr(p.amount)}</span>
                              <span className="text-muted-foreground flex-1 truncate mx-2">{p.notes || 'â€”'}</span>
                              <button onClick={() => debtApi.deletePayment(d.id, p.id).then(() => qc.invalidateQueries({ queryKey: ['debt-slices'] }))}
                                className="p-1 hover:bg-muted rounded">
                                <Trash2 className="w-3 h-3 text-muted-foreground" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })}
            </div>
          )}
        </section>
      </div>

      {/* Modals */}
      {showAddTxn && (
        <TxnModal ym={ym} bankAccounts={bankAccounts} creditCards={creditCards}
          onClose={() => setShowAddTxn(false)}
          onSaved={() => { setShowAddTxn(false); refetchMonth() }} />
      )}
      {editTxn && (
        <TxnModal txn={editTxn} ym={ym} bankAccounts={bankAccounts} creditCards={creditCards}
          onClose={() => setEditTxn(null)}
          onSaved={() => { setEditTxn(null); refetchMonth() }} />
      )}
      {showAddBank && (
        <BankModal onClose={() => setShowAddBank(false)}
          onSaved={() => { setShowAddBank(false); qc.invalidateQueries({ queryKey: ['finance-banks'] }); refetchMonth() }} />
      )}
      {editBank && (
        <BankModal account={editBank} onClose={() => setEditBank(null)}
          onSaved={() => { setEditBank(null); qc.invalidateQueries({ queryKey: ['finance-banks'] }); refetchMonth() }} />
      )}
      {showAddCard && (
        <CardModal onClose={() => setShowAddCard(false)}
          onSaved={() => { setShowAddCard(false); qc.invalidateQueries({ queryKey: ['finance-cards'] }); refetchMonth() }} />
      )}
      {editCard && (
        <CardModal card={editCard} onClose={() => setEditCard(null)}
          onSaved={() => { setEditCard(null); qc.invalidateQueries({ queryKey: ['finance-cards'] }); refetchMonth() }} />
      )}
      {showAddLoan && (
        <LoanModal onClose={() => setShowAddLoan(false)}
          onSaved={() => { setShowAddLoan(false); qc.invalidateQueries({ queryKey: ['finance-loans'] }); refetchMonth() }} />
      )}
      {editLoan && (
        <LoanModal loan={editLoan} onClose={() => setEditLoan(null)}
          onSaved={() => { setEditLoan(null); qc.invalidateQueries({ queryKey: ['finance-loans'] }); refetchMonth() }} />
      )}
      {showSalaryForm && (
        <SalaryModal salary={salary} onClose={() => setShowSalaryForm(false)}
          onSaved={() => { setShowSalaryForm(false); qc.invalidateQueries({ queryKey: ['finance-salary'] }); refetchMonth() }} />
      )}
      {(showAddDebt || editDebt) && (
        <DebtModal slice={editDebt ?? undefined}
          onClose={() => { setShowAddDebt(false); setEditDebt(null) }}
          onSaved={() => { setShowAddDebt(false); setEditDebt(null); qc.invalidateQueries({ queryKey: ['debt-slices'] }) }} />
      )}
      {addPaymentDebtId && (
        <PaymentModal sliceId={addPaymentDebtId}
          onClose={() => setAddPaymentDebtId(null)}
          onSaved={() => { setAddPaymentDebtId(null); qc.invalidateQueries({ queryKey: ['debt-slices'] }) }} />
      )}
    </div>
  )
}

// â”€â”€ Overview Section â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function OverviewSection({ overview, salary }: { overview?: FinanceOverview; salary?: SalaryProfile }) {
  const net = overview?.netSalary ?? salary?.netSalary ?? 0
  const spent = overview?.totalExpenses ?? 0
  const saved = overview?.savings ?? (net - spent)
  const rate = Number(overview?.savingsRate ?? (net > 0 ? Math.round((saved / net) * 100) : 0))
  const spendPct = net > 0 ? Math.min((spent / net) * 100, 100) : 0

  return (
    <div className="p-4 bg-card border border-border rounded-2xl">
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-xs text-muted-foreground">Net Salary</p>
          <p className="text-2xl font-bold">{inr(net)}</p>
        </div>
        <div className={cn('w-14 h-14 rounded-full flex items-center justify-center',
          rate >= 30 ? 'bg-green-100 dark:bg-green-900/40' : rate >= 10 ? 'bg-yellow-100 dark:bg-yellow-900/40' : 'bg-red-100 dark:bg-red-900/40')}>
          <div className="text-center">
            <p className={cn('text-base font-bold leading-none',
              rate >= 30 ? 'text-green-600 dark:text-green-400' : rate >= 10 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400')}>
              {rate}%
            </p>
            <p className="text-[9px] text-muted-foreground">saved</p>
          </div>
        </div>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden mb-3">
        <div className={cn('h-full rounded-full transition-all',
          spendPct > 90 ? 'bg-red-500' : spendPct > 70 ? 'bg-orange-500' : 'bg-primary')}
          style={{ width: `${spendPct}%` }} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-red-50 dark:bg-red-950/30 rounded-xl">
          <div className="flex items-center gap-1.5 mb-1">
            <TrendingDown className="w-3.5 h-3.5 text-red-500" />
            <p className="text-xs text-muted-foreground">Spent</p>
          </div>
          <p className="font-bold text-red-600 dark:text-red-400">{inr(spent)}</p>
        </div>
        <div className="p-3 bg-green-50 dark:bg-green-950/30 rounded-xl">
          <div className="flex items-center gap-1.5 mb-1">
            <PiggyBank className="w-3.5 h-3.5 text-green-500" />
            <p className="text-xs text-muted-foreground">Saved</p>
          </div>
          <p className={cn('font-bold', saved >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400')}>
            {inr(saved)}
          </p>
        </div>
      </div>
    </div>
  )
}

// â”€â”€ Category Breakdown â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function CategoryBreakdown({ categories, total }: { categories: Record<string, number>; total: number }) {
  const sorted = Object.entries(categories).sort(([, a], [, b]) => b - a).slice(0, 8)
  return (
    <section>
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">Spending Breakdown</h2>
      <div className="space-y-2">
        {sorted.map(([cat, amt]) => {
          const pct = total > 0 ? (amt / total) * 100 : 0
          return (
            <div key={cat}>
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-muted-foreground truncate">{cat}</span>
                <span className="font-medium shrink-0 ml-2">{inr(amt)}</span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary/60 rounded-full" style={{ width: `${pct}%` }} />
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

// â”€â”€ Salary Row â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function SalaryRow({ label, value, red }: { label: string; value: string; red?: boolean }) {
  return (
    <>
      <span className="text-muted-foreground text-sm">{label}</span>
      <span className={cn('font-medium text-sm text-right', red && 'text-red-500')}>{value}</span>
    </>
  )
}

// â”€â”€ Loan Slice Tracker â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function calculateLoanSlice(loan: Loan) {
  const { principalAmount, outstandingBalance, emiAmount } = loan

  if (loan.startDate && loan.interestRate != null && emiAmount > 0 && principalAmount > 0) {
    const r = (loan.interestRate / 12) / 100
    let bal = principalAmount
    let paidPrincipal = 0
    let paidInterest = 0
    const rows: { month: string; principal: number; interest: number; balance: number }[] = []

    let cur = parseISO(loan.startDate)
    const today = new Date()

    while (bal > 0.5 && isBefore(cur, today)) {
      const intComp = r > 0 ? bal * r : 0
      const prinComp = Math.min(emiAmount - intComp, bal)
      if (prinComp <= 0) break
      bal -= prinComp
      paidPrincipal += prinComp
      paidInterest += intComp
      rows.push({ month: format(cur, 'MMM yy'), principal: prinComp, interest: intComp, balance: Math.max(0, bal) })
      cur = addMonths(cur, 1)
    }

    return {
      calculated: true, monthsPaid: rows.length,
      paidPrincipal, paidInterest, totalPaid: paidPrincipal + paidInterest,
      outstanding: Math.max(0, bal),
      paidPercent: (paidPrincipal / principalAmount) * 100,
      recentRows: rows.slice(-5).reverse(),
    }
  }

  // fallback â€” use manually updated outstandingBalance
  const paidPrincipal = Math.max(0, principalAmount - outstandingBalance)
  const monthsPaid = loan.startDate ? Math.max(0, differenceInMonths(new Date(), parseISO(loan.startDate))) : null
  const totalPaid = monthsPaid != null && emiAmount > 0 ? monthsPaid * emiAmount : null
  const paidInterest = totalPaid != null ? totalPaid - paidPrincipal : null

  return {
    calculated: false, monthsPaid,
    paidPrincipal, paidInterest, totalPaid,
    outstanding: outstandingBalance,
    paidPercent: principalAmount > 0 ? (paidPrincipal / principalAmount) * 100 : 0,
    recentRows: [] as { month: string; principal: number; interest: number; balance: number }[],
  }
}

function LoanSlicePanel({ loan }: { loan: Loan }) {
  const s = calculateLoanSlice(loan)
  const paidPct = Math.min(s.paidPercent, 100)

  return (
    <div className="mt-3 pt-3 border-t border-border space-y-3">
      {/* Progress */}
      <div>
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-muted-foreground">Paid off</span>
          <span className="font-semibold">{paidPct.toFixed(1)}%</span>
        </div>
        <div className="h-2.5 bg-muted rounded-full overflow-hidden">
          <div className={cn('h-full rounded-full transition-all',
            paidPct > 70 ? 'bg-green-500' : paidPct > 30 ? 'bg-blue-500' : 'bg-primary')}
            style={{ width: `${paidPct}%` }} />
        </div>
        <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
          <span>â‚¹0</span><span>{inr(loan.principalAmount)}</span>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-2">
        <div className="p-2.5 bg-green-50 dark:bg-green-950/30 rounded-xl">
          <p className="text-[10px] text-muted-foreground mb-0.5">Principal Paid</p>
          <p className="text-sm font-bold text-green-700 dark:text-green-400">{inr(s.paidPrincipal)}</p>
        </div>
        {s.paidInterest != null && s.paidInterest > 0 && (
          <div className="p-2.5 bg-orange-50 dark:bg-orange-950/30 rounded-xl">
            <p className="text-[10px] text-muted-foreground mb-0.5">Interest Paid</p>
            <p className="text-sm font-bold text-orange-600 dark:text-orange-400">{inr(s.paidInterest)}</p>
          </div>
        )}
        {s.totalPaid != null && (
          <div className="p-2.5 bg-blue-50 dark:bg-blue-950/30 rounded-xl">
            <p className="text-[10px] text-muted-foreground mb-0.5">Total Paid</p>
            <p className="text-sm font-bold text-blue-700 dark:text-blue-400">{inr(s.totalPaid)}</p>
          </div>
        )}
        <div className="p-2.5 bg-muted/50 rounded-xl">
          <p className="text-[10px] text-muted-foreground mb-0.5">Outstanding</p>
          <p className="text-sm font-bold">{inr(s.outstanding)}</p>
        </div>
      </div>

      {/* Summary line */}
      {s.monthsPaid != null && (
        <p className="text-xs text-muted-foreground">
          {s.monthsPaid} EMIs paid
          {loan.endDate && ` Â· ${Math.max(0, differenceInMonths(parseISO(loan.endDate), new Date()))} months left`}
          {!s.calculated && ' Â· set Interest Rate + Start Date for detailed breakdown'}
        </p>
      )}

      {/* Recent EMI breakdown table */}
      {s.recentRows.length > 0 && (
        <div>
          <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-2">Recent EMIs (Principal / Interest split)</p>
          <div className="rounded-xl border border-border overflow-hidden text-xs">
            <div className="grid grid-cols-4 font-semibold text-[10px] text-muted-foreground bg-muted/50 px-3 py-1.5">
              <span>Month</span>
              <span className="text-right">Principal</span>
              <span className="text-right">Interest</span>
              <span className="text-right">Balance</span>
            </div>
            {s.recentRows.map(r => (
              <div key={r.month} className="grid grid-cols-4 px-3 py-2 border-t border-border/50">
                <span className="text-muted-foreground">{r.month}</span>
                <span className="text-right text-green-600 dark:text-green-400">{inr(r.principal)}</span>
                <span className="text-right text-orange-500">{inr(r.interest)}</span>
                <span className="text-right font-medium">{inr(r.balance)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// â”€â”€ Modal Shell â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€


// ── Loan Cost Analyzer ───────────────────────────────────────────

function LoanCalculatorSection() {
  const [amount, setAmount] = useState('')
  const [rate, setRate] = useState('')
  const [tenure, setTenure] = useState('')
  const [procFee, setProcFee] = useState('')
  const [gst, setGst] = useState('18')
  const [showSchedule, setShowSchedule] = useState(false)

  const calc = useMemo(() => {
    const P = parseFloat(amount)
    const n = parseInt(tenure)
    if (!P || P <= 0 || !n || n <= 0) return null

    const r = parseFloat(rate) > 0 ? (parseFloat(rate) / 12) / 100 : 0
    const emi = r === 0 ? P / n : P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1)

    const processingFee = P * (parseFloat(procFee) || 0) / 100
    const gstOnFee = processingFee * (parseFloat(gst) || 0) / 100
    const totalUpfrontFees = processingFee + gstOnFee
    const netCredited = P - totalUpfrontFees

    const totalRepayment = emi * n
    const totalInterest = totalRepayment - P
    const totalExtra = totalInterest + totalUpfrontFees
    const effectiveCost = P > 0 ? (totalExtra / P) * 100 : 0

    const schedule = []
    let bal = P
    for (let m = 1; m <= n && bal > 0.5; m++) {
      const intComp = bal * r
      const prinComp = Math.min(emi - intComp, bal)
      bal -= prinComp
      schedule.push({ month: m, emi, principal: prinComp, interest: intComp, balance: Math.max(0, bal) })
    }

    return { emi, processingFee, gstOnFee, totalUpfrontFees, netCredited, totalRepayment, totalInterest, totalExtra, effectiveCost, schedule }
  }, [amount, rate, tenure, procFee, gst])

  return (
    <section>
      <div className="flex items-center gap-2 mb-3">
        <Calculator className="w-4 h-4 text-muted-foreground" />
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Loan Cost Analyzer</h2>
      </div>

      <div className="p-4 bg-card border border-border rounded-xl space-y-4">
        {/* Inputs */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">Loan Amount (₹)</label>
            <input className={inp} type="number" placeholder="3000" value={amount} onChange={e => setAmount(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">Annual Rate (%)</label>
            <input className={inp} type="number" placeholder="24" value={rate} onChange={e => setRate(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">Tenure (months)</label>
            <input className={inp} type="number" placeholder="3" value={tenure} onChange={e => setTenure(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">Processing Fee (%)</label>
            <input className={inp} type="number" placeholder="2" value={procFee} onChange={e => setProcFee(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground block mb-1">GST on Fee (%)</label>
            <input className={inp} type="number" placeholder="18" value={gst} onChange={e => setGst(e.target.value)} />
          </div>
        </div>

        {calc && (
          <>
            {calc.totalUpfrontFees > 0 && (
              <div className="p-3 bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800 rounded-xl text-xs">
                <p className="font-semibold text-orange-700 dark:text-orange-400 mb-2">Upfront Deductions</p>
                <div className="space-y-1 text-orange-600 dark:text-orange-300">
                  <div className="flex justify-between">
                    <span>Processing Fee ({procFee || 0}%)</span>
                    <span>{inr(calc.processingFee)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST on Fee ({gst || 0}%)</span>
                    <span>{inr(calc.gstOnFee)}</span>
                  </div>
                  <div className="flex justify-between font-semibold border-t border-orange-200 dark:border-orange-700 pt-1 mt-1">
                    <span>Total Upfront Charges</span>
                    <span>{inr(calc.totalUpfrontFees)}</span>
                  </div>
                </div>
                <div className="flex justify-between font-bold text-green-700 dark:text-green-400 border-t border-orange-200 dark:border-orange-700 pt-2 mt-1">
                  <span>Net Amount Credited</span>
                  <span>{inr(calc.netCredited)}</span>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 bg-blue-50 dark:bg-blue-950/30 rounded-xl">
                <p className="text-[10px] text-muted-foreground mb-0.5">Monthly EMI</p>
                <p className="text-sm font-bold text-blue-700 dark:text-blue-400">{inr(calc.emi)}</p>
              </div>
              <div className="p-2.5 bg-purple-50 dark:bg-purple-950/30 rounded-xl">
                <p className="text-[10px] text-muted-foreground mb-0.5">Total Repayment</p>
                <p className="text-sm font-bold text-purple-700 dark:text-purple-400">{inr(calc.totalRepayment)}</p>
              </div>
              <div className="p-2.5 bg-orange-50 dark:bg-orange-950/30 rounded-xl">
                <p className="text-[10px] text-muted-foreground mb-0.5">Total Interest</p>
                <p className="text-sm font-bold text-orange-600 dark:text-orange-400">{inr(calc.totalInterest)}</p>
              </div>
              <div className="p-2.5 bg-red-50 dark:bg-red-950/30 rounded-xl">
                <p className="text-[10px] text-muted-foreground mb-0.5">Total Extra Cost</p>
                <p className="text-sm font-bold text-red-600 dark:text-red-400">{inr(calc.totalExtra)}</p>
                <p className="text-[10px] text-muted-foreground">{calc.effectiveCost.toFixed(1)}% of loan</p>
              </div>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              You borrow <span className="font-semibold text-foreground">{inr(parseFloat(amount))}</span>
              {calc.totalUpfrontFees > 0 && <> → receive <span className="font-semibold text-green-600 dark:text-green-400">{inr(calc.netCredited)}</span></>}
              {' '}→ repay <span className="font-semibold text-foreground">{inr(calc.totalRepayment)}</span> in {tenure} EMIs of <span className="font-semibold">{inr(calc.emi)}</span> each.
              {calc.totalExtra > 0 && <> You pay <span className="font-semibold text-red-600 dark:text-red-400">{inr(calc.totalExtra)}</span> extra ({calc.effectiveCost.toFixed(1)}% cost).</>}
            </p>

            <button onClick={() => setShowSchedule(s => !s)}
              className="flex items-center gap-1.5 text-xs font-medium text-primary w-full justify-center py-1.5 bg-primary/5 hover:bg-primary/10 rounded-xl transition-colors">
              <ChevronDown className={cn('w-3.5 h-3.5 transition-transform duration-200', showSchedule && 'rotate-180')} />
              {showSchedule ? 'Hide' : 'Show'} Full Schedule ({tenure} EMIs)
            </button>

            {showSchedule && (
              <div className="rounded-xl border border-border overflow-hidden text-xs">
                <div className="grid grid-cols-5 font-semibold text-[10px] text-muted-foreground bg-muted/50 px-3 py-1.5">
                  <span>#</span>
                  <span className="text-right">EMI</span>
                  <span className="text-right">Principal</span>
                  <span className="text-right">Interest</span>
                  <span className="text-right">Balance</span>
                </div>
                {calc.schedule.map(r => (
                  <div key={r.month} className="grid grid-cols-5 px-3 py-2 border-t border-border/50">
                    <span className="text-muted-foreground">{r.month}</span>
                    <span className="text-right font-medium">{inr(r.emi)}</span>
                    <span className="text-right text-green-600 dark:text-green-400">{inr(r.principal)}</span>
                    <span className="text-right text-orange-500">{inr(r.interest)}</span>
                    <span className="text-right">{inr(r.balance)}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {!calc && (
          <p className="text-xs text-muted-foreground text-center py-2">
            Enter loan amount and tenure to see the breakdown
          </p>
        )}
      </div>
    </section>
  )
}

function ModalShell({ title, onClose, onSubmit, children }: {
  title: string; onClose: () => void; onSubmit: () => void; children: React.ReactNode
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-background rounded-2xl shadow-2xl max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h3 className="font-semibold">{title}</h3>
          <button onClick={onClose} className="p-1 hover:bg-muted rounded-lg"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-4 space-y-3">{children}</div>
        <div className="p-4 border-t border-border">
          <button onClick={onSubmit} className="w-full bg-primary text-primary-foreground font-medium py-2.5 rounded-xl text-sm">
            Save
          </button>
        </div>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs font-medium text-muted-foreground block mb-1">{label}</label>
      {children}
    </div>
  )
}

const inp = 'w-full text-base md:text-sm bg-muted/50 border border-border rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50'

// â”€â”€ Custom Select â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

type SelectOpt = { value: string; label: string }
type SelectGroup = { label: string; options: SelectOpt[] }

function CustomSelect({ value, onChange, placeholder, options, groups, nullable }: {
  value: string; onChange: (v: string) => void; placeholder?: string
  options?: SelectOpt[]; groups?: SelectGroup[]; nullable?: boolean
}) {
  const [open, setOpen] = useState(false)
  const allOpts = groups ? groups.flatMap(g => g.options) : (options ?? [])
  const selected = allOpts.find(o => o.value === value)

  const renderOption = (o: SelectOpt) => (
    <button key={o.value} type="button"
      onClick={() => { onChange(o.value); setOpen(false) }}
      className={cn(
        'w-full text-left px-3 py-2.5 text-sm flex items-center justify-between gap-2 transition-colors',
        value === o.value ? 'bg-primary/10 text-primary font-medium' : 'hover:bg-muted/70'
      )}>
      <span className="flex-1 truncate">{o.label}</span>
      {value === o.value && <Check className="w-3.5 h-3.5 shrink-0" />}
    </button>
  )

  return (
    <div>
      <button type="button" onClick={() => setOpen(o => !o)}
        className={cn(inp, 'flex items-center justify-between text-left gap-2', !value && 'text-muted-foreground')}>
        <span className="flex-1 truncate">{selected?.label ?? placeholder ?? 'Selectâ€¦'}</span>
        <ChevronDown className={cn('w-4 h-4 shrink-0 text-muted-foreground transition-transform duration-150', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="mt-1 border border-border rounded-xl overflow-hidden bg-background shadow-md">
          {nullable && renderOption({ value: '', label: 'â€” None â€”' })}
          {groups ? groups.map(g => (
            <div key={g.label}>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest px-3 pt-2.5 pb-1 bg-muted/50 border-b border-border">{g.label}</p>
              {g.options.map(renderOption)}
            </div>
          )) : (options ?? []).map(renderOption)}
        </div>
      )}
    </div>
  )
}

// â”€â”€ Transaction Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const CUSTOM_CATS_KEY = 'finance_custom_cats'

function TxnModal({ txn, ym: _ym, onClose, onSaved, bankAccounts, creditCards }: {
  txn?: FinanceTransaction; ym: string; onClose: () => void; onSaved: () => void
  bankAccounts: BankAccount[]; creditCards: CreditCard[]
}) {
  const [type, setType] = useState<'INCOME' | 'EXPENSE'>(txn?.type ?? 'EXPENSE')
  const [category, setCategory] = useState(txn?.category ?? '')
  const [amount, setAmount] = useState(txn ? String(txn.amount) : '')
  const [date, setDate] = useState(txn?.transactionDate ?? format(new Date(), 'yyyy-MM-dd'))
  const [desc, setDesc] = useState(txn?.description ?? '')
  const [method, setMethod] = useState<typeof PAYMENT_METHODS[number]>(txn?.paymentMethod ?? 'UPI')
  const [newCat, setNewCat] = useState('')
  const [showCatInput, setShowCatInput] = useState(false)

  const initAccount = txn?.creditCardId ? `card:${txn.creditCardId}`
    : txn?.bankAccountId ? `bank:${txn.bankAccountId}` : ''
  const [accountVal, setAccountVal] = useState(initAccount)

  const [customCats, setCustomCats] = useState<{ EXPENSE: string[]; INCOME: string[] }>(() => {
    try { return JSON.parse(localStorage.getItem(CUSTOM_CATS_KEY) || '{}') } catch { return {} }
  })

  const baseCats = type === 'INCOME' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
  const extraCats: string[] = customCats[type] || []

  const persistCats = (updated: { EXPENSE: string[]; INCOME: string[] }) => {
    setCustomCats(updated)
    localStorage.setItem(CUSTOM_CATS_KEY, JSON.stringify(updated))
  }

  const addCustomCat = () => {
    const cat = newCat.trim()
    if (!cat || [...extraCats, ...baseCats].includes(cat)) { setNewCat(''); setShowCatInput(false); return }
    persistCats({ ...customCats, [type]: [...extraCats, cat] })
    setCategory(cat)
    setNewCat('')
    setShowCatInput(false)
  }

  const removeCustomCat = (cat: string) => {
    persistCats({ ...customCats, [type]: extraCats.filter(c => c !== cat) })
    if (category === cat) setCategory('')
  }

  const save = async () => {
    if (!category || !amount) return
    let bankAccountId: string | undefined
    let creditCardId: string | undefined
    if (accountVal.startsWith('bank:')) bankAccountId = accountVal.slice(5)
    else if (accountVal.startsWith('card:')) creditCardId = accountVal.slice(5)
    const data = { type, category, amount: parseFloat(amount), transactionDate: date,
      description: desc || undefined, paymentMethod: method, bankAccountId, creditCardId }
    if (txn) await financeApi.updateTransaction(txn.id, data)
    else await financeApi.createTransaction(data)
    onSaved()
  }

  return (
    <ModalShell title={txn ? 'Edit Transaction' : 'Add Transaction'} onClose={onClose} onSubmit={save}>
      <Field label="Type">
        <div className="grid grid-cols-2 gap-2">
          {(['EXPENSE', 'INCOME'] as const).map(t => (
            <button key={t} onClick={() => { setType(t); setCategory(''); setAccountVal('') }}
              className={cn('py-2 rounded-xl text-sm font-medium transition-colors',
                type === t ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
              {t === 'EXPENSE' ? 'ðŸ“¤ Expense' : 'ðŸ“¥ Income'}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Category">
        <CustomSelect
          value={category}
          onChange={setCategory}
          placeholder="Select category"
          groups={[
            ...(extraCats.length > 0 ? [{ label: 'My Categories', options: extraCats.map(c => ({ value: c, label: c })) }] : []),
            { label: 'Common', options: baseCats.map(c => ({ value: c, label: c })) },
          ]}
        />
        {showCatInput ? (
          <div className="flex gap-1 mt-1.5">
            <input autoFocus value={newCat} onChange={e => setNewCat(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') addCustomCat(); if (e.key === 'Escape') { setShowCatInput(false); setNewCat('') } }}
              placeholder="New category name" className={cn(inp, 'flex-1')} />
            <button onClick={addCustomCat} className="px-3 py-2 bg-primary text-primary-foreground rounded-xl text-sm shrink-0">Add</button>
            <button onClick={() => { setShowCatInput(false); setNewCat('') }} className="px-2 py-2 bg-muted rounded-xl shrink-0">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button onClick={() => setShowCatInput(true)} className="text-xs text-primary mt-1.5 flex items-center gap-1">
            <Plus className="w-3 h-3" /> Add custom category
          </button>
        )}
        {extraCats.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1.5">
            {extraCats.map(c => (
              <span key={c} className="flex items-center gap-1 text-xs bg-primary/10 text-primary rounded-lg px-2 py-0.5">
                {c}
                <button onClick={() => removeCustomCat(c)} className="hover:text-red-500 ml-0.5">
                  <X className="w-2.5 h-2.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </Field>
      <Field label="Amount (â‚¹)">
        <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0" className={inp} />
      </Field>
      <Field label="Date">
        <input type="date" value={date} onChange={e => setDate(e.target.value)} className={inp} />
      </Field>
      <Field label={type === 'EXPENSE' ? 'Paid from (optional)' : 'Credited to (optional)'}>
        <CustomSelect
          value={accountVal}
          onChange={setAccountVal}
          placeholder="â€” None â€”"
          nullable
          groups={type === 'EXPENSE' ? [
            ...(bankAccounts.length > 0 ? [{ label: 'Bank Accounts', options: bankAccounts.map(a => ({ value: `bank:${a.id}`, label: `${a.accountName} Â· ${a.bankName}` })) }] : []),
            ...(creditCards.length > 0 ? [{ label: 'Credit Cards', options: creditCards.map(c => ({ value: `card:${c.id}`, label: `${c.cardName}${c.lastFourDigits ? ` Â·Â·Â·Â·${c.lastFourDigits}` : ''} Â· ${c.bankName}` })) }] : []),
          ] : undefined}
          options={type === 'INCOME' ? bankAccounts.map(a => ({ value: `bank:${a.id}`, label: `${a.accountName} Â· ${a.bankName}` })) : undefined}
        />
      </Field>
      <Field label="Payment Method">
        <div className="grid grid-cols-5 gap-1.5">
          {PAYMENT_METHODS.map(m => (
            <button key={m} type="button" onClick={() => setMethod(m)}
              className={cn('py-2 rounded-xl text-xs font-medium transition-colors',
                method === m ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80')}>
              {m}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Description (optional)">
        <input value={desc} onChange={e => setDesc(e.target.value)} placeholder="e.g. Swiggy order" className={inp} />
      </Field>
    </ModalShell>
  )
}

// â”€â”€ Bank Account Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function BankModal({ account, onClose, onSaved }: {
  account?: BankAccount; onClose: () => void; onSaved: () => void
}) {
  const [bankName, setBankName] = useState(account?.bankName ?? '')
  const [accountName, setAccountName] = useState(account?.accountName ?? '')
  const [accountType, setAccountType] = useState<typeof ACCOUNT_TYPES[number]>(account?.accountType ?? 'SAVINGS')
  const [lastFour, setLastFour] = useState(account?.lastFourDigits ?? '')
  const [balance, setBalance] = useState(account ? String(account.balance) : '')
  const [isPrimary, setIsPrimary] = useState(account?.isPrimary ?? false)

  const save = async () => {
    if (!bankName || !accountName) return
    const data = { bankName, accountName, accountType, lastFourDigits: lastFour || undefined,
      balance: parseFloat(balance) || 0, isPrimary }
    if (account) await financeApi.updateBankAccount(account.id, data)
    else await financeApi.createBankAccount(data)
    onSaved()
  }

  return (
    <ModalShell title={account ? 'Edit Account' : 'Add Bank Account'} onClose={onClose} onSubmit={save}>
      <Field label="Bank Name">
        <input value={bankName} onChange={e => setBankName(e.target.value)} placeholder="e.g. HDFC Bank" className={inp} />
      </Field>
      <Field label="Account Name">
        <input value={accountName} onChange={e => setAccountName(e.target.value)} placeholder="e.g. Salary Account" className={inp} />
      </Field>
      <Field label="Account Type">
        <div className="grid grid-cols-4 gap-1.5">
          {ACCOUNT_TYPES.map(t => (
            <button key={t} type="button" onClick={() => setAccountType(t)}
              className={cn('py-2 rounded-xl text-xs font-medium transition-colors',
                accountType === t ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80')}>
              {t}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Last 4 Digits (optional)">
        <input value={lastFour} onChange={e => setLastFour(e.target.value.slice(0, 4))} placeholder="1234" maxLength={4} className={inp} />
      </Field>
      <Field label="Current Balance (â‚¹)">
        <input type="number" value={balance} onChange={e => setBalance(e.target.value)} placeholder="0" className={inp} />
      </Field>
      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" checked={isPrimary} onChange={e => setIsPrimary(e.target.checked)} className="rounded" />
        <span className="text-sm">Set as primary account</span>
      </label>
    </ModalShell>
  )
}

// â”€â”€ Credit Card Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function CardModal({ card, onClose, onSaved }: {
  card?: CreditCard; onClose: () => void; onSaved: () => void
}) {
  const [bankName, setBankName] = useState(card?.bankName ?? '')
  const [cardName, setCardName] = useState(card?.cardName ?? '')
  const [lastFour, setLastFour] = useState(card?.lastFourDigits ?? '')
  const [limit, setLimit] = useState(card ? String(card.creditLimit) : '')
  const [balance, setBalance] = useState(card ? String(card.currentBalance) : '')
  const [stmtDay, setStmtDay] = useState(card?.statementDay ? String(card.statementDay) : '')
  const [dueDay, setDueDay] = useState(card?.dueDay ? String(card.dueDay) : '')
  const [minDue, setMinDue] = useState(card ? String(card.minimumDue) : '')

  const save = async () => {
    if (!bankName || !cardName) return
    const data = { bankName, cardName, lastFourDigits: lastFour || undefined,
      creditLimit: parseFloat(limit) || 0, currentBalance: parseFloat(balance) || 0,
      statementDay: stmtDay ? parseInt(stmtDay) : undefined,
      dueDay: dueDay ? parseInt(dueDay) : undefined,
      minimumDue: parseFloat(minDue) || 0 }
    if (card) await financeApi.updateCreditCard(card.id, data)
    else await financeApi.createCreditCard(data)
    onSaved()
  }

  return (
    <ModalShell title={card ? 'Edit Credit Card' : 'Add Credit Card'} onClose={onClose} onSubmit={save}>
      <Field label="Bank Name">
        <input value={bankName} onChange={e => setBankName(e.target.value)} placeholder="e.g. HDFC" className={inp} />
      </Field>
      <Field label="Card Name">
        <input value={cardName} onChange={e => setCardName(e.target.value)} placeholder="e.g. Regalia Gold" className={inp} />
      </Field>
      <Field label="Last 4 Digits (optional)">
        <input value={lastFour} onChange={e => setLastFour(e.target.value.slice(0, 4))} placeholder="4567" maxLength={4} className={inp} />
      </Field>
      <Field label="Credit Limit (â‚¹)">
        <input type="number" value={limit} onChange={e => setLimit(e.target.value)} placeholder="300000" className={inp} />
      </Field>
      <Field label="Outstanding Balance (â‚¹)">
        <input type="number" value={balance} onChange={e => setBalance(e.target.value)} placeholder="0" className={inp} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Statement Day">
          <input type="number" min={1} max={31} value={stmtDay} onChange={e => setStmtDay(e.target.value)} placeholder="1â€“31" className={inp} />
        </Field>
        <Field label="Due Day">
          <input type="number" min={1} max={31} value={dueDay} onChange={e => setDueDay(e.target.value)} placeholder="1â€“31" className={inp} />
        </Field>
      </div>
      <Field label="Minimum Due (â‚¹)">
        <input type="number" value={minDue} onChange={e => setMinDue(e.target.value)} placeholder="0" className={inp} />
      </Field>
    </ModalShell>
  )
}

// â”€â”€ Loan Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function LoanModal({ loan, onClose, onSaved }: {
  loan?: Loan; onClose: () => void; onSaved: () => void
}) {
  const [loanType, setLoanType] = useState<typeof LOAN_TYPES[number]>(loan?.loanType ?? 'PERSONAL')
  const [lender, setLender] = useState(loan?.lenderName ?? '')
  const [principal, setPrincipal] = useState(loan ? String(loan.principalAmount) : '')
  const [outstanding, setOutstanding] = useState(loan ? String(loan.outstandingBalance) : '')
  const [rate, setRate] = useState(loan?.interestRate ? String(loan.interestRate) : '')
  const [emi, setEmi] = useState(loan ? String(loan.emiAmount) : '')
  const [emiDay, setEmiDay] = useState(loan?.emiDay ? String(loan.emiDay) : '')
  const [startDate, setStartDate] = useState(loan?.startDate ?? '')
  const [endDate, setEndDate] = useState(loan?.endDate ?? '')

  const save = async () => {
    if (!lender || !emi) return
    const data = { loanType, lenderName: lender,
      principalAmount: parseFloat(principal) || 0, outstandingBalance: parseFloat(outstanding) || 0,
      interestRate: rate ? parseFloat(rate) : undefined,
      emiAmount: parseFloat(emi) || 0, emiDay: emiDay ? parseInt(emiDay) : undefined,
      startDate: startDate || undefined, endDate: endDate || undefined }
    if (loan) await financeApi.updateLoan(loan.id, data)
    else await financeApi.createLoan(data)
    onSaved()
  }

  return (
    <ModalShell title={loan ? 'Edit Loan' : 'Add Loan / EMI'} onClose={onClose} onSubmit={save}>
      <Field label="Loan Type">
        <div className="grid grid-cols-3 gap-1.5">
          {LOAN_TYPES.map(t => (
            <button key={t} type="button" onClick={() => setLoanType(t)}
              className={cn('py-2 rounded-xl text-xs font-medium transition-colors',
                loanType === t ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80')}>
              {t}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Lender / Bank">
        <input value={lender} onChange={e => setLender(e.target.value)} placeholder="e.g. SBI Home Loan" className={inp} />
      </Field>
      <Field label="Principal Amount (â‚¹)">
        <input type="number" value={principal} onChange={e => setPrincipal(e.target.value)} placeholder="2500000" className={inp} />
      </Field>
      <Field label="Outstanding Balance (â‚¹)">
        <input type="number" value={outstanding} onChange={e => setOutstanding(e.target.value)} placeholder="2200000" className={inp} />
      </Field>
      <Field label="Interest Rate (% p.a.)">
        <input type="number" value={rate} onChange={e => setRate(e.target.value)} placeholder="8.5" className={inp} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="EMI Amount (â‚¹)">
          <input type="number" value={emi} onChange={e => setEmi(e.target.value)} placeholder="28000" className={inp} />
        </Field>
        <Field label="EMI Debit Day">
          <input type="number" min={1} max={31} value={emiDay} onChange={e => setEmiDay(e.target.value)} placeholder="5" className={inp} />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Start Date">
          <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className={inp} />
        </Field>
        <Field label="End Date">
          <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className={inp} />
        </Field>
      </div>
    </ModalShell>
  )
}

// â”€â”€ Salary Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function SalaryModal({ salary, onClose, onSaved }: {
  salary?: SalaryProfile; onClose: () => void; onSaved: () => void
}) {
  const [employer, setEmployer] = useState(salary?.employerName ?? '')
  const [gross, setGross] = useState(salary?.grossSalary ? String(salary.grossSalary) : '')
  const [basic, setBasic] = useState(salary?.basicSalary ? String(salary.basicSalary) : '')
  const [hra, setHra] = useState(salary?.hra ? String(salary.hra) : '')
  const [da, setDa] = useState(salary?.da ? String(salary.da) : '')
  const [special, setSpecial] = useState(salary?.specialAllowance ? String(salary.specialAllowance) : '')
  const [pf, setPf] = useState(salary?.pfDeduction ? String(salary.pfDeduction) : '')
  const [tds, setTds] = useState(salary?.incomeTaxTds ? String(salary.incomeTaxTds) : '')
  const [pt, setPt] = useState(salary?.professionalTax ? String(salary.professionalTax) : '')
  const [other, setOther] = useState(salary?.otherDeductions ? String(salary.otherDeductions) : '')
  const [net, setNet] = useState(salary?.netSalary ? String(salary.netSalary) : '')
  const [creditDay, setCreditDay] = useState(salary?.creditDay ? String(salary.creditDay) : '1')

  const computeNet = () => {
    const g = parseFloat(gross) || 0
    const deductions = (parseFloat(pf) || 0) + (parseFloat(tds) || 0) + (parseFloat(pt) || 0) + (parseFloat(other) || 0)
    setNet(String(g - deductions))
  }

  const save = async () => {
    const data = {
      employerName: employer || undefined,
      grossSalary: parseFloat(gross) || 0, basicSalary: parseFloat(basic) || 0,
      hra: parseFloat(hra) || 0, da: parseFloat(da) || 0,
      specialAllowance: parseFloat(special) || 0, pfDeduction: parseFloat(pf) || 0,
      incomeTaxTds: parseFloat(tds) || 0, professionalTax: parseFloat(pt) || 0,
      otherDeductions: parseFloat(other) || 0,
      netSalary: parseFloat(net) || 0, creditDay: parseInt(creditDay) || 1,
    }
    await financeApi.saveSalary(data)
    onSaved()
  }

  return (
    <ModalShell title="Salary Profile" onClose={onClose} onSubmit={save}>
      <Field label="Employer Name (optional)">
        <input value={employer} onChange={e => setEmployer(e.target.value)} placeholder="e.g. Infosys Ltd" className={inp} />
      </Field>
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide pt-1">Earnings</p>
      <Field label="Gross / CTC (â‚¹/month)">
        <input type="number" value={gross} onChange={e => setGross(e.target.value)} placeholder="100000" className={inp} />
      </Field>
      <Field label="Basic Salary (â‚¹)">
        <input type="number" value={basic} onChange={e => setBasic(e.target.value)} placeholder="40000" className={inp} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="HRA (â‚¹)">
          <input type="number" value={hra} onChange={e => setHra(e.target.value)} placeholder="20000" className={inp} />
        </Field>
        <Field label="DA (â‚¹)">
          <input type="number" value={da} onChange={e => setDa(e.target.value)} placeholder="0" className={inp} />
        </Field>
      </div>
      <Field label="Special Allowance (â‚¹)">
        <input type="number" value={special} onChange={e => setSpecial(e.target.value)} placeholder="30000" className={inp} />
      </Field>
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide pt-1">Deductions</p>
      <div className="grid grid-cols-2 gap-3">
        <Field label="PF (Employee) (â‚¹)">
          <input type="number" value={pf} onChange={e => setPf(e.target.value)} placeholder="7500" className={inp} />
        </Field>
        <Field label="Income Tax / TDS (â‚¹)">
          <input type="number" value={tds} onChange={e => setTds(e.target.value)} placeholder="5000" className={inp} />
        </Field>
        <Field label="Professional Tax (â‚¹)">
          <input type="number" value={pt} onChange={e => setPt(e.target.value)} placeholder="200" className={inp} />
        </Field>
        <Field label="Other Deductions (â‚¹)">
          <input type="number" value={other} onChange={e => setOther(e.target.value)} placeholder="0" className={inp} />
        </Field>
      </div>
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <Field label="Net In-Hand (â‚¹)">
            <input type="number" value={net} onChange={e => setNet(e.target.value)} placeholder="85000" className={inp} />
          </Field>
        </div>
        <button onClick={computeNet}
          className="text-xs text-primary border border-primary/30 px-3 py-2 rounded-xl mb-0.5 shrink-0">
          Auto-calculate
        </button>
      </div>
      <Field label="Salary Credit Day (1â€“31)">
        <input type="number" min={1} max={31} value={creditDay} onChange={e => setCreditDay(e.target.value)} className={inp} />
      </Field>
    </ModalShell>
  )
}

// â”€â”€ Debt Slice Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function DebtModal({ slice, onClose, onSaved }: {
  slice?: DebtSlice; onClose: () => void; onSaved: () => void
}) {
  const [label, setLabel] = useState(slice?.label ?? '')
  const [personName, setPersonName] = useState(slice?.personName ?? '')
  const [type, setType] = useState<'BORROWED' | 'LENT'>(slice?.type ?? 'BORROWED')
  const [amount, setAmount] = useState(slice?.totalAmount ? String(slice.totalAmount) : '')
  const [date, setDate] = useState(slice?.createdDate ?? format(new Date(), 'yyyy-MM-dd'))
  const [notes, setNotes] = useState(slice?.notes ?? '')

  const save = async () => {
    if (!label || !amount) return
    const data = { label, personName: personName || undefined, type,
      totalAmount: parseFloat(amount), createdDate: date, notes: notes || undefined }
    if (slice) await debtApi.update(slice.id, data)
    else await debtApi.create(data)
    onSaved()
  }

  return (
    <ModalShell title={slice ? 'Edit Loan Slice' : 'Add Loan Slice'} onClose={onClose} onSubmit={save}>
      <Field label="Type">
        <div className="grid grid-cols-2 gap-2">
          {(['BORROWED', 'LENT'] as const).map(t => (
            <button key={t} type="button" onClick={() => setType(t)}
              className={cn('py-2 rounded-xl text-sm font-medium transition-colors',
                type === t ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
              {t === 'BORROWED' ? 'ðŸ“¥ I Borrowed' : 'ðŸ“¤ I Lent'}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Label">
        <input value={label} onChange={e => setLabel(e.target.value)}
          placeholder={type === 'BORROWED' ? 'e.g. Personal loan from Ravi' : 'e.g. Money given to Karthik'}
          className={inp} />
      </Field>
      <Field label="Person Name (optional)">
        <input value={personName} onChange={e => setPersonName(e.target.value)}
          placeholder="Ravi, Karthikâ€¦" className={inp} />
      </Field>
      <Field label="Total Amount (â‚¹)">
        <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="10000" className={inp} />
      </Field>
      <Field label="Date">
        <input type="date" value={date} onChange={e => setDate(e.target.value)} className={inp} />
      </Field>
      <Field label="Notes (optional)">
        <input value={notes} onChange={e => setNotes(e.target.value)}
          placeholder="e.g. Emergency, will repay by Jan" className={inp} />
      </Field>
    </ModalShell>
  )
}

// â”€â”€ Payment Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function PaymentModal({ sliceId, onClose, onSaved }: {
  sliceId: string; onClose: () => void; onSaved: () => void
}) {
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [notes, setNotes] = useState('')

  const save = async () => {
    if (!amount) return
    await debtApi.addPayment(sliceId, {
      amount: parseFloat(amount),
      paymentDate: date,
      notes: notes || undefined,
    })
    onSaved()
  }

  return (
    <ModalShell title="Log Payment" onClose={onClose} onSubmit={save}>
      <Field label="Amount Paid (â‚¹)">
        <input type="number" autoFocus value={amount} onChange={e => setAmount(e.target.value)}
          placeholder="500" className={inp} />
      </Field>
      <Field label="Date">
        <input type="date" value={date} onChange={e => setDate(e.target.value)} className={inp} />
      </Field>
      <Field label="Notes (optional)">
        <input value={notes} onChange={e => setNotes(e.target.value)}
          placeholder="e.g. Cash payment, partial" className={inp} />
      </Field>
    </ModalShell>
  )
}




