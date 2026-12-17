import { useEffect, useId, useRef, useState } from 'react'
import { isEmail, submitForm } from '../lib/forms'
import { newSubmissionId } from '../lib/analytics'

export default function NewsletterForm({ source = 'newsletter', dark = false }) {
  const id = useId()
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const inFlight = useRef(false)
  const submissionId = useRef(null)
  const honeypot = useRef(null)
  const startedAt = useRef(0)
  useEffect(() => {
    startedAt.current = Date.now()
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    if (inFlight.current) return
    if (!isEmail(email)) return setError('Please enter a valid email address.')
    setError('')
    setStatus('sending')
    inFlight.current = true
    submissionId.current ??= newSubmissionId()
    try {
      await submitForm(
        'newsletter',
        { email: email.trim(), consent: 'yes', source, mi_hp: honeypot.current?.value || '', elapsedMs: Date.now() - startedAt.current },
        { leadType: 'newsletter', submissionId: submissionId.current, analytics: { source } },
      )
      setStatus('done')
    } catch {
      setStatus('idle')
      setError('Something went wrong. Please try again.')
    } finally {
      inFlight.current = false
    }
  }

  if (status === 'done') {
    return <p className={`newsletter__done ${dark ? 'is-dark' : ''}`} role="status">Thank you for subscribing! Look out for our next email.</p>
  }

  return (
    <form className={`newsletter ${dark ? 'newsletter--dark' : ''}`} onSubmit={handleSubmit} noValidate>
      <input ref={honeypot} type="text" name="mi_hp" className="form__hp" tabIndex={-1} autoComplete="off" aria-hidden="true" defaultValue="" />
      <label htmlFor={`${id}-email`} className="sr-only">Email address</label>
      <div className="newsletter__row">
        <input
          id={`${id}-email`}
          type="email"
          autoComplete="email"
          placeholder="Your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={!!error || undefined}
        />
        <button type="submit" className="btn btn--primary" disabled={status === 'sending'}>
          {status === 'sending' ? 'Joining…' : 'Subscribe'}
        </button>
      </div>
      {error && <p className="form__error" role="alert">{error}</p>}
      <p className="newsletter__note">Occasional emails with new articles and episodes. Unsubscribe anytime.</p>
    </form>
  )
}
