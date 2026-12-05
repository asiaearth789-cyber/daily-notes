import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { CategoryTotal } from '../types/dashboard'
import { formatNpr } from '../utils/formatCurrency'

const categoryColors: Record<CategoryTotal['category'], string> = {
  Food: '#6f8f78',
  Transportation: '#9b86c7',
  Shopping: '#e5a56d',
  Bills: '#7596bf',
  Health: '#d77f85',
  Education: '#c7a746',
  Other: '#94a1a0',
}

interface CategoryBreakdownProps {
  data: CategoryTotal[]
}

function CategoryBreakdown({ data }: CategoryBreakdownProps) {
  const total = data.reduce((sum, item) => sum + item.amount, 0)

  return (
    <section className="panel category-panel" aria-labelledby="category-title">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">WHERE IT GOES</p>
          <h2 id="category-title">By category</h2>
        </div>
        <span className="chart-period">This month</span>
      </div>
      {data.length > 0 ? (
        <div className="category-content">
          <div className="donut-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="amount"
                  nameKey="category"
                  innerRadius="70%"
                  outerRadius="92%"
                  paddingAngle={3}
                  stroke="none"
                >
                  {data.map((item) => (
                    <Cell
                      key={item.category}
                      fill={categoryColors[item.category]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => formatNpr(Number(value))}
                  contentStyle={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 12,
                    boxShadow: 'var(--shadow-soft)',
                    color: 'var(--text)',
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-total" aria-label={`Total ${formatNpr(total)}`}>
              <span>Total</span>
              <strong>{formatNpr(total)}</strong>
            </div>
          </div>
          <ul className="category-legend">
            {data.map((item) => (
              <li key={item.category}>
                <span
                  className="legend-dot"
                  style={{ backgroundColor: categoryColors[item.category] }}
                  aria-hidden="true"
                />
                <span className="legend-name">{item.category}</span>
                <span className="legend-amount">{formatNpr(item.amount)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="empty-chart">Your category breakdown will appear here.</div>
      )}
    </section>
  )
}

export default CategoryBreakdown
