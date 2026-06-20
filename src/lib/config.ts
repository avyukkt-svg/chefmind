// Central runtime config derived from Vite env vars.

const groqKeys = (import.meta.env.VITE_GROQ_KEYS ?? '')
  .split(',')
  .map((k: string) => k.trim())
  .filter(Boolean)

export const config = {
  supabaseUrl: (import.meta.env.VITE_SUPABASE_URL ?? '').trim(),
  supabaseAnonKey: (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim(),
  groqKeys: groqKeys as string[],
  groqModel: (import.meta.env.VITE_GROQ_MODEL ?? 'llama-3.3-70b-versatile').trim(),
}

/** Cloud sync (Supabase) is available. */
export const hasSupabase = Boolean(config.supabaseUrl && config.supabaseAnonKey)

/**
 * Where AI calls go:
 *  - 'proxy'  → Supabase Edge Function holds the keys (production, secure)
 *  - 'direct' → browser uses VITE_GROQ_KEYS directly (local dev only)
 *  - 'none'   → no AI configured; UI shows a friendly setup message
 */
export const aiMode: 'proxy' | 'direct' | 'none' = hasSupabase
  ? 'proxy'
  : config.groqKeys.length > 0
    ? 'direct'
    : 'none'
