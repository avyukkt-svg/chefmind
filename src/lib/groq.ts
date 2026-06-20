import { config, aiMode } from './config'

// ─────────────────────────────────────────────────────────────────────────
// Groq chat client.
//
// Two transports:
//   • proxy  — POST to the Supabase Edge Function `groq-proxy`, which holds the
//              keys server-side and rotates them. The browser never sees a key.
//   • direct — local-dev fallback: rotate across VITE_GROQ_KEYS in the client.
//
// Key rotation strategy (direct mode):
//   - round-robin a starting key per request (spreads load across both keys)
//   - on HTTP 429 / 5xx, advance to the next key and retry (up to keys.length)
// ─────────────────────────────────────────────────────────────────────────

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface ChatOptions {
  temperature?: number
  /** Ask Groq for a strict JSON object response. */
  json?: boolean
  maxTokens?: number
  /** Override the default model (e.g. a faster model for autocorrect). */
  model?: string
  signal?: AbortSignal
}

let rotationCursor = 0

function nextStartIndex(len: number): number {
  const i = rotationCursor % len
  rotationCursor = (rotationCursor + 1) % len
  return i
}

class GroqError extends Error {
  status?: number
  constructor(message: string, status?: number) {
    super(message)
    this.name = 'GroqError'
    this.status = status
  }
}

async function callDirect(
  messages: ChatMessage[],
  opts: ChatOptions,
): Promise<string> {
  const keys = config.groqKeys
  if (keys.length === 0) throw new GroqError('No Groq API keys configured.')

  const start = nextStartIndex(keys.length)
  let lastErr: unknown

  for (let attempt = 0; attempt < keys.length; attempt++) {
    const key = keys[(start + attempt) % keys.length]
    try {
      const res = await fetch(GROQ_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${key}`,
        },
        signal: opts.signal,
        body: JSON.stringify({
          model: opts.model ?? config.groqModel,
          temperature: opts.temperature ?? 0.7,
          max_tokens: opts.maxTokens ?? 4096,
          messages,
          ...(opts.json ? { response_format: { type: 'json_object' } } : {}),
        }),
      })

      // Rotate on rate-limit / transient server errors.
      if (res.status === 429 || res.status >= 500) {
        lastErr = new GroqError(`Groq ${res.status}`, res.status)
        continue
      }
      if (!res.ok) {
        const body = await res.text().catch(() => '')
        throw new GroqError(`Groq ${res.status}: ${body.slice(0, 200)}`, res.status)
      }

      const data = await res.json()
      const content: string | undefined = data?.choices?.[0]?.message?.content
      if (!content) throw new GroqError('Empty completion from Groq.')
      return content
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') throw err
      lastErr = err
      // network error → try next key
    }
  }
  throw lastErr instanceof Error
    ? lastErr
    : new GroqError('All Groq keys failed.')
}

async function callProxy(
  messages: ChatMessage[],
  opts: ChatOptions,
): Promise<string> {
  const res = await fetch(`${config.supabaseUrl}/functions/v1/groq-proxy`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.supabaseAnonKey}`,
      apikey: config.supabaseAnonKey,
    },
    signal: opts.signal,
    body: JSON.stringify({
      model: opts.model ?? config.groqModel,
      temperature: opts.temperature ?? 0.7,
      max_tokens: opts.maxTokens ?? 4096,
      json: Boolean(opts.json),
      messages,
    }),
  })
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new GroqError(`Proxy ${res.status}: ${body.slice(0, 200)}`, res.status)
  }
  const data = await res.json()
  const content: string | undefined =
    data?.content ?? data?.choices?.[0]?.message?.content
  if (!content) throw new GroqError('Empty completion from proxy.')
  return content
}

export async function groqChat(
  messages: ChatMessage[],
  opts: ChatOptions = {},
): Promise<string> {
  if (aiMode === 'none') {
    throw new GroqError(
      'AI is not configured. Add Groq keys (local) or deploy the Supabase proxy.',
    )
  }
  return aiMode === 'proxy'
    ? callProxy(messages, opts)
    : callDirect(messages, opts)
}

export { GroqError }
