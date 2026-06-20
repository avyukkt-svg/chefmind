import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'
import { useSession } from '@/session'

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
} as const

const TONE = {
  success: 'text-accent',
  error: 'text-danger',
  info: 'text-primary',
} as const

export function ToastHost() {
  const toasts = useSession((s) => s.toasts)
  const dismiss = useSession((s) => s.dismissToast)

  return (
    <div
      className="safe-bottom pointer-events-none fixed inset-x-0 bottom-24 z-[100] mx-auto flex max-w-md flex-col items-center gap-2 px-5"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = ICONS[t.tone]
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="pointer-events-auto flex w-full items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-lift"
            >
              <Icon className={`h-5 w-5 shrink-0 ${TONE[t.tone]}`} />
              <p className="flex-1 text-sm font-medium text-ink">{t.message}</p>
              <button
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss"
                className="text-subtle hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
