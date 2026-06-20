import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Cloud,
  CloudOff,
  Minus,
  Plus,
  X,
  History as HistoryIcon,
  ShieldCheck,
} from 'lucide-react'
import { useStore } from '@/store'
import { correctText } from '@/lib/ai'
import { PageIntro, DietPicker, SectionTitle } from '@/components/common'
import { hasSupabase, aiMode } from '@/lib/config'
import { classNames } from '@/lib/util'

export default function Settings() {
  const prefs = useStore((s) => s.prefs)
  const setPrefs = useStore((s) => s.setPrefs)
  const history = useStore((s) => s.history)

  const [cuisineDraft, setCuisineDraft] = useState('')

  const addCuisine = async () => {
    const raw = cuisineDraft.trim()
    if (!raw) return
    setCuisineDraft('')
    const v = await correctText(raw) // autocorrect the cuisine name
    if (!prefs.favoriteCuisines.some((c) => c.toLowerCase() === v.toLowerCase())) {
      setPrefs({ favoriteCuisines: [...prefs.favoriteCuisines, v] })
    }
  }
  const removeCuisine = (c: string) =>
    setPrefs({ favoriteCuisines: prefs.favoriteCuisines.filter((x) => x !== c) })

  return (
    <div className="space-y-7">
      <PageIntro
        eyebrow="Personalization"
        title="Preferences"
        subtitle="ChefMind remembers these to tailor every recommendation."
      />

      {/* Cloud status */}
      <div className="container-app">
        <div
          className={classNames(
            'flex items-center gap-3 rounded-2xl border p-4',
            hasSupabase
              ? 'border-emerald-200 bg-emerald-50'
              : 'border-line bg-orange-50/50',
          )}
        >
          {hasSupabase ? (
            <Cloud className="h-6 w-6 text-accent" />
          ) : (
            <CloudOff className="h-6 w-6 text-primary" />
          )}
          <div className="flex-1 text-sm">
            <p className="font-semibold text-ink">
              {hasSupabase ? 'Cloud sync active' : 'Saving on this device'}
            </p>
            <p className="text-muted">
              {hasSupabase
                ? 'Your recipes and preferences sync across devices.'
                : 'Connect Supabase (see README) to sync to the cloud.'}
            </p>
          </div>
        </div>
        <div className="mt-2 flex items-center gap-2 px-1 text-xs text-muted">
          <ShieldCheck className="h-4 w-4 text-accent" />
          AI:{' '}
          {aiMode === 'proxy'
            ? 'Groq via secure Supabase proxy (keys server-side)'
            : aiMode === 'direct'
              ? 'Groq direct (local dev keys, rotating)'
              : 'not configured'}
        </div>
      </div>

      {/* Favorite cuisines */}
      <div className="container-app">
        <SectionTitle>Favorite cuisines</SectionTitle>
        <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface p-1.5 focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10">
          <input
            value={cuisineDraft}
            onChange={(e) => setCuisineDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addCuisine()}
            placeholder="e.g. Japanese"
            className="h-10 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-subtle"
          />
          <button onClick={addCuisine} className="btn-primary h-10 px-4" aria-label="Add cuisine">
            <Plus className="h-5 w-5" />
          </button>
        </div>
        {prefs.favoriteCuisines.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {prefs.favoriteCuisines.map((c) => (
              <span
                key={c}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft py-2 pl-3.5 pr-2 text-sm font-medium text-primary"
              >
                {c}
                <button
                  onClick={() => removeCuisine(c)}
                  aria-label={`Remove ${c}`}
                  className="grid h-5 w-5 place-items-center rounded-full hover:bg-orange-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Default diet */}
      <div className="container-app">
        <SectionTitle>Default dietary restrictions</SectionTitle>
        <DietPicker
          value={prefs.diet}
          onChange={(diet) => setPrefs({ diet })}
        />
      </div>

      {/* Default servings */}
      <div className="container-app">
        <SectionTitle>Default servings</SectionTitle>
        <div className="inline-flex items-center gap-3 rounded-2xl border border-line bg-surface p-1.5">
          <button
            onClick={() => setPrefs({ defaultServings: Math.max(1, prefs.defaultServings - 1) })}
            className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary"
            aria-label="Fewer"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center font-display text-xl font-semibold tabular-nums">
            {prefs.defaultServings}
          </span>
          <button
            onClick={() => setPrefs({ defaultServings: Math.min(12, prefs.defaultServings + 1) })}
            className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary"
            aria-label="More"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Cooking history */}
      {history.length > 0 && (
        <div className="container-app pb-2">
          <SectionTitle>Cooking history</SectionTitle>
          <div className="card divide-y divide-line overflow-hidden">
            {history.slice(0, 8).map((h) => (
              <motion.div
                key={h.id}
                className="flex items-center gap-3 px-4 py-3"
              >
                <HistoryIcon className="h-4 w-4 text-subtle" />
                <span className="flex-1 text-sm text-ink">{h.title}</span>
                <span className="text-xs text-subtle">
                  {new Date(h.cookedAt).toLocaleDateString()}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
