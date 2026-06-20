import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import type { Nutrition } from '@/types'

// Macro split donut + a per-nutrient breakdown. Colors are distinguishable and
// every value is also shown as text (never color-only).

const MACRO_COLORS = {
  protein: '#059669', // emerald
  carbs: '#EA580C', // orange
  fat: '#F59E0B', // amber
}

export function NutritionChart({ n }: { n: Nutrition }) {
  const data = [
    { key: 'protein', label: 'Protein', grams: n.protein, color: MACRO_COLORS.protein },
    { key: 'carbs', label: 'Carbs', grams: n.carbs, color: MACRO_COLORS.carbs },
    { key: 'fat', label: 'Fat', grams: n.fat, color: MACRO_COLORS.fat },
  ]
  const totalMacro = data.reduce((s, d) => s + d.grams, 0) || 1

  return (
    <div className="card p-5">
      <div className="flex items-center gap-5">
        <div className="relative h-28 w-28 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="grams"
                innerRadius={38}
                outerRadius={56}
                paddingAngle={2}
                stroke="none"
                startAngle={90}
                endAngle={-270}
                isAnimationActive={!prefersReducedMotion()}
              >
                {data.map((d) => (
                  <Cell key={d.key} fill={d.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-2xl font-semibold leading-none tabular-nums">
              {n.calories}
            </span>
            <span className="text-[11px] font-medium text-muted">kcal</span>
          </div>
        </div>

        <ul className="flex-1 space-y-2">
          {data.map((d) => (
            <li key={d.key} className="flex items-center gap-2.5">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: d.color }}
              />
              <span className="flex-1 text-sm text-muted">{d.label}</span>
              <span className="text-sm font-semibold tabular-nums text-ink">
                {d.grams} g
              </span>
              <span className="w-9 text-right text-xs tabular-nums text-subtle">
                {Math.round((d.grams / totalMacro) * 100)}%
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-line pt-4">
        <Stat label="Fiber" value={`${n.fiber} g`} />
        <Stat label="Sodium" value={`${n.sodium} mg`} />
        <Stat label="Calories" value={`${n.calories}`} />
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-orange-50/60 px-3 py-2.5 text-center">
      <div className="font-display text-lg font-semibold tabular-nums text-ink">
        {value}
      </div>
      <div className="text-[11px] font-medium uppercase tracking-wide text-muted">
        {label}
      </div>
    </div>
  )
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  )
}
