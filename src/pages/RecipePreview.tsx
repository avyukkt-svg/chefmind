import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { useSession } from '@/session'
import { RecipeView } from '@/components/RecipeView'

export default function RecipePreview() {
  const navigate = useNavigate()
  const recipe = useSession((s) => s.activeRecipe)

  useEffect(() => {
    if (!recipe) navigate('/app', { replace: true })
  }, [recipe, navigate])

  if (!recipe) return null

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-bg">
      <header className="safe-top sticky top-0 z-30 border-b border-line/70 bg-white/80 backdrop-blur-xl">
        <div className="flex h-14 items-center gap-2 px-3">
          <button
            onClick={() => navigate(-1)}
            aria-label="Back"
            className="grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-primary-soft"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <span className="font-display text-lg font-semibold">Recipe</span>
        </div>
      </header>
      <div className="py-4">
        <RecipeView recipe={recipe} />
      </div>
    </div>
  )
}
