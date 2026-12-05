import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  CreditCard,
  Moon,
  Sun,
  Wallet,
} from 'lucide-react'
import { expenses, getCategoryTotals, getDashboardSummary, getMonthlySpending, notes } from '../data/dashboardData'
import { formatNpr } from '../utils/formatCurrency'
import CategoryBreakdown from '../components/CategoryBreakdown'
import RecentActivity from '../components/RecentActivity'
import SpendingChart from '../components/SpendingChart'
import StatCard from '../components/StatCard'

interface DashboardPageProps {
  isDark: boolean
  onThemeToggle: () => void
}

const dateFormatter = new Intl.DateTimeFormat('en', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
})

function DashboardPage({ isDark, onThemeToggle }: DashboardPageProps) {
  const summary = getDashboardSummary(expenses)
  const categoryTotals = getCategoryTotals(expenses)
  const monthlySpending = getMonthlySpending(expenses)
  const recentExpenses = expenses.slice(0, 5)

  return (
    <div className="dashboard-page">
      <header className="topbar">
        <a className="brand" href="/" aria-label="SpendNote dashboard">
          <span className="brand-mark">
            <Wallet size={19} strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="brand-name">
            Spend<span>Note</span>
          </span>
        </a>
        <div className="topbar-actions">
          <span className="today-pill">
            <CalendarDays size={15} strokeWidth={1.8} aria-hidden="true" />
            {dateFormatter.format(new Date())}
          </span>
          <button
            className="theme-toggle"
            type="button"
            onClick={onThemeToggle}
            aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
            title={`Switch to ${isDark ? 'light' : 'dark'} theme`}
          >
            {isDark ? (
              <Sun size={18} strokeWidth={1.8} aria-hidden="true" />
            ) : (
              <Moon size={18} strokeWidth={1.8} aria-hidden="true" />
            )}
          </button>
          <div className="avatar" aria-label="Aarya's profile">
            A
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <section className="welcome-row">
          <div>
            <p className="welcome-kicker">YOUR PERSONAL FINANCE SNAPSHOT</p>
            <h1>Good to see you, Aarya<span className="wave">.</span></h1>
            <p className="welcome-subtitle">
              A clearer picture of your money, one day at a time.
            </p>
          </div>
          <div className="welcome-note">
            <span className="welcome-note-icon">
              <CreditCard size={17} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <span>
              <strong>Small steps add up</strong>
              <span>Keep your spending in view.</span>
            </span>
          </div>
        </section>

        <section className="stats-grid" aria-label="Expense summary">
          <StatCard
            label="Spent today"
            value={formatNpr(summary.todayTotal)}
            detail="Across 2 transactions"
            change="+8.2%"
            icon={Wallet}
            tone="green"
          />
          <StatCard
            label="This week"
            value={formatNpr(summary.weekTotal)}
            detail="Since Monday"
            change="On track"
            icon={ArrowUpRight}
            tone="blue"
          />
          <StatCard
            label="This month"
            value={formatNpr(summary.monthTotal)}
            detail="Your monthly spending"
            change="−4.6%"
            icon={ArrowDownRight}
            tone="violet"
          />
          <StatCard
            label="Transactions"
            value={String(summary.monthTransactions)}
            detail="Recorded this month"
            change="This month"
            icon={CreditCard}
            tone="amber"
          />
        </section>

        <section className="charts-grid" aria-label="Spending analytics">
          <SpendingChart data={monthlySpending} />
          <CategoryBreakdown data={categoryTotals} />
        </section>

        <RecentActivity expenses={recentExpenses} notes={notes} />

        <footer className="dashboard-footer">
          <span>Made for a little more peace of mind.</span>
          <span className="footer-currency">All amounts in NPR</span>
        </footer>
      </main>
    </div>
  )
}

export default DashboardPage
