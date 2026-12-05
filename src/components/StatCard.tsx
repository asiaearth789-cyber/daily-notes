import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  label: string
  value: string
  detail: string
  change: string
  icon: LucideIcon
  tone: 'green' | 'blue' | 'violet' | 'amber'
}

function StatCard({
  label,
  value,
  detail,
  change,
  icon: Icon,
  tone,
}: StatCardProps) {
  return (
    <article className="stat-card">
      <div className="stat-card-top">
        <span className={`stat-icon ${tone}`}>
          <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
        </span>
        <span className="stat-change">{change}</span>
      </div>
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
      <p className="stat-detail">{detail}</p>
    </article>
  )
}

export default StatCard
