export const API_BASE = (
  import.meta.env?.VITE_API_URL || 'https://fischer-labs-backend.onrender.com'
).replace(/\/+$/, '')

const WAKE_STALE_MS = 8 * 60 * 1000
const RETRYABLE_STATUSES = new Set([502, 503, 504])

let lastAwakeAt = 0
let inflightWake = null

export function markBackendAwake() {
  lastAwakeAt = Date.now()
}

export function isBackendLikelyAwake() {
  return lastAwakeAt > 0 && Date.now() - lastAwakeAt < WAKE_STALE_MS
}

function sleep(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason || new DOMException('Aborted', 'AbortError'))
      return
    }
    const timer = window.setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    const onAbort = () => {
      window.clearTimeout(timer)
      reject(signal.reason || new DOMException('Aborted', 'AbortError'))
    }
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

async function pingHealthOnce(timeoutMs = 20000) {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(`${API_BASE}/health`, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    })
    if (res.ok) {
      markBackendAwake()
      return true
    }
    return false
  } catch {
    return false
  } finally {
    window.clearTimeout(timer)
  }
}

/**
 * Gently wakes the backend (Render free tier sleeps after ~15 min idle).
 * Deduplicates concurrent wake requests.
 */
export function wakeBackend({ force = false } = {}) {
  if (!force && isBackendLikelyAwake()) return Promise.resolve(true)
  if (inflightWake) return inflightWake
  inflightWake = pingHealthOnce(25000).finally(() => {
    inflightWake = null
  })
  return inflightWake
}

/**
 * Wait until /health returns 200 OK (up to ~65s total for a Render cold start).
 */
export async function waitForBackend(signal, maxAttempts = 6) {
  for (let i = 0; i < maxAttempts; i += 1) {
    if (signal?.aborted) {
      throw signal.reason || new DOMException('Aborted', 'AbortError')
    }
    const ok = await pingHealthOnce(20000)
    if (ok) return true
    if (i < maxAttempts - 1) {
      await sleep(2200, signal)
    }
  }
  return false
}

/**
 * Resilient fetch that automatically handles Render free-tier cold starts:
 * - Never retries user-aborted requests or 4xx validation/rate-limit errors.
 * - On transient network error (e.g. CORS-less 502 while sleeping) or 502/503/504,
 *   calls `onWake(true)`, polls /health until awake, then replays the request cleanly.
 */
export async function fetchWithWakeup(url, options = {}, { onWake } = {}) {
  const signal = options.signal
  try {
    const res = await fetch(url, options)
    if (!RETRYABLE_STATUSES.has(res.status)) {
      markBackendAwake()
      return res
    }
    // 502/503/504 usually means Render is booting — fall through to wake + retry
  } catch (err) {
    if (err?.name === 'AbortError') throw err
    // Network error / CORS-stripped 502 during cold start — fall through to wake + retry
  }

  onWake?.(true)
  try {
    const awake = await waitForBackend(signal)
    if (!awake) {
      throw new Error('Server is taking longer than usual to wake up.')
    }
    const retryRes = await fetch(url, options)
    if (!RETRYABLE_STATUSES.has(retryRes.status)) {
      markBackendAwake()
    }
    return retryRes
  } finally {
    onWake?.(false)
  }
}

export function extractErrorMessage(data, fallback = 'Something went wrong. Please try again.') {
  if (!data) return fallback
  if (Array.isArray(data.detail)) {
    const first = data.detail[0]
    if (first?.msg) return first.msg.replace(/^Value error,\s*/i, '')
  }
  if (typeof data.detail === 'string' && data.detail.trim()) return data.detail
  return fallback
}

export function extractFieldErrors(data) {
  const fields = {}
  if (!Array.isArray(data?.detail)) return fields
  for (const item of data.detail) {
    const key = Array.isArray(item?.loc) ? item.loc[item.loc.length - 1] : null
    if (typeof key === 'string' && typeof item?.msg === 'string') {
      fields[key] = item.msg.replace(/^Value error,\s*/i, '')
    }
  }
  return fields
}
