export type ExpenseCategory =
  | 'Food'
  | 'Transportation'
  | 'Shopping'
  | 'Bills'
  | 'Health'
  | 'Education'
  | 'Other'

export interface Expense {
  id: string
  title: string
  category: ExpenseCategory
  amount: number
  date: Date
  time: string
  paymentMethod: string
}

export interface PersonalNote {
  id: string
  title: string
  preview: string
  tag: string
  date: Date
}

export interface SpendingPoint {
  month: string
  amount: number
}

export interface CategoryTotal {
  category: ExpenseCategory
  amount: number
}

export interface DashboardSummary {
  todayTotal: number
  weekTotal: number
  monthTotal: number
  monthTransactions: number
}
