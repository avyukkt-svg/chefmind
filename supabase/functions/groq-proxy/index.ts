// ─────────────────────────────────────────────────────────────────────────
// ChefMind — Groq proxy Edge Function (Deno / Supabase).
//
// Holds the Groq API keys server-side so the browser never sees them, and
// rotates across them (round-robin + retry on 429/5xx). Deploy with:
//
//   supabase secrets set GROQ_KEYS="gsk_key_one,gsk_key_two"
//   supabase functions deploy groq-proxy --no-verify-jwt
//
// (Use --no-verify-jwt if you want anonymous access; otherwise the client's
//  Supabase anon key / user JWT is required, which the frontend already sends.)
// ─────────────────────────────────────────────────────────────────────────

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const KEYS = (Deno.env.get('GROQ_KEYS') ?? '')
  .split(',')
  .map((k) => k.trim())
  .filter(Boolean)

let cursor = 0

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405)
  }
  if (KEYS.length === 0) {
    return json({ error: 'GROQ_KEYS secret not set on the server.' }, 500)
  }

  let payload: Record<string, unknown>
  try {
    payload = await req.json()
  } catch {
    return json({ error: 'Invalid JSON body.' }, 400)
  }

  const body = {
    model: payload.model ?? 'llama-3.3-70b-versatile',
    temperature: payload.temperature ?? 0.7,
    max_tokens: payload.max_tokens ?? 4096,
    messages: payload.messages ?? [],
    ...(payload.json ? { response_format: { type: 'json_object' } } : {}),
  }

  const start = cursor % KEYS.length
  cursor = (cursor + 1) % KEYS.length

  let lastStatus = 502
  let lastText = 'All Groq keys failed.'

  for (let i = 0; i < KEYS.length; i++) {
    const key = KEYS[(start + i) % KEYS.length]
    try {
      const res = await fetch(GROQ_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify(body),
      })
      if (res.status === 429 || res.status >= 500) {
        lastStatus = res.status
        lastText = await res.text().catch(() => 'rate limited')
        continue // rotate to next key
      }
      if (!res.ok) {
        return json({ error: await res.text() }, res.status)
      }
      const data = await res.json()
      const content = data?.choices?.[0]?.message?.content ?? ''
      return json({ content }, 200)
    } catch (err) {
      lastText = String(err)
      continue
    }
  }

  return json({ error: lastText }, lastStatus)
})

function json(obj: unknown, status: number): Response {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  })
}
