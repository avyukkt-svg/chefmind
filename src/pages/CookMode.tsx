import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Timer as TimerIcon,
  Check,
} from 'lucide-react'
import { useSession } from '@/session'
import { useStore } from '@/store'

// Distraction-free, step-by-step cooking mode. Big readable steps, a per-step
// timer, and clear progress — no voice, fully manual and reliable.

export default function CookMode() {
  const navigate = useNavigate()
  const recipe = useSession((s) => s.activeRecipe)
  const logCooked = useStore((s) => s.logCooked)

  const [step, setStep] = useState(0)
  const [finished, setFinished] = useState(false)

  // Per-step count-up timer.
  const [seconds, setSeconds] = useState(0)
  const [timerOn, setTimerOn] = useState(false)

  const steps = recipe?.steps ?? []
  const total = steps.length

  useEffect(() => {
    if (!recipe) navigate('/app', { replace: true })
  }, [recipe, navigate])

  useEffect(() => {
    if (!timerOn) return
    const id = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(id)
  }, [timerOn])

  const goTo = (i: number) => {
    setStep(Math.max(0, Math.min(total - 1, i)))
    setSeconds(0)
    setTimerOn(false)
  }

  const next = () => {
    if (step >= total - 1) {
      setFinished(true)
      if (recipe) logCooked(recipe)
      return
    }
    goTo(step + 1)
  }
  const prev = () => goTo(step - 1)

  if (!recipe) return null

  const progress = total ? ((step + (finished ? 1 : 0)) / total) * 100 : 0
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0')
  const ss = String(seconds % 60).padStart(2, '0')

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-gradient-to-b from-orange-50 to-white">
      {/* Header */}
      <header className="safe-top flex items-center justify-between px-4 pt-3">
        <button
          onClick={() => navigate(-1)}
          aria-label="Back"
          className="grid h-10 w-10 place-items-center rounded-full bg-white/70 text-ink shadow-soft"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <span className="rounded-full bg-white/70 px-3 py-1.5 text-xs font-semibold text-ink shadow-soft">
          Cooking mode
        </span>
        <button
          onClick={() => navigate('/recipe')}
          aria-label="Close cooking mode"
          className="grid h-10 w-10 place-items-center rounded-full bg-white/70 text-ink shadow-soft"
        >
          <X className="h-5 w-5" />
        </button>
      </header>

      {/* Title + progress */}
      <div className="px-5 pt-4">
        <h1 className="font-display text-xl font-semibold leading-tight text-ink">
          {recipe.title}
        </h1>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-orange-100">
          <motion.div
            className="h-full rounded-full bg-primary"
            animate={{ width: `${progress}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          />
        </div>
        <p className="mt-1.5 text-xs text-muted tabular-nums">
          {finished ? 'Complete' : `Step ${step + 1} of ${total}`}
        </p>
      </div>

      {/* Step body */}
      <div className="flex flex-1 flex-col px-5 py-5">
        <AnimatePresence mode="wait">
          {finished ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-1 flex-col items-center justify-center text-center"
            >
              <CheckCircle2 className="h-16 w-16 text-accent" />
              <h2 className="mt-4 font-display text-2xl font-semibold">All done!</h2>
              <p className="mt-1 text-muted">Enjoy your {recipe.title}.</p>
              <button onClick={() => navigate('/recipe')} className="btn-primary mt-6">
                Back to recipe
              </button>
            </motion.div>
          ) : (
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              className="flex flex-1 flex-col"
            >
              <span className="font-display text-7xl font-semibold leading-none text-primary/15 tabular-nums">
                {String(step + 1).padStart(2, '0')}
              </span>
              <p className="mt-2 font-display text-[22px] font-medium leading-snug text-ink">
                {steps[step]}
              </p>

              {/* Step timer */}
              <div className="mt-auto">
                <div className="card flex items-center gap-3 p-3.5">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary">
                    <TimerIcon className="h-5 w-5" />
                  </span>
                  <span className="flex-1 font-display text-2xl font-semibold tabular-nums">
                    {mm}:{ss}
                  </span>
                  <button
                    onClick={() => setTimerOn((v) => !v)}
                    className="btn-ghost h-10 px-4"
                  >
                    {timerOn ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    {timerOn ? 'Pause' : 'Start'}
                  </button>
                  {seconds > 0 && (
                    <button
                      onClick={() => {
                        setSeconds(0)
                        setTimerOn(false)
                      }}
                      aria-label="Reset timer"
                      className="grid h-10 w-10 place-items-center rounded-xl text-subtle hover:bg-orange-50"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Controls */}
      {!finished && (
        <div className="safe-bottom border-t border-line bg-white/80 px-5 pb-4 pt-3 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <button
              onClick={prev}
              disabled={step === 0}
              className="grid h-13 w-14 shrink-0 place-items-center rounded-2xl border border-line bg-white py-3.5 text-ink disabled:opacity-40"
              aria-label="Previous step"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button onClick={next} className="btn-primary flex-1">
              {step >= total - 1 ? (
                <>
                  <Check className="h-5 w-5" /> Finish
                </>
              ) : (
                <>
                  Next step <ChevronRight className="h-5 w-5" />
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
