import { Resend } from 'resend'

const isEmail = (value) =>
  typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())

// What each form must send. The contact form has no phone field and the
// newsletter form only has an email, so they cannot share the lead-form rules.
function validate(type, body) {
  if (!isEmail(body.email)) return 'Please enter a valid email address.'
  if (type === 'contact') {
    if (!body.name || !body.message) return 'Please provide your name and a message.'
    return null
  }
  if (type === 'newsletter') return null
  if (!body.phone || body.consent !== 'yes') {
    return 'Please provide your phone, email, and consent.'
  }
  return null
}

// Appends the submission as a row in the Google Sheet (see docs/google-sheets-leads.gs).
async function saveToSheet(payload) {
  const url = process.env.FORMS_SHEET_URL || process.env.VITE_FORMS_ENDPOINT
  if (!url) return false
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  })
  if (!response.ok) throw new Error(`Sheet responded ${response.status}`)
  return true
}

async function sendEmail(type, body) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return false
  const resend = new Resend(apiKey)
  const subjects = {
    contact: 'New Contact Message - Menopause India',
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
WhatsApp: ${body.whatsapp || 'Not provided'}
Message: ${body.message || 'Not provided'}
Contact consent: ${body.consent || 'Not provided'}
Newsletter updates: ${body.updates || 'no'}
Source: ${body.source || 'Not provided'}
Guide requested: ${body.guide || 'no'}
Page: ${body.page || 'Not provided'}
Submitted at: ${body.submittedAt || 'Not provided'}
      `,
  })
  if (error) throw new Error(error.message || 'Resend error')
  return true
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' })
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
    const type = ['contact', 'newsletter'].includes(body.type) ? body.type : 'phone'

    const problem = validate(type, body)
    if (problem) return res.status(400).json({ success: false, message: problem })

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
