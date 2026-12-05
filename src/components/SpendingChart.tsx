import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { SpendingPoint } from '../types/dashboard'
import { formatCompactNpr, formatNpr } from '../utils/formatCurrency'

interface SpendingChartProps {
  data: SpendingPoint[]
}

function SpendingChart({ data }: SpendingChartProps) {
  return (
    <section className="panel spending-panel" aria-labelledby="spending-title">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h2 id="spending-title">Monthly spending</h2>
        </div>
        <span className="chart-period">Last 6 months</span>
      </div>
      <div className="spending-chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 12, right: 4, left: -16, bottom: 0 }}
            barCategoryGap="34%"
          >
            <CartesianGrid
              vertical={false}
              stroke="var(--chart-grid)"
              strokeDasharray="3 5"
            />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--muted)', fontSize: 12 }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--muted)', fontSize: 11 }}
              tickFormatter={(value: number) => formatCompactNpr(value)}
              tickCount={5}
            />
            <Tooltip
              cursor={{ fill: 'var(--chart-hover)' }}
              formatter={(value) => [formatNpr(Number(value)), 'Spent']}
              contentStyle={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: 12,
                boxShadow: 'var(--shadow-soft)',
                color: 'var(--text)',
                fontSize: 12,
              }}
              labelStyle={{ color: 'var(--muted)', marginBottom: 4 }}
            />
            <Bar
              dataKey="amount"
              fill="var(--accent)"
              radius={[5, 5, 0, 0]}
              maxBarSize={34}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="chart-footnote">
        <span className="chart-dot" aria-hidden="true" />
        <span>Expenses by month</span>
      </div>
    </section>
  )
}

export default SpendingChart
