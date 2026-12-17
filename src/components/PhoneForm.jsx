import { useEffect, useId, useRef, useState } from 'react'
import { isEmail, normaliseIndianMobile, normaliseInternationalPhone, submitForm } from '../lib/forms'
import { newSubmissionId } from '../lib/analytics'
import { setItem } from '../lib/storage'
import { Check } from './Icons'

export const LEAD_KEY = 'mi_phone_lead'

// Analytics lead type: guide requests vs. "contact me / keep me posted" enquiries.
function leadTypeFor(source, guide) {
  return guide || source.startsWith('learn-guide:') ? 'guide_download' : 'care_enquiry'
}

// `inline` drops the optional name and puts the number and button on one row.
// `guideFile` shows a download link after a successful sign-up (used by the Starter Guide popup).
export default function PhoneForm({ source = 'inline', onDone, compact = false, inline = false, guide = false, guideFile, guideSlug }) {
  const id = useId()
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  // Consent boxes start unticked: permission has to be an active choice.
  const [contact, setContact] = useState(false)
  const [updates, setUpdates] = useState(false)
  // Outside India: email is enough, phone becomes optional and any country code is accepted.
  const [international, setInternational] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('idle')
  const inFlight = useRef(false)
  // Reused across retries of the same submission, so analytics never counts a retry as a second lead.
  const submissionId = useRef(null)
  // Spam signals checked by /api/contact: a hidden field people never fill, and time spent on the form.
  const honeypot = useRef(null)
  const startedAt = useRef(0)
  useEffect(() => {
    startedAt.current = Date.now()
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    if (inFlight.current) return

    let phoneValue = ''
    let whatsappValue = ''
    if (international) {
      if (phone.trim()) {
        const intl = normaliseInternationalPhone(phone)
        if (!intl) return setError('Please enter a valid phone number with country code, or leave it blank.')
        phoneValue = intl
      }
    } else {
      const mobile = normaliseIndianMobile(phone)
      if (!mobile) return setError('Please enter a valid 10-digit Indian mobile number. Outside India? Use the email-only option below.')
      phoneValue = `+91 ${mobile}`
      if (whatsapp.trim()) {
        const wa = normaliseIndianMobile(whatsapp)
        if (!wa) return setError('Please enter a valid 10-digit WhatsApp number, or leave it blank.')
        whatsappValue = `+91 ${wa}`
      }
    }
    if (!isEmail(email)) return setError('Please enter a valid email address.')
    if (!contact) return setError('Please tick the box so we have your permission to contact you.')

    setError('')
    setStatus('sending')
    inFlight.current = true
    submissionId.current ??= newSubmissionId()
    const leadType = leadTypeFor(source, guide)
    try {
      await submitForm(
        'phone',
        {
          name: name.trim(),
          phone: phoneValue,
          email: email.trim(),
          whatsapp: whatsappValue,
          region: international ? 'international' : 'india',
          consent: contact ? 'yes' : 'no',
          updates: updates ? 'yes' : 'no',
          source,
          guide: guide ? 'yes' : 'no',
          mi_hp: honeypot.current?.value || '',
          elapsedMs: Date.now() - startedAt.current,
        },
        { leadType, submissionId: submissionId.current, analytics: { source, ...(guideSlug && { guide_slug: guideSlug }), region: international ? 'international' : 'india' } },
      )
      setItem(LEAD_KEY, 'submitted')
      setStatus('done')
      onDone?.()
    } catch {
      setStatus('idle')
      setError('Something went wrong. Please try again in a moment.')
    } finally {
      inFlight.current = false
    }
  }

  if (status === 'done') {
    return (
      <div className="form-success" role="status">
        <span className="form-success__icon"><Check /></span>
        <div>
          <strong>Thank you{name.trim() ? `, ${name.trim().split(' ')[0]}` : ''}!</strong>
          <p>You’re on the list. We’ll be in touch with new episodes and updates.</p>
          {guideFile && (
            <p>
              <a className="link-arrow" href={guideFile} target="_blank" rel="noreferrer">
                Download your free guide
              </a>
            </p>
          )}
        </div>
      </div>
    )
  }

  const phoneLabel = international ? 'Phone number (optional)' : 'Mobile number'

  return (
    <form className={`form ${compact || inline ? 'form--compact' : ''}`} onSubmit={handleSubmit} noValidate>
      <input ref={honeypot} type="text" name="mi_hp" className="form__hp" tabIndex={-1} autoComplete="off" aria-hidden="true" defaultValue="" />
      {!inline && (
        <div className="field">
          <label htmlFor={`${id}-name`}>Your first name </label>
          <input id={`${id}-name`} type="text" autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
      )}
      <div className="field-row">
        <div className="field">
          <label htmlFor={`${id}-phone`} className={inline ? 'sr-only' : undefined}>{phoneLabel}</label>
          <div className="phone-input">
            {!international && <span className="phone-input__prefix" aria-hidden="true">🇮🇳 +91</span>}
            <input
              id={`${id}-phone`}
              type="tel"
              inputMode={international ? 'tel' : 'numeric'}
              autoComplete={international ? 'tel' : 'tel-national'}
              placeholder={international ? '+44 7700 900123' : '98765 43210'}
              maxLength={20}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              aria-invalid={error.includes('number') || undefined}
              required={!international}
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor={`${id}-email`}>Email address</label>
          <input
            id={`${id}-email`}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={error.includes('email') || undefined}
            required
          />
        </div>
      </div>
      {!inline && !international && (
        <div className="field">
          <label htmlFor={`${id}-whatsapp`}>WhatsApp number <span className="field__optional">(optional)</span></label>
          <div className="phone-input">
            <span className="phone-input__prefix" aria-hidden="true">🇮🇳 +91</span>
            <input
              id={`${id}-whatsapp`}
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="Same as mobile, or leave blank"
              maxLength={18}
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
            />
          </div>
        </div>
      )}
      {!inline && (
        <button
          type="button"
          className="form__toggle"
          aria-pressed={international}
          onClick={() => {
            setInternational((v) => !v)
            setError('')
          }}
        >
          {international ? 'In India? Use your Indian mobile number' : 'Outside India? Continue with email only'}
        </button>
      )}
      <label className="checkbox">
        <input type="checkbox" checked={contact} onChange={(e) => setContact(e.target.checked)} />
        <span>
          I agree to Menopause India contacting me {international ? 'by email (and phone, if given)' : 'on this number and email'}. I can opt out anytime.
        </span>
      </label>
      <label className="checkbox checkbox--optional">
        <input type="checkbox" checked={updates} onChange={(e) => setUpdates(e.target.checked)} />
        <span>Send me the latest articles and podcast episodes.</span>
      </label>
      {error && <p className="form__error" role="alert">{error}</p>}
      {inline && <SubmitButton status={status} />}
      {!inline && <SubmitButton status={status} block />}
    </form>
  )
}

function SubmitButton({ status, block = false }) {
  return (
    <button className={`btn btn--primary ${block ? 'btn--block' : ''}`} type="submit" disabled={status === 'sending'}>
      {status === 'sending' ? 'Saving…' : 'Keep me posted'}
    </button>
  )
}
