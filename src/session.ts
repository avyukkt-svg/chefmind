import { create } from 'zustand'
import type { Recipe } from './types'
import { uid } from './lib/util'

// Non-persisted UI/session state: the recipe currently being viewed/cooked,
// and a lightweight toast queue.

export interface Toast {
  id: string
  message: string
  tone: 'success' | 'error' | 'info'
}

interface SessionState {
  activeRecipe: Recipe | null
  setActiveRecipe: (r: Recipe | null) => void

  // Full-screen, non-exitable generation overlay.
  generating: boolean
  genMessage: string
  startGenerating: (message: string) => void
  stopGenerating: () => void
  /** Run an async generation behind the blocking overlay. */
  runGeneration: <T>(message: string, fn: () => Promise<T>) => Promise<T>

  toasts: Toast[]
  toast: (message: string, tone?: Toast['tone']) => void
  dismissToast: (id: string) => void
}

export const useSession = create<SessionState>((set) => ({
  activeRecipe: null,
  setActiveRecipe: (r) => set({ activeRecipe: r }),

  generating: false,
  genMessage: '',
  startGenerating: (message) => set({ generating: true, genMessage: message }),
  stopGenerating: () => set({ generating: false }),
  runGeneration: async (message, fn) => {
    set({ generating: true, genMessage: message })
    try {
      return await fn()
    } finally {
      set({ generating: false })
    }
  },

  toasts: [],
  toast: (message, tone = 'info') => {
    const id = uid()
    set((s) => ({ toasts: [...s.toasts, { id, message, tone }] }))
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }))
    }, 3500)
  },
  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))
