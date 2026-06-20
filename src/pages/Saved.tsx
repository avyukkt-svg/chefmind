import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Bookmark, Search as SearchIcon, Trash2, Clock, ShoppingCart } from 'lucide-react'
import { useStore } from '@/store'
import { useSession } from '@/session'
import { PageIntro, EmptyState } from '@/components/common'
import { formatMinutes, totalMinutes, classNames } from '@/lib/util'

export default function Saved() {
  const navigate = useNavigate()
  const saved = useStore((s) => s.savedRecipes)
  const unsave = useStore((s) => s.unsaveRecipe)
  const setActiveRecipe = useSession((s) => s.setActiveRecipe)

  const [q, setQ] = useState('')

  const cuisines = useMemo(
    () => Array.from(new Set(saved.map((r) => r.cuisine))).sort(),
    [saved],
  )
  const [cuisine, setCuisine] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    return saved.filter((r) => {
      if (cuisine && r.cuisine !== cuisine) return false
      if (!term) return true
      return (
        r.title.toLowerCase().includes(term) ||
        r.cuisine.toLowerCase().includes(term) ||
        r.dietTags.some((d) => d.toLowerCase().includes(term)) ||
        r.ingredients.some((i) => i.name.toLowerCase().includes(term))
      )
    })
  }, [saved, q, cuisine])

  if (saved.length === 0) {
    return (
      <div className="space-y-6">
        <PageIntro eyebrow="Saved" title="Your cookbook" />
        <EmptyState
          icon={<Bookmark className="h-7 w-7" />}
          title="No saved recipes yet"
          body="Bookmark recipes you love and they'll appear here, synced to the cloud."
          action={
            <button onClick={() => navigate('/app/generate')} className="btn-primary">
              Generate a recipe
            </button>
          }
        />
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <PageIntro eyebrow="Saved" title="Your cookbook" subtitle={`${saved.length} recipes, cloud-synced`} />

      <div className="container-app">
        <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface p-1.5 focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10">
          <SearchIcon className="ml-2.5 h-5 w-5 text-subtle" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, cuisine or ingredient"
            className="h-10 flex-1 bg-transparent text-base outline-none placeholder:text-subtle"
          />
        </div>
      </div>

      {cuisines.length > 1 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-5">
          <button
            onClick={() => setCuisine(null)}
            className={classNames('chip shrink-0', !cuisine && 'chip-on')}
          >
            All
          </button>
          {cuisines.map((c) => (
            <button
              key={c}
              onClick={() => setCuisine(c)}
              className={classNames('chip shrink-0', cuisine === c && 'chip-on')}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      <div className="container-app grid grid-cols-1 gap-3">
        <AnimatePresence initial={false}>
          {filtered.map((r) => (
            <motion.div
              key={r.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="card overflow-hidden"
            >
              <button
                onClick={() => {
                  setActiveRecipe(r)
                  navigate('/recipe')
                }}
                className="flex w-full items-stretch text-left"
              >
                <div className="flex w-16 shrink-0 flex-col items-center justify-center bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                  <span className="font-display text-xl font-semibold tabular-nums leading-none">
                    {r.nutrition.calories}
                  </span>
                  <span className="text-[10px] text-white/80">kcal</span>
                </div>
                <div className="flex-1 p-3.5">
                  <span className="inline-block rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary">
                    {r.cuisine}
                  </span>
                  <h3 className="mt-1 line-clamp-1 font-display text-base font-semibold text-ink">
                    {r.title}
                  </h3>
                  <div className="mt-1 flex items-center gap-1 text-xs text-muted">
                    <Clock className="h-3.5 w-3.5" />
                    <span className="tabular-nums">
                      {formatMinutes(totalMinutes(r.prepMinutes, r.cookMinutes))}
                    </span>
                    <span>· {r.difficulty}</span>
                  </div>
                </div>
              </button>
              <div className="flex border-t border-line">
                <button
                  onClick={() => {
                    setActiveRecipe(r)
                    navigate('/cook')
                  }}
                  className="flex-1 py-2.5 text-sm font-semibold text-primary hover:bg-orange-50"
                >
                  Cook
                </button>
                <span className="w-px bg-line" />
                <button
                  onClick={() => unsave(r.id)}
                  aria-label={`Remove ${r.title}`}
                  className="flex w-14 items-center justify-center text-subtle hover:bg-rose-50 hover:text-rose-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {filtered.length === 0 && (
          <p className="py-8 text-center text-sm text-muted">No matches.</p>
        )}
      </div>

      <div className="container-app">
        <button
          onClick={() => navigate('/app/grocery')}
          className="btn-outline w-full"
        >
          <ShoppingCart className="h-5 w-5" /> View grocery list
        </button>
      </div>
    </div>
  )
}
