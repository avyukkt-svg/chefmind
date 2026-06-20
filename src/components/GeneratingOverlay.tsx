import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChefHat } from 'lucide-react'
import { useSession } from '@/session'

// Full-screen, intentionally non-dismissable overlay shown while ChefMind
// generates. It blocks the back button (re-pushes history on popstate), locks
// page scroll, and exposes no close control. It clears itself the moment
// generation finishes or fails.

const STAGES = [
  'Gathering fresh ingredients',
  'Balancing the flavors',
  'Calculating nutrition',
  'Writing the method',
  'Plating it up',
]

export function GeneratingOverlay() {
  const generating = useSession((s) => s.generating)
  const message = useSession((s) => s.genMessage)
  const [stage, setStage] = useState(0)

  // Rotate the reassurance copy.
  useEffect(() => {
    if (!generating) {
      setStage(0)
      return
    }
    const id = setInterval(() => setStage((s) => (s + 1) % STAGES.length), 1800)
    return () => clearInterval(id)
  }, [generating])

  // Trap the user: block back navigation + lock scroll while generating.
  useEffect(() => {
    if (!generating) return
    const url = window.location.href
    window.history.pushState(null, '', url)
    const onPop = () => window.history.pushState(null, '', url)
    window.addEventListener('popstate', onPop)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('popstate', onPop)
      document.body.style.overflow = prevOverflow
    }
  }, [generating])

  return (
    <AnimatePresence>
      {generating && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[999] flex flex-col items-center justify-center bg-gradient-to-b from-orange-500 to-orange-600 px-8 text-center text-white"
          role="alertdialog"
          aria-modal="true"
          aria-label="Generating, please wait"
          // Swallow gestures/keys so nothing behind reacts.
          onTouchMove={(e) => e.preventDefault()}
        >
          {/* Animated chef hat */}
          <div className="relative mb-8 grid h-28 w-28 place-items-center">
            <motion.span
              className="absolute inset-0 rounded-full bg-white/20"
              animate={{ scale: [1, 1.4, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
            />
            <motion.span
              className="absolute inset-2 rounded-full bg-white/20"
              animate={{ scale: [1, 1.25, 1], opacity: [0.6, 0.1, 0.6] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut', delay: 0.3 }}
            />
            <motion.span
              className="relative grid h-24 w-24 place-items-center rounded-full bg-white text-primary shadow-lift"
              animate={{ rotate: [0, -8, 8, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ChefHat className="h-11 w-11" />
            </motion.span>
          </div>

          <h2 className="font-display text-2xl font-semibold">{message}</h2>

          <div className="mt-3 h-6 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.p
                key={stage}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                className="text-[15px] text-white/85"
              >
                {STAGES[stage]}…
              </motion.p>
            </AnimatePresence>
          </div>

          {/* Indeterminate progress bar */}
          <div className="mt-7 h-1.5 w-56 max-w-full overflow-hidden rounded-full bg-white/25">
            <motion.div
              className="h-full w-1/3 rounded-full bg-white"
              animate={{ x: ['-120%', '320%'] }}
              transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>

          <p className="mt-8 text-xs text-white/70">
            Please wait — ChefMind is cooking. This usually takes a few seconds.
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
