import {
  BookOpen,
  BusFront,
  Coffee,
  HeartPulse,
  House,
  ReceiptText,
  ShoppingBag,
  StickyNote,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Expense, ExpenseCategory, PersonalNote } from '../types/dashboard'
import { formatNpr } from '../utils/formatCurrency'

const categoryIcons: Record<ExpenseCategory, LucideIcon> = {
  Food: Coffee,
  Transportation: BusFront,
  Shopping: ShoppingBag,
  Bills: House,
  Health: HeartPulse,
  Education: BookOpen,
  Other: ReceiptText,
}

const categoryTones: Record<ExpenseCategory, string> = {
  Food: 'food',
  Transportation: 'transport',
  Shopping: 'shopping',
  Bills: 'bills',
  Health: 'health',
  Education: 'education',
  Other: 'other',
}

const formatExpenseDate = (date: Date, time: string): string => {
  const today = new Date()
  if (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  ) {
    return `Today, ${time}`
  }

  return `${date.toLocaleDateString('en', { month: 'short', day: 'numeric' })}, ${time}`
}

const formatNoteDate = (date: Date): string => {
  const today = new Date()
  if (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  ) {
    return 'Today'
  }

  return date.toLocaleDateString('en', { month: 'short', day: 'numeric' })
}

interface RecentActivityProps {
  expenses: Expense[]
  notes: PersonalNote[]
}

function RecentActivity({ expenses, notes }: RecentActivityProps) {
  return (
    <div className="activity-grid">
      <section className="panel activity-panel" aria-labelledby="transactions-title">
        <div className="panel-heading activity-heading">
          <div>
            <p className="eyebrow">YOUR LATEST ACTIVITY</p>
            <h2 id="transactions-title">Recent transactions</h2>
          </div>
          <span className="subtle-count">{expenses.length} shown</span>
        </div>
        {expenses.length > 0 ? (
          <ul className="transaction-list">
            {expenses.map((expense) => {
              const Icon = categoryIcons[expense.category]
              return (
                <li className="transaction-row" key={expense.id}>
                  <span className={`transaction-icon ${categoryTones[expense.category]}`}>
                    <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <div className="transaction-copy">
                    <strong>{expense.title}</strong>
                    <span>{formatExpenseDate(expense.date, expense.time)}</span>
                  </div>
                  <div className="transaction-amount">
                    <strong>− {formatNpr(expense.amount)}</strong>
                    <span>{expense.paymentMethod}</span>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="empty-list">No transactions to show yet.</div>
        )}
      </section>

      <section className="panel notes-panel" aria-labelledby="notes-title">
        <div className="panel-heading activity-heading">
          <div>
            <p className="eyebrow">A THOUGHT TO KEEP</p>
            <h2 id="notes-title">Recent notes</h2>
          </div>
          <span className="notes-mark" aria-hidden="true">
            <StickyNote size={17} />
          </span>
        </div>
        {notes.length > 0 ? (
          <ul className="notes-list">
            {notes.map((note) => (
              <li className="note-row" key={note.id}>
                <div className="note-row-top">
                  <strong>{note.title}</strong>
                  <span>{formatNoteDate(note.date)}</span>
                </div>
                <p>{note.preview}</p>
                <span className="note-tag">{note.tag}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty-list">Your saved notes will show up here.</div>
        )}
      </section>
    </div>
  )
}

export default RecentActivity
