import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ChefHat,
  Refrigerator,
  CalendarDays,
  ListChecks,
  Sparkles,
  ShoppingCart,
  ArrowRight,
  Salad,
} from 'lucide-react'
import { Logo } from '@/components/Logo'

const FEATURES = [
  { icon: ChefHat, title: 'AI recipe generator', body: 'Any dish, any cuisine — full ingredients, method & nutrition in seconds.' },
  { icon: Salad, title: 'Cook with what you have', body: 'Tell ChefMind your ingredients; get recipes with smart substitutions.' },
  { icon: Refrigerator, title: 'Smart fridge', body: 'Track items & expiry. Get recipes to use food before it goes off.' },
  { icon: CalendarDays, title: 'Weekly meal planner', body: 'Balanced 7-day plans with macros and an auto grocery list.' },
  { icon: ListChecks, title: 'Step-by-step cook mode', body: 'A distraction-free guide with big steps, a timer and progress tracking.' },
  { icon: ShoppingCart, title: 'Auto grocery lists', body: 'Categorized, check-off shopping lists built from any recipe or plan.' },
]

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
}
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
}

export default function Landing() {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-md overflow-hidden">
      {/* Nav */}
      <header className="safe-top flex items-center justify-between px-5 pt-4">
        <div className="flex items-center gap-2">
          <Logo className="h-8 w-8" />
          <span className="font-display text-xl font-semibold">ChefMind</span>
        </div>
        <Link to="/app" className="text-sm font-semibold text-primary">
          Open app
        </Link>
      </header>

      {/* Hero */}
      <section className="px-5 pt-10 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 18 }}
          className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-1.5 text-xs font-semibold text-primary shadow-soft"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Powered by your personal AI chef
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="font-display text-[44px] font-semibold leading-[1.05] tracking-tight text-ink"
        >
          Your Personal
          <br />
          <span className="text-primary">AI Chef</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
          className="mx-auto mt-4 max-w-xs text-[16px] leading-relaxed text-muted"
        >
          Generate recipes, plan meals, follow guided steps, and make the most
          of every ingredient.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: 'easeOut' }}
          className="mt-8 flex flex-col gap-3"
        >
          <Link to="/app" className="btn-primary w-full text-base">
            Start cooking <ArrowRight className="h-5 w-5" />
          </Link>
          <Link to="/app/planner" className="btn-outline w-full text-base">
            Plan my week
          </Link>
        </motion.div>
      </section>

      {/* Floating preview card */}
      <section className="px-5 pt-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="rounded-3xl bg-gradient-to-br from-orange-500 to-orange-600 p-6 text-white shadow-lift"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/80">
            Thai · 35 min · Easy
          </p>
          <h3 className="mt-1 font-display text-2xl font-semibold">
            Coconut Basil Chicken
          </h3>
          <div className="mt-4 flex gap-3">
            {[
              ['520', 'kcal'],
              ['38g', 'protein'],
              ['12g', 'fat'],
            ].map(([v, l]) => (
              <div key={l} className="flex-1 rounded-2xl bg-white/15 p-3 text-center backdrop-blur">
                <div className="font-display text-xl font-semibold tabular-nums">{v}</div>
                <div className="text-[11px] text-white/80">{l}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <motion.section
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
        className="px-5 py-14"
      >
        <h2 className="mb-1 text-center font-display text-2xl font-semibold text-ink">
          Everything a great kitchen needs
        </h2>
        <p className="mb-7 text-center text-[15px] text-muted">
          One elegant app. Chef, nutritionist & meal planner in your pocket.
        </p>
        <div className="grid gap-3">
          {FEATURES.map((f) => (
            <motion.div
              key={f.title}
              variants={item}
              className="card flex items-start gap-4 p-4"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                <f.icon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-semibold text-ink">{f.title}</h3>
                <p className="mt-0.5 text-sm leading-relaxed text-muted">{f.body}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Final CTA */}
      <section className="px-5 pb-16">
        <div className="card overflow-hidden p-7 text-center">
          <h2 className="font-display text-2xl font-semibold text-ink">
            Ready to cook something great?
          </h2>
          <p className="mx-auto mt-2 max-w-xs text-[15px] text-muted">
            Premium, intelligent, and built to make every meal effortless.
          </p>
          <Link to="/app" className="btn-primary mt-6 w-full text-base">
            Open ChefMind <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
        <p className="mt-6 text-center text-xs text-subtle">
          ChefMind · Cloud-synced · Works on every phone
        </p>
      </section>
    </div>
  )
}
