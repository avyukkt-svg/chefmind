import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Check, Trash2, ShoppingCart } from 'lucide-react'
import { useStore } from '@/store'
import { correctText } from '@/lib/ai'
import { PageIntro, EmptyState } from '@/components/common'
import { classNames } from '@/lib/util'

export default function Grocery() {
  const grocery = useStore((s) => s.grocery)
  const addGrocery = useStore((s) => s.addGrocery)
  const toggle = useStore((s) => s.toggleGrocery)
  const remove = useStore((s) => s.removeGrocery)
  const clearChecked = useStore((s) => s.clearCheckedGrocery)

  const [draft, setDraft] = useState('')

  const grouped = useMemo(() => {
    const map = new Map<string, typeof grocery>()
    for (const item of grocery) {
      const cat = item.category || 'Other'
      if (!map.has(cat)) map.set(cat, [])
      map.get(cat)!.push(item)
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]))
  }, [grocery])

  const checkedCount = grocery.filter((g) => g.checked).length
  const add = async () => {
    const raw = draft.trim()
    if (!raw) return
    setDraft('')
    const name = await correctText(raw) // autocorrect the item
    addGrocery([{ name, quantity: '', category: 'Other' }])
  }

  return (
    <div className="space-y-6">
      <PageIntro
        eyebrow="Grocery List"
        title="Shopping list"
        subtitle="Auto-built from your recipes and meal plans. Tap to tick items off."
      />

      <div className="container-app">
        <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface p-1.5 focus-within:border-primary/50 focus-within:ring-4 focus-within:ring-primary/10">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && add()}
            placeholder="Add an item"
            className="h-11 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-subtle"
          />
          <button onClick={add} className="btn-primary h-11 px-4" aria-label="Add item">
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>

      {grocery.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart className="h-7 w-7" />}
          title="Your list is empty"
          body="Add items here, or send ingredients from any recipe or meal plan."
        />
      ) : (
        <>
          {checkedCount > 0 && (
            <div className="container-app">
              <button
                onClick={clearChecked}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
              >
                <Trash2 className="h-4 w-4" /> Clear {checkedCount} checked
              </button>
            </div>
          )}
          <div className="container-app space-y-5">
            {grouped.map(([cat, items]) => (
              <div key={cat}>
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                  {cat}
                </h2>
                <div className="card divide-y divide-line overflow-hidden">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex items-center gap-3 px-4 py-3"
                      >
                        <button
                          onClick={() => toggle(item.id)}
                          aria-label={item.checked ? 'Uncheck' : 'Check'}
                          aria-pressed={item.checked}
                          className={classNames(
                            'grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition-colors',
                            item.checked
                              ? 'border-accent bg-accent text-white'
                              : 'border-line text-transparent',
                          )}
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        </button>
                        <div className="flex-1">
                          <span
                            className={classNames(
                              'text-[15px]',
                              item.checked
                                ? 'text-subtle line-through'
                                : 'text-ink',
                            )}
                          >
                            {item.name}
                          </span>
                          {item.quantity && (
                            <span className="ml-1.5 text-xs tabular-nums text-muted">
                              {item.quantity}
                            </span>
                          )}
                        </div>
                        <button
                          onClick={() => remove(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="grid h-9 w-9 place-items-center rounded-lg text-subtle hover:bg-rose-50 hover:text-rose-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
