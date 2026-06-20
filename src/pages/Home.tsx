import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Search as SearchIcon,
  Salad,
  CalendarDays,
  Refrigerator,
  Sparkles,
  ChefHat,
  ArrowRight,
} from 'lucide-react'
import { useStore } from '@/store'
import { useSession } from '@/session'
import { surpriseRecipe } from '@/lib/ai'
import { AiNotice, Spinner } from '@/components/common'
import { classNames } from '@/lib/util'

const QUICK = [
  { to: '/app/generate', icon: ChefHat, label: 'Generate recipe', hint: 'Any dish or cuisine' },
  { to: '/app/ingredients', icon: Salad, label: 'Cook with ingredients', hint: 'Use what you have' },
  { to: '/app/planner', icon: CalendarDays, label: 'Plan my week', hint: 'Balanced meals' },
  { to: '/app/fridge', icon: Refrigerator, label: 'Smart fridge', hint: 'Beat the expiry' },
]

export default function Home() {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [surprising, setSurprising] = useState(false)
  const saved = useStore((s) => s.savedRecipes)
  const diet = useStore((s) => s.prefs.diet)
  const setActiveRecipe = useSession((s) => s.setActiveRecipe)
  const toast = useSession((s) => s.toast)
  const runGeneration = useSession((s) => s.runGeneration)

  const go = () => {
    const term = q.trim()
    navigate(`/app/generate${term ? `?q=${encodeURIComponent(term)}` : ''}`)
  }

  const surprise = async () => {
    setSurprising(true)
    try {
      const r = await runGeneration('Inventing something delicious', () =>
        surpriseRecipe(diet),
      )
      setActiveRecipe(r)
      navigate('/recipe')
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Something went wrong', 'error')
    } finally {
      setSurprising(false)
    }
  }

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="space-y-7">
      <div className="container-app pt-3">
        <p className="text-sm font-medium text-muted">{greeting} 👋</p>
        <h1 className="font-display text-[28px] font-semibold leading-tight tracking-tight">
          What are we cooking?
        </h1>
      </div>

      {/* Search → generate */}
      <div className="container-app">
        <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface p-1.5 shadow-soft focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10">
          <SearchIcon className="ml-2.5 h-5 w-5 shrink-0 text-subtle" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && go()}
            placeholder="Search a dish, e.g. butter chicken"
            className="h-11 flex-1 bg-transparent text-base outline-none placeholder:text-subtle"
            enterKeyHint="search"
          />
          <button onClick={go} className="btn-primary h-11 px-4" aria-label="Generate recipe">
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <AiNotice />

      {/* Surprise me */}
      <div className="container-app">
        <motion.button
          onClick={surprise}
          disabled={surprising}
          whileTap={{ scale: 0.98 }}
          className="relative w-full overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 to-orange-600 p-5 text-left text-white shadow-lift disabled:opacity-80"
        >
          <div className="flex items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/20 backdrop-blur">
              <Sparkles className="h-6 w-6" />
            </span>
            <div className="flex-1">
              <h3 className="font-display text-xl font-semibold">Surprise me</h3>
              <p className="text-sm text-white/85">
                Instantly invent something delicious
              </p>
            </div>
            {surprising ? (
              <Spinner />
            ) : (
              <ArrowRight className="h-5 w-5 text-white/80" />
            )}
          </div>
        </motion.button>
      </div>

      {/* Quick actions */}
      <div className="container-app">
        <div className="grid grid-cols-2 gap-3">
          {QUICK.map((a) => (
            <button
              key={a.to}
              onClick={() => navigate(a.to)}
              className="card flex flex-col items-start gap-3 p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-soft"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary-soft text-primary">
                <a.icon className="h-5 w-5" />
              </span>
              <div>
                <div className="font-semibold leading-tight text-ink">{a.label}</div>
                <div className="mt-0.5 text-xs text-muted">{a.hint}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Recently saved */}
      {saved.length > 0 && (
        <div>
          <div className="container-app mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
              Saved recipes
            </h2>
            <button
              onClick={() => navigate('/app/saved')}
              className="text-sm font-semibold text-primary"
            >
              See all
            </button>
          </div>
          <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-1">
            {saved.slice(0, 6).map((r) => (
              <button
                key={r.id}
                onClick={() => {
                  setActiveRecipe(r)
                  navigate('/recipe')
                }}
                className={classNames(
                  'card w-44 shrink-0 p-4 text-left transition-transform active:scale-[0.98]',
                )}
              >
                <span className="inline-block rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary">
                  {r.cuisine}
                </span>
                <h3 className="mt-2 line-clamp-2 font-display text-base font-semibold leading-snug text-ink">
                  {r.title}
                </h3>
                <p className="mt-2 text-xs text-muted tabular-nums">
                  {r.nutrition.calories} kcal · {r.servings} servings
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
