import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, Loader2, AlertTriangle } from 'lucide-react'
import { DIET_TAGS, type DietTag } from '@/types'
import { classNames } from '@/lib/util'
import { aiMode } from '@/lib/config'

export function PageIntro({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string
  title: string
  subtitle?: string
}) {
  return (
    <div className="container-app pt-3">
      {eyebrow && (
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          {eyebrow}
        </p>
      )}
      <h1 className="font-display text-[26px] font-semibold leading-tight tracking-tight text-ink">
        {title}
      </h1>
      {subtitle && <p className="mt-1.5 text-[15px] text-muted">{subtitle}</p>}
    </div>
  )
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted">
      {children}
    </h2>
  )
}

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: ReactNode
  title: string
  body: string
  action?: ReactNode
}) {
  return (
    <div className="container-app flex flex-col items-center py-12 text-center">
      <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-primary-soft text-primary">
        {icon}
      </div>
      <h3 className="font-display text-xl font-semibold text-ink">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-xs text-[15px] text-muted">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 text-primary">
      <Loader2 className="h-5 w-5 animate-spin" />
      {label && <span className="text-sm font-medium">{label}</span>}
    </div>
  )
}

export function CookingLoader({ message }: { message: string }) {
  return (
    <div className="container-app py-10">
      <div className="mx-auto flex max-w-xs flex-col items-center text-center">
        <div className="relative mb-5 grid h-16 w-16 place-items-center">
          <span className="absolute inset-0 rounded-full bg-primary/20 animate-pulse-ring" />
          <span className="grid h-16 w-16 place-items-center rounded-full bg-primary text-primary-fg">
            <Sparkles className="h-7 w-7" />
          </span>
        </div>
        <p className="font-display text-lg font-semibold text-ink">{message}</p>
        <p className="mt-1 text-sm text-muted">ChefMind is thinking…</p>
      </div>
      <div className="mt-8 space-y-3">
        <div className="skeleton h-5 w-2/3" />
        <div className="skeleton h-24 w-full" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-5/6" />
        <div className="skeleton h-4 w-4/6" />
      </div>
    </div>
  )
}

export function DietPicker({
  value,
  onChange,
}: {
  value: DietTag[]
  onChange: (tags: DietTag[]) => void
}) {
  const toggle = (t: DietTag) =>
    onChange(value.includes(t) ? value.filter((x) => x !== t) : [...value, t])
  return (
    <div className="flex flex-wrap gap-2">
      {DIET_TAGS.map((t) => {
        const on = value.includes(t)
        return (
          <button
            key={t}
            type="button"
            aria-pressed={on}
            onClick={() => toggle(t)}
            className={classNames('chip', on && 'chip-on')}
          >
            {t}
          </button>
        )
      })}
    </div>
  )
}

/** Surfaced when no AI transport is configured. */
export function AiNotice() {
  if (aiMode !== 'none') return null
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="container-app"
    >
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
        <div className="text-sm leading-relaxed">
          <strong>AI isn’t connected yet.</strong> Add your Groq keys to{' '}
          <code className="rounded bg-amber-100 px-1">.env</code> for local use,
          or deploy the Supabase proxy (see <code>README.md</code>). Saved data
          and the UI still work without it.
        </div>
      </div>
    </motion.div>
  )
}
