// GA4 (G-LZX7JEBMTK) is loaded by the Google tag in index.html (GTM-MRN4WNCB).
// Page views are sent by GA4 enhanced measurement ("page changes based on browser history events"),
// so the app no longer sends its own page_view; doing both counted every page twice.
export function track(event, params = {}) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', event, params)
  }
}

// One specific event per lead type, in addition to the GA4 recommended `generate_lead` (the key event).
export const LEAD_EVENTS = {
  guide_download: 'guide_lead',
  newsletter: 'newsletter_signup',
  care_enquiry: 'care_enquiry',
}

const trackedSubmissions = new Set()

// Fires the conversion for a *successful* submission, at most once per submission id, so a failed
// attempt followed by a successful retry, or a double click, still counts as exactly one lead.
export function trackLeadSuccess(submissionId, leadType, params = {}) {
  if (!submissionId || trackedSubmissions.has(submissionId)) return false
  trackedSubmissions.add(submissionId)
  const payload = { lead_type: leadType, submission_id: submissionId, ...params }
  track('generate_lead', payload)
  if (LEAD_EVENTS[leadType]) track(LEAD_EVENTS[leadType], payload)
  return true
}

export function newSubmissionId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}
