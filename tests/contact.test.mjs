// Tests for the production /api/contact (Resend email + Google Sheet). Run: npm test
// Both destinations are reached through fetch (the Resend SDK uses it too), so a fake fetch records every
// call and nothing leaves the machine.
import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

process.env.RESEND_API_KEY = 're_test_key'
process.env.FORMS_SHEET_URL = 'https://script.google.com/macros/s/TEST/exec'
process.env.VERCEL_ENV = 'production'
const { default: handler } = await import('../api/contact.js')

let calls = []
let behave = {}
globalThis.fetch = async (url, init = {}) => {
  url = String(url)
  const isSheet = url.includes('script.google.com')
  let body = init.body
  try { body = JSON.parse(init.body) } catch { /* keep text */ }
  const headers = Object.fromEntries(new Headers(init.headers || {}).entries())
  calls.push({ to: isSheet ? 'sheet' : 'resend', body, headers })
  const status = (isSheet ? behave.sheet : behave.resend) ?? 200
  const json = isSheet ? 'ok' : status < 300 ? JSON.stringify({ id: 'email_1' }) : JSON.stringify({ name: 'error', message: 'fail', statusCode: status })
  return new Response(json, { status, headers: { 'content-type': isSheet ? 'text/plain' : 'application/json' } })
}

const ORIGIN = 'https://www.themenopauseindia.com'
let n = 0
const id = () => `0f8fad5b-d9cb-469f-a165-7086772${String(80000 + ++n)}`
const lead = (over = {}) => ({
  type: 'phone', name: 'Test', phone: '+91 9876543210', email: 'test@example.org', consent: 'yes', updates: 'no',
  source: 'learn-guide:menopause-101-starter-guide', guide: 'yes', region: 'india', page: '/learn',
  submissionId: id(), elapsedMs: 9000, mi_hp: '', ...over,
})
let ip = 0
async function post(body, { origin = ORIGIN, method = 'POST', fixedIp } = {}) {
  const res = { code: 0, body: null, status(c) { this.code = c; return this }, json(b) { this.body = b; return this } }
  const errors = console.error
  console.error = () => {}
  try {
    await handler({ method, headers: { origin, 'x-forwarded-for': fixedIp || `203.0.113.${++ip % 250}` }, body }, res)
  } finally {
    console.error = errors
  }
  return res
}
beforeEach(() => { calls = []; behave = {} })

test('GET → 405, unchanged contract', async () => {
  const r = await post(undefined, { method: 'GET' })
  assert.equal(r.code, 405)
  assert.deepEqual(r.body, { success: false, message: 'Method not allowed' })
})

test('Indian guide lead → Sheet row + Resend email to the existing recipient, idempotency key set', async () => {
  const body = lead()
  const r = await post(body)
  assert.equal(r.code, 200)
  const sheet = calls.find((c) => c.to === 'sheet')
  const mail = calls.find((c) => c.to === 'resend')
  assert.equal(sheet.body.email, 'test@example.org')
  assert.equal(sheet.body.submissionId, body.submissionId)
  assert.equal(sheet.body.mi_hp, undefined)
  assert.deepEqual(mail.body.to, ['menopauseindiaasocial@gmail.com'])
  assert.equal(mail.body.from, 'Menopause India <contact@themenopauseindia.com>')
  assert.equal(mail.headers['idempotency-key'], `lead-${body.submissionId}`)
})

test('International guide lead with email only → accepted', async () => {
  const r = await post(lead({ phone: '', region: 'international' }))
  assert.equal(r.code, 200)
  assert.match(calls.find((c) => c.to === 'resend').body.text, /Region: Outside India/)
})

test('Indian lead without phone → 400 (unchanged rule)', async () => {
  const r = await post(lead({ phone: '' }))
  assert.equal(r.code, 400)
  assert.equal(calls.length, 0)
})

test('Newsletter → delivered with the newsletter subject', async () => {
  const r = await post({ type: 'newsletter', email: 'reader@example.org', consent: 'yes', source: 'footer', submissionId: id(), elapsedMs: 4000 })
  assert.equal(r.code, 200)
  assert.match(calls.find((c) => c.to === 'resend').body.subject, /Newsletter/)
})

test('Invalid email / missing consent → 400, nothing delivered', async () => {
  for (const bad of [{ email: 'nope' }, { consent: 'no' }]) {
    const r = await post(lead(bad))
    assert.equal(r.code, 400)
  }
  assert.equal(calls.length, 0)
})

test('Honeypot → silent 200, nothing delivered; bot-speed submit → 400', async () => {
  assert.equal((await post(lead({ mi_hp: 'x' }))).code, 200)
  assert.equal((await post(lead({ elapsedMs: 200 }))).code, 400)
  assert.equal(calls.length, 0)
})

test('Foreign origin → 403', async () => {
  assert.equal((await post(lead(), { origin: 'https://evil.example' })).code, 403)
  assert.equal(calls.length, 0)
})

