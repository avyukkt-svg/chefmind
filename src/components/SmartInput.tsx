import {
  forwardRef,
  useCallback,
  useRef,
  useState,
  type InputHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Sparkles, Undo2, Loader2 } from 'lucide-react'
import { correctText } from '@/lib/ai'
import { aiMode } from '@/lib/config'

// ─────────────────────────────────────────────────────────────────────────
// Text inputs with Groq-powered autocorrect. On blur (or Enter), the text is
// sent to Groq and spelling/typos are fixed in place. A small "Corrected · Undo"
// chip lets the user revert. Autocorrect never blocks typing and silently
// no-ops when AI isn't configured.
// ─────────────────────────────────────────────────────────────────────────

function useAutocorrect(value: string, onValueChange: (v: string) => void) {
  const [busy, setBusy] = useState(false)
  const [undoTo, setUndoTo] = useState<string | null>(null)
  const lastChecked = useRef<string>('')
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const run = useCallback(async () => {
    if (aiMode === 'none') return
    const current = value.trim()
    if (!current || current === lastChecked.current) return
    lastChecked.current = current
    setBusy(true)
    const corrected = await correctText(current)
    setBusy(false)
    if (corrected && corrected !== current) {
      setUndoTo(current)
      onValueChange(corrected)
      lastChecked.current = corrected
      if (hideTimer.current) clearTimeout(hideTimer.current)
      hideTimer.current = setTimeout(() => setUndoTo(null), 6000)
    }
  }, [value, onValueChange])

  const undo = useCallback(() => {
    if (undoTo === null) return
    onValueChange(undoTo)
    lastChecked.current = undoTo
    setUndoTo(null)
  }, [undoTo, onValueChange])

  // Typing again after a correction clears the undo chip and re-arms checking.
  const onUserEdit = useCallback(() => {
    if (undoTo !== null) setUndoTo(null)
    lastChecked.current = ''
  }, [undoTo])

  return { busy, undoTo, run, undo, onUserEdit }
}

function CorrectionChip({
  busy,
  undoTo,
  onUndo,
}: {
  busy: boolean
  undoTo: string | null
  onUndo: () => void
}) {
  return (
    <AnimatePresence>
      {busy && (
        <motion.span
          key="busy"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="mt-1.5 inline-flex items-center gap-1.5 px-1 text-xs text-subtle"
        >
          <Loader2 className="h-3 w-3 animate-spin" /> Checking spelling…
        </motion.span>
      )}
      {!busy && undoTo !== null && (
        <motion.div
          key="undo"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="mt-1.5 inline-flex items-center gap-2 px-1 text-xs"
        >
          <span className="inline-flex items-center gap-1 font-medium text-accent">
            <Sparkles className="h-3 w-3" /> Autocorrected
          </span>
          <button
            type="button"
            onClick={onUndo}
            className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
          >
            <Undo2 className="h-3 w-3" /> Undo “{undoTo}”
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

type SmartInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'onChange'
> & {
  value: string
  onValueChange: (v: string) => void
  /** Run autocorrect when the user presses Enter (in addition to blur). */
  correctOnEnter?: boolean
}

export const SmartInput = forwardRef<HTMLInputElement, SmartInputProps>(
  function SmartInput(
    { value, onValueChange, correctOnEnter, onBlur, onKeyDown, className, ...rest },
    ref,
  ) {
    const ac = useAutocorrect(value, onValueChange)
    return (
      <div>
        <input
          {...rest}
          ref={ref}
          value={value}
          className={className ?? 'field'}
          onChange={(e) => {
            ac.onUserEdit()
            onValueChange(e.target.value)
          }}
          onBlur={(e) => {
            void ac.run()
            onBlur?.(e)
          }}
          onKeyDown={(e) => {
            if (correctOnEnter && e.key === 'Enter') void ac.run()
            onKeyDown?.(e)
          }}
        />
        <CorrectionChip busy={ac.busy} undoTo={ac.undoTo} onUndo={ac.undo} />
      </div>
    )
  },
)

type SmartTextareaProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  'value' | 'onChange'
> & {
  value: string
  onValueChange: (v: string) => void
}

export const SmartTextarea = forwardRef<HTMLTextAreaElement, SmartTextareaProps>(
  function SmartTextarea(
    { value, onValueChange, onBlur, className, ...rest },
    ref,
  ) {
    const ac = useAutocorrect(value, onValueChange)
    return (
      <div>
        <textarea
          {...rest}
          ref={ref}
          value={value}
          className={className ?? 'field'}
          onChange={(e) => {
            ac.onUserEdit()
            onValueChange(e.target.value)
          }}
          onBlur={(e) => {
            void ac.run()
            onBlur?.(e)
          }}
        />
        <CorrectionChip busy={ac.busy} undoTo={ac.undoTo} onUndo={ac.undo} />
      </div>
    )
  },
)
