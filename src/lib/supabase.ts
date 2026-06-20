import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { config, hasSupabase } from './config'

// A single client instance, or null when cloud sync isn't configured yet.
export const supabase: SupabaseClient | null = hasSupabase
  ? createClient(config.supabaseUrl, config.supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null

export async function getUserId(): Promise<string | null> {
  if (!supabase) return null
  const { data } = await supabase.auth.getUser()
  return data.user?.id ?? null
}

/**
 * Anonymous-friendly sync: a `state` blob keyed by user (or a device id when
 * signed out) is upserted to the `chefmind_state` table. This keeps everything
 * on the cloud and working without further wiring, while the localStorage copy
 * keeps the app instant and offline-capable.
 */
const DEVICE_KEY = 'chefmind:device-id'

export function deviceId(): string {
  let id = localStorage.getItem(DEVICE_KEY)
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(DEVICE_KEY, id)
  }
  return id
}

export async function cloudLoad(): Promise<unknown | null> {
  if (!supabase) return null
  const owner = (await getUserId()) ?? deviceId()
  const { data, error } = await supabase
    .from('chefmind_state')
    .select('state')
    .eq('owner', owner)
    .maybeSingle()
  if (error) {
    console.warn('[cloud] load failed:', error.message)
    return null
  }
  return data?.state ?? null
}

let saveTimer: ReturnType<typeof setTimeout> | null = null

export function cloudSave(state: unknown): void {
  if (!supabase) return
  // Debounce — coalesce rapid edits into one upsert.
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(async () => {
    const owner = (await getUserId()) ?? deviceId()
    const { error } = await supabase!
      .from('chefmind_state')
      .upsert(
        { owner, state, updated_at: new Date().toISOString() },
        { onConflict: 'owner' },
      )
    if (error) console.warn('[cloud] save failed:', error.message)
  }, 800)
}
