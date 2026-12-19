import { Resend } from 'resend'

const isEmail = (value) =>
  typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())

// What each form must send. The newsletter form only has an email, so it
// cannot share the lead-form rules. Visitors outside India (region "international")
// may leave the phone blank: email is enough to get a guide.
function validate(type, body) {
  if (!isEmail(body.email)) return 'Please enter a valid email address.'
  if (type === 'newsletter') return null
  const phoneOptional = body.region === 'international'
  if ((!body.phone && !phoneOptional) || body.consent !== 'yes') {
    return 'Please provide your phone, email, and consent.'
  }
  return null
}

// Spam and abuse checks. No database: the rate limit is per warm instance, and duplicate
// submissions are stopped across instances by the Resend idempotency key (below) and by
// the Sheet script ignoring a submissionId it already has (docs/google-sheets-leads.gs).
const SITE_ORIGINS = ['https://www.themenopauseindia.com', 'https://themenopauseindia.com']
function originAllowed(headers) {
  const origin = headers.origin || ''
  const own = [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL].filter(Boolean).map((h) => `https://${h}`)
  if (process.env.VERCEL_ENV !== 'production' && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true
  return SITE_ORIGINS.includes(origin) || own.includes(origin)
}
const hits = new Map()
function rateLimited(ip, now = Date.now()) {
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) hits.delete(hits.keys().next().value)
  return recent.length > 10
}
const clean = (v, max = 200) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : v)

// Spreadsheet formula injection: Sheets runs a cell starting with = + - or @ as a formula. A leading
// apostrophe stores it as plain text (Sheets does not display it), which also keeps "+91 ..." numbers
// intact. Every value is turned into a string first, so arrays or objects cannot slip past the check.
const sheetCell = (v) => {
  if (v === null || v === undefined) return v
  const text = String(v)
  return /^\s*[=+\-@]/.test(text) ? `'${text}` : text
}

// Appends the submission as a row in the Google Sheet (see docs/google-sheets-leads.gs).
async function saveToSheet(payload) {
  const url = process.env.FORMS_SHEET_URL || process.env.VITE_FORMS_ENDPOINT
  if (!url) return false
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(Object.fromEntries(Object.entries(payload).map(([k, v]) => [k, sheetCell(v)]))),
  })
  if (!response.ok) throw new Error(`Sheet responded ${response.status}`)
  return true
}

async function sendEmail(type, body) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return false
  const resend = new Resend(apiKey)
  const subjects = {
    newsletter: 'New Newsletter Signup - Menopause India',
  }
  const { error } = await resend.emails.send({
    from: 'Menopause India <contact@themenopauseindia.com>',
    to: ['menopauseindiaasocial@gmail.com'],
    replyTo: body.email,
    subject: subjects[type] || 'New Lead - Menopause India',
    text: `
New website submission received (${type}).

Name: ${body.name || 'Not provided'}
Mobile: ${body.phone || 'Not provided'}
Email: ${body.email}
Region: ${body.region === 'international' ? 'Outside India' : 'India'}
WhatsApp: ${body.whatsapp || 'Not provided'}
Message: ${body.message || 'Not provided'}
Contact consent: ${body.consent || 'Not provided'}
Newsletter updates: ${body.updates || 'no'}
Source: ${body.source || 'Not provided'}
Guide requested: ${body.guide || 'no'}
Page: ${body.page || 'Not provided'}
Submitted at: ${body.submittedAt || 'Not provided'}
      `,
  }, body.submissionId ? { idempotencyKey: `lead-${body.submissionId}` } : undefined)
  if (error) throw new Error(error.message || 'Resend error')
  return true
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' })
  }

  try {
    if (!originAllowed(req.headers)) return res.status(403).json({ success: false, message: 'Forbidden' })
    const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown'
    if (rateLimited(ip)) {
      return res.status(429).json({ success: false, message: 'Too many attempts. Please try again in a few minutes.' })
    }

    const raw = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
    const body = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, clean(v)]))
    const type = body.type === 'newsletter' ? 'newsletter' : 'phone'

    // Hidden honeypot field (people never fill it): answer success, deliver nothing.
    if (body.mi_hp) return res.status(200).json({ success: true })
    if (typeof body.elapsedMs === 'number' && body.elapsedMs >= 0 && body.elapsedMs < 1500) {
      return res.status(400).json({ success: false, message: 'That was quick! Please wait a moment and try again.' })
    }

    const problem = validate(type, body)
    if (problem) return res.status(400).json({ success: false, message: problem })

    delete body.mi_hp
    delete body.elapsedMs
    const payload = { ...body, type, submittedAt: body.submittedAt || new Date().toISOString() }

    // Save to the sheet and send the email independently, so one failing
    // does not lose the submission.
    const [sheet, email] = await Promise.allSettled([saveToSheet(payload), sendEmail(type, payload)])
    if (sheet.status === 'rejected') console.error('Google Sheet error:', sheet.reason)
    if (email.status === 'rejected') console.error('Resend error:', email.reason)

    if (sheet.value === true || email.value === true) {
      return res.status(200).json({ success: true })
    }

    console.error('Submission was not stored: no working sheet or email destination.')
    return res.status(500).json({ success: false, message: 'Could not send your submission.' })
  } catch (error) {
    console.error('Contact API error:', error)
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' })
  }
}
