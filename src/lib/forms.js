
import { trackLeadSuccess } from './analytics'

// Sends form submissions to the Vercel API. Resolves only when the server confirms success, and only
// then records the lead in analytics (once per submissionId). Failed attempts throw and record nothing.
export async function submitForm(type, data, { leadType, submissionId, analytics = {} } = {}) {
  const payload = {
    type,
    ...data,
    submissionId,
    page: window.location.pathname,
    submittedAt: new Date().toISOString(),
  }

  const response = await fetch('/api/contact', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  let result = {}
  try {
    result = await response.json()
  } catch {
    /* non-JSON error page */
  }

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Form submission failed.')
  }

  if (leadType) trackLeadSuccess(submissionId, leadType, { form_type: type, ...analytics })
  return result
}

// Indian mobile numbers: 10 digits starting 6–9
export function normaliseIndianMobile(value) {
  const digits = value.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '')
  return /^[6-9]\d{9}$/.test(digits) ? digits : null
}

// International numbers: optional +, 7–15 digits (E.164 length). Returns "+<digits>" or null.
export function normaliseInternationalPhone(value) {
  const digits = value.replace(/[^\d]/g, '')
  return digits.length >= 7 && digits.length <= 15 ? `+${digits}` : null
}

export const isEmail = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
