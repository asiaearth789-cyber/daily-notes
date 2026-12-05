import type {
  CategoryTotal,
  DashboardSummary,
  Expense,
  ExpenseCategory,
  PersonalNote,
  SpendingPoint,
} from '../types/dashboard'

const daysAgo = (days: number): Date => {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return date
}

export const expenses: Expense[] = [
  { id: 'e1', title: 'Coffee & breakfast', category: 'Food', amount: 320, date: daysAgo(0), time: '9:42 AM', paymentMethod: 'eSewa' },
  { id: 'e2', title: 'Lunch with Samira', category: 'Food', amount: 680, date: daysAgo(0), time: '1:18 PM', paymentMethod: 'Cash' },
  { id: 'e3', title: 'Weekly groceries', category: 'Shopping', amount: 2450, date: daysAgo(1), time: '6:05 PM', paymentMethod: 'Khalti' },
  { id: 'e4', title: 'Ride to office', category: 'Transportation', amount: 380, date: daysAgo(2), time: '8:30 AM', paymentMethod: 'Cash' },
  { id: 'e5', title: 'Electricity bill', category: 'Bills', amount: 4200, date: daysAgo(4), time: '11:12 AM', paymentMethod: 'Mobile banking' },
  { id: 'e6', title: 'Pharmacy essentials', category: 'Health', amount: 850, date: daysAgo(7), time: '4:26 PM', paymentMethod: 'Cash' },
  { id: 'e7', title: 'Dinner at Thamel', category: 'Food', amount: 1250, date: daysAgo(9), time: '8:14 PM', paymentMethod: 'Card' },
  { id: 'e8', title: 'Winter jacket', category: 'Shopping', amount: 3500, date: daysAgo(11), time: '3:40 PM', paymentMethod: 'Card' },
  { id: 'e9', title: 'Internet subscription', category: 'Bills', amount: 1500, date: daysAgo(14), time: '10:00 AM', paymentMethod: 'Mobile banking' },
  { id: 'e10', title: 'Online course', category: 'Education', amount: 6000, date: daysAgo(17), time: '2:52 PM', paymentMethod: 'Card' },
  { id: 'e11', title: 'Taxi home', category: 'Transportation', amount: 540, date: daysAgo(20), time: '9:05 PM', paymentMethod: 'Cash' },
  { id: 'e12', title: 'Home supplies', category: 'Other', amount: 2400, date: daysAgo(25), time: '5:30 PM', paymentMethod: 'eSewa' },
  { id: 'e13', title: 'Parking', category: 'Transportation', amount: 450, date: daysAgo(28), time: '12:20 PM', paymentMethod: 'Cash' },
]

export const notes: PersonalNote[] = [
  {
    id: 'n1',
    title: 'Kathmandu weekend',
    preview: 'A few places to visit and remember to book the table for Saturday.',
    tag: 'Personal',
    date: daysAgo(0),
  },
  {
    id: 'n2',
    title: 'Books to pick up',
    preview: 'The Creative Act, Atomic Habits, and a notebook for class.',
    tag: 'Reading list',
    date: daysAgo(1),
  },
  {
    id: 'n3',
    title: 'Subscription renewal',
    preview: 'Review the streaming plan before it renews next month.',
    tag: 'Reminder',
    date: daysAgo(3),
  },
]

const categoryOrder: ExpenseCategory[] = [
  'Food',
  'Transportation',
  'Shopping',
  'Bills',
  'Health',
  'Education',
  'Other',
]

const isSameDay = (first: Date, second: Date): boolean =>
  first.getFullYear() === second.getFullYear() &&
  first.getMonth() === second.getMonth() &&
  first.getDate() === second.getDate()

const isSameMonth = (first: Date, second: Date): boolean =>
  first.getFullYear() === second.getFullYear() &&
  first.getMonth() === second.getMonth()

const startOfWeek = (date: Date): Date => {
  const start = new Date(date)
  const dayFromMonday = (start.getDay() + 6) % 7
  start.setDate(start.getDate() - dayFromMonday)
  start.setHours(0, 0, 0, 0)
  return start
}

export const getDashboardSummary = (
  records: Expense[],
  today = new Date(),
): DashboardSummary => {
  const currentMonthRecords = records.filter((expense) =>
    isSameMonth(expense.date, today),
  )
  const weekStart = startOfWeek(today)

  return {
    todayTotal: records
      .filter((expense) => isSameDay(expense.date, today))
      .reduce((total, expense) => total + expense.amount, 0),
    weekTotal: records
      .filter((expense) => expense.date >= weekStart && expense.date <= today)
      .reduce((total, expense) => total + expense.amount, 0),
    monthTotal: currentMonthRecords.reduce(
      (total, expense) => total + expense.amount,
      0,
    ),
    monthTransactions: currentMonthRecords.length,
  }
}

export const getCategoryTotals = (
  records: Expense[],
  today = new Date(),
): CategoryTotal[] => {
  const totals = new Map<ExpenseCategory, number>()

  records
    .filter((expense) => isSameMonth(expense.date, today))
    .forEach((expense) => {
      totals.set(
        expense.category,
        (totals.get(expense.category) ?? 0) + expense.amount,
      )
    })

  return categoryOrder
    .map((category) => ({ category, amount: totals.get(category) ?? 0 }))
    .filter((categoryTotal) => categoryTotal.amount > 0)
    .sort((first, second) => second.amount - first.amount)
}

export const getMonthlySpending = (
  records: Expense[],
  today = new Date(),
): SpendingPoint[] => {
  const points: SpendingPoint[] = []

  for (let monthOffset = 5; monthOffset >= 0; monthOffset -= 1) {
    const date = new Date(today.getFullYear(), today.getMonth() - monthOffset, 1)
    const monthRecords = records.filter(
      (expense) =>
        expense.date.getFullYear() === date.getFullYear() &&
        expense.date.getMonth() === date.getMonth(),
    )
    const isCurrentMonth = monthOffset === 0

    points.push({
      month: date.toLocaleDateString('en', { month: 'short' }),
      amount: isCurrentMonth
        ? monthRecords.reduce((total, expense) => total + expense.amount, 0)
        : [31800, 27600, 35400, 29900, 38200][5 - monthOffset],
    })
  }

  return points
}
