import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search as SearchIcon, Sparkles, ArrowRight } from 'lucide-react'
import { useStore } from '@/store'
import { useSession } from '@/session'
import { PageIntro } from '@/components/common'
import { DIET_TAGS } from '@/types'
import { classNames } from '@/lib/util'

const SUGGESTIONS = [
  'Butter chicken',
  'Vegan ramen',
  'Greek salad',
  'Keto breakfast',
  'Thai green curry',
  'High-protein bowl',
]

export default function Search() {
  const navigate = useNavigate()
  const saved = useStore((s) => s.savedRecipes)
  const setActiveRecipe = useSession((s) => s.setActiveRecipe)
  const [q, setQ] = useState('')

  const term = q.trim().toLowerCase()
  const results = useMemo(() => {
    if (!term) return []
    return saved.filter(
      (r) =>
        r.title.toLowerCase().includes(term) ||
        r.cuisine.toLowerCase().includes(term) ||
        r.dietTags.some((d) => d.toLowerCase().includes(term)) ||
        r.ingredients.some((i) => i.name.toLowerCase().includes(term)),
    )
  }, [saved, term])

  const generate = () =>
    navigate(`/app/generate?q=${encodeURIComponent(q.trim())}`)

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Search"
        title="Find a recipe"
        subtitle="Search your cookbook by name, cuisine, ingredient or diet — or generate something new."
      />

      <div className="container-app">
        <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface p-1.5 shadow-soft focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10">
          <SearchIcon className="ml-2.5 h-5 w-5 text-subtle" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && q.trim() && generate()}
            placeholder="Search dishes, cuisines, ingredients"
            className="h-11 flex-1 bg-transparent text-base outline-none placeholder:text-subtle"
            enterKeyHint="search"
          />
        </div>
      </div>

      {!term && (
        <div className="container-app">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted">
            Try
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => navigate(`/app/generate?q=${encodeURIComponent(s)}`)}
                className="chip"
              >
                {s}
              </button>
            ))}
          </div>
          <p className="mb-3 mt-6 text-sm font-semibold uppercase tracking-wider text-muted">
            By diet
          </p>
          <div className="flex flex-wrap gap-2">
            {DIET_TAGS.map((d) => (
              <button
                key={d}
                onClick={() => setQ(d)}
                className="chip"
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      )}

      {term && (
        <div className="container-app space-y-3">
          {/* Generate CTA */}
          <button
            onClick={generate}
            className="flex w-full items-center gap-3 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 p-4 text-left text-white shadow-soft"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/20">
              <Sparkles className="h-5 w-5" />
            </span>
            <div className="flex-1">
              <div className="font-semibold">Generate “{q.trim()}”</div>
              <div className="text-sm text-white/85">Create a fresh AI recipe</div>
            </div>
            <ArrowRight className="h-5 w-5 text-white/80" />
          </button>

          {results.length > 0 && (
            <>
              <p className="pt-2 text-sm font-semibold uppercase tracking-wider text-muted">
                In your cookbook
              </p>
              {results.map((r) => (
                <button
                  key={r.id}
                  onClick={() => {
                    setActiveRecipe(r)
                    navigate('/recipe')
                  }}
                  className={classNames('card flex w-full items-center gap-3 p-3.5 text-left')}
                >
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary-soft">
                    <span className="font-display text-sm font-semibold tabular-nums text-primary">
                      {r.nutrition.calories}
                    </span>
                  </div>
                  <div className="flex-1">
                    <h3 className="line-clamp-1 font-medium text-ink">{r.title}</h3>
                    <p className="text-xs text-muted">{r.cuisine}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-subtle" />
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}
