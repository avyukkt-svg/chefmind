import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Trash2, Refrigerator, Sparkles, Clock } from 'lucide-react'
import { useStore } from '@/store'
import { useSession } from '@/session'
import { cookWithIngredients, correctText } from '@/lib/ai'
import { PageIntro, EmptyState, Spinner } from '@/components/common'
import { daysUntil, classNames } from '@/lib/util'

export default function Fridge() {
  const navigate = useNavigate()
  const fridge = useStore((s) => s.fridge)
  const addFridgeItem = useStore((s) => s.addFridgeItem)
  const removeFridgeItem = useStore((s) => s.removeFridgeItem)
  const diet = useStore((s) => s.prefs.diet)
  const setActiveRecipe = useSession((s) => s.setActiveRecipe)
  const toast = useSession((s) => s.toast)
  const runGeneration = useSession((s) => s.runGeneration)

  const [name, setName] = useState('')
  const [qty, setQty] = useState('')
  const [expiry, setExpiry] = useState('')
  const [suggesting, setSuggesting] = useState(false)

  const sorted = useMemo(() => {
    return [...fridge].sort((a, b) => {
      const da = daysUntil(a.expiry)
      const db = daysUntil(b.expiry)
      if (da === null && db === null) return b.addedAt - a.addedAt
      if (da === null) return 1
      if (db === null) return -1
      return da - db
    })
  }, [fridge])

  const expiringSoon = sorted.filter((f) => {
    const d = daysUntil(f.expiry)
    return d !== null && d <= 3
  })

  const add = async () => {
    if (!name.trim()) return
    const raw = name.trim()
    const q = qty.trim()
    const ex = expiry || undefined
    setName('')
    setQty('')
    setExpiry('')
    const corrected = await correctText(raw) // autocorrect the item name
    addFridgeItem({ name: corrected, quantity: q, expiry: ex })
  }

  const suggest = async (useExpiring: boolean) => {
    const source = useExpiring ? expiringSoon : sorted
    if (source.length === 0) return
    setSuggesting(true)
    try {
      const r = await runGeneration('Finding a recipe', () =>
        cookWithIngredients(source.map((f) => f.name), diet),
      )
      setActiveRecipe(r)
      navigate('/recipe')
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not suggest a recipe', 'error')
    } finally {
      setSuggesting(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Smart Fridge"
        title="Your virtual fridge"
        subtitle="Track ingredients and expiry dates. ChefMind helps you cook before food goes to waste."
      />

      {/* Add form */}
      <div className="container-app">
        <div className="card space-y-3 p-4">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && add()}
            placeholder="Ingredient (e.g. spinach)"
            className="field"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              placeholder="Qty (e.g. 200g)"
              className="field"
            />
            <input
              type="date"
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              className="field"
              aria-label="Expiry date"
            />
          </div>
          <button onClick={add} disabled={!name.trim()} className="btn-primary w-full">
            <Plus className="h-5 w-5" /> Add to fridge
          </button>
        </div>
      </div>

      {/* Expiring soon banner */}
      {expiringSoon.length > 0 && (
        <div className="container-app">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 p-4 text-white shadow-lift"
          >
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              <p className="font-semibold">
                {expiringSoon.length} item{expiringSoon.length > 1 ? 's' : ''} expiring soon
              </p>
            </div>
            <p className="mt-1 text-sm text-white/85">
              {expiringSoon.map((f) => f.name).join(', ')}
            </p>
            <button
              onClick={() => suggest(true)}
              disabled={suggesting}
              className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-primary"
            >
              {suggesting ? <Spinner /> : <Sparkles className="h-4 w-4" />}
              Cook these now
            </button>
          </motion.div>
        </div>
      )}

      {/* List */}
      {fridge.length === 0 ? (
        <EmptyState
          icon={<Refrigerator className="h-7 w-7" />}
          title="Your fridge is empty"
          body="Add the ingredients you have at home to get tailored recipe suggestions."
        />
      ) : (
        <div className="container-app space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
              In your fridge · {fridge.length}
            </h2>
            <button
              onClick={() => suggest(false)}
              disabled={suggesting}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
            >
              <Sparkles className="h-4 w-4" /> Suggest a recipe
            </button>
          </div>
          <AnimatePresence initial={false}>
            {sorted.map((f) => {
              const d = daysUntil(f.expiry)
              return (
                <motion.div
                  key={f.id}
                  layout
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="card flex items-center gap-3 p-3.5"
                >
                  <div className="flex-1">
                    <div className="font-medium text-ink">{f.name}</div>
                    <div className="flex items-center gap-2 text-xs text-muted">
                      {f.quantity && <span>{f.quantity}</span>}
                      {d !== null && (
                        <span
                          className={classNames(
                            'inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium',
                            d < 0
                              ? 'bg-rose-50 text-rose-600'
                              : d <= 3
                                ? 'bg-orange-50 text-primary'
                                : 'bg-emerald-50 text-emerald-600',
                          )}
                        >
                          {d < 0
                            ? 'Expired'
                            : d === 0
                              ? 'Today'
                              : `${d} day${d > 1 ? 's' : ''}`}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => removeFridgeItem(f.id)}
                    aria-label={`Remove ${f.name}`}
                    className="grid h-10 w-10 place-items-center rounded-xl text-subtle hover:bg-rose-50 hover:text-rose-500"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