test('Rate limit: 11th attempt from one IP in 10 minutes → 429', async () => {
  let r
  for (let i = 0; i < 11; i++) r = await post(lead(), { fixedIp: '198.51.100.9' })
  assert.equal(r.code, 429)
})

test('One destination down → still 200 (original behaviour); both down → 500', async () => {
  behave = { resend: 500 }
  assert.equal((await post(lead())).code, 200)
  behave = { resend: 500, sheet: 500 }
  const r = await post(lead())
  assert.equal(r.code, 500)
  assert.equal(r.body.success, false)
})

test('A retry reuses the same idempotency key, so Resend sends one email', async () => {
  const body = lead()
  await post(body)
  await post(body)
  const keys = calls.filter((c) => c.to === 'resend').map((c) => c.headers['idempotency-key'])
  assert.deepEqual(new Set(keys), new Set([`lead-${body.submissionId}`]))
})

const sentToSheet = () => calls.filter((c) => c.to === 'sheet').at(-1).body

test('Sheet: values that would run as formulas are stored as text, in every field', async () => {
  for (const bad of ['=HYPERLINK("http://example.invalid","x")', '+1+1', '-2+3', '@SUM(A1)', '  =1+1', '\t=1+1']) {
    await post(lead({ name: bad, page: bad, source: bad, extra: bad }))
    for (const field of ['name', 'page', 'source', 'extra']) {
      assert.match(sentToSheet()[field], /^'[=+\-@]/, `${field}: ${JSON.stringify(bad)}`)
    }
  }
})

test('Sheet: arrays cannot bypass the formula check', async () => {
  await post(lead({ name: ['=1+1'] }))
  assert.equal(sentToSheet().name, "'=1+1")
})

test('Sheet: phone numbers keep every digit; ordinary values are untouched', async () => {
  for (const phone of ['+91 9876543210', '+44 20 7946 0958', '+1 (415) 555-0100']) {
    await post(lead({ phone, whatsapp: phone, name: 'Asha Rao' }))
    assert.equal(sentToSheet().phone, `'${phone}`)
    assert.equal(sentToSheet().whatsapp, `'${phone}`)
    assert.equal(sentToSheet().name, 'Asha Rao')
    assert.equal(sentToSheet().email, 'test@example.org')
  }
  const mail = calls.filter((c) => c.to === 'resend').at(-1).body
  assert.match(mail.text, /Mobile: \+1 \(415\)/)
})

// Runs docs/google-sheets-leads.gs against a fake spreadsheet. Real Sheets behaviour (the apostrophe is
// hidden, simultaneous writes) was checked in a temporary Google Sheet; this covers the script's logic.
function appsScript() {
  const rows = []
  const cache = new Map()
  const sheet = {
    getLastRow: () => rows.length,
    appendRow: (r) => rows.push([...r]),
    getRange: () => ({ setNumberFormat: () => ({ setValues: ([r]) => rows.push([...r]) }) }),
  }
  const context = {
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache.get(k) ?? null, put: (k, v) => cache.set(k, v) }) },
    Utilities: { DigestAlgorithm: {}, Charset: {}, computeDigest: (_a, t) => t, base64Encode: (t) => t },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => sheet }), flush() {} },
    ContentService: { createTextOutput: (t) => t },
  }
  vm.createContext(context)
  vm.runInContext(readFileSync(new URL('../docs/google-sheets-leads.gs', import.meta.url), 'utf8'), context)
  const send = (data) => context.doPost({ postData: { contents: JSON.stringify(data) } })
  const saved = () => rows.slice(1).map((r) => Object.fromEntries(rows[0].map((c, i) => [c, r[i]])))
  return { send, saved, rows }
}

const sample = { type: 'phone', name: '=1+1', phone: "'+91 9876543210", email: 'test@example.org', submissionId: 'abc', submittedAt: '1' }

test('Apps Script: keeps the 12 columns, stores formulas as text and does not double-prefix', () => {
  const { send, saved, rows } = appsScript()
  send(sample)
  assert.deepEqual([...rows[0]], ['submittedAt', 'type', 'name', 'phone', 'email', 'whatsapp', 'message', 'consent', 'updates', 'guide', 'source', 'page'])
  assert.equal(saved()[0].name, "'=1+1")
  assert.equal(saved()[0].phone, "'+91 9876543210")
  assert.equal(saved()[0].email, 'test@example.org')
})

test('Apps Script: skips a retry but keeps every different submission', () => {
  const { send, saved } = appsScript()
  assert.equal(send(sample), 'ok')
  assert.equal(send({ ...sample, submittedAt: '2' }), 'duplicate')
  assert.equal(send({ ...sample, phone: "'+91 9000000000" }), 'ok')
  assert.equal(send({ ...sample, submissionId: 'def' }), 'ok')
  send({ ...sample, submissionId: '' })
  send({ ...sample, submissionId: '' })
  assert.equal(saved().length, 5)
})
