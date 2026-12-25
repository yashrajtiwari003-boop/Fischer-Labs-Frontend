export const API_BASE = (
  import.meta.env?.VITE_API_URL || 'https://fischer-labs-backend.onrender.com'
).replace(/\/+$/, '')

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
