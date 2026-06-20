import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AppLayout } from './components/AppLayout'
import { ToastHost } from './components/ToastHost'
import { GeneratingOverlay } from './components/GeneratingOverlay'
import { useStore } from './store'

import Landing from './pages/Landing'
import Home from './pages/Home'
import Generate from './pages/Generate'
import Ingredients from './pages/Ingredients'
import Fridge from './pages/Fridge'
import Planner from './pages/Planner'
import Grocery from './pages/Grocery'
import Saved from './pages/Saved'
import Search from './pages/Search'
import Settings from './pages/Settings'
import CookMode from './pages/CookMode'
import RecipePreview from './pages/RecipePreview'

export default function App() {
  const hydrateFromCloud = useStore((s) => s.hydrateFromCloud)

  useEffect(() => {
    // Pull any cloud-stored state on first load (no-op without Supabase).
    void hydrateFromCloud()
  }, [hydrateFromCloud])

  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/recipe" element={<RecipePreview />} />
        <Route path="/cook" element={<CookMode />} />
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Home />} />
          <Route path="generate" element={<Generate />} />
          <Route path="ingredients" element={<Ingredients />} />
          <Route path="fridge" element={<Fridge />} />
          <Route path="planner" element={<Planner />} />
          <Route path="grocery" element={<Grocery />} />
          <Route path="saved" element={<Saved />} />
          <Route path="search" element={<Search />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <GeneratingOverlay />
      <ToastHost />
    </>
  )
}
