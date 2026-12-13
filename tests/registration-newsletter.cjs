const assert = require('node:assert/strict')
const fs = require('node:fs')
const Module = require('node:module')
const ts = require('typescript')
const filename = require('node:path').resolve(__dirname, '../app/api/account/[action]/route.ts')
const mod = new Module(filename, module)
mod.paths = module.paths
let registered = false, failed = false, newsletterCalls = 0, bridgeBody
const nativeRequire = mod.require.bind(mod)
mod.require = name => {
  if (name === 'next/server') return { NextResponse: { json: (body, options) => {
    const response = Response.json(body, options)
    response.cookies = { set() {} }
    return response
  } } }
  if (name === '@/lib/woo/account') return {
    AccountError: class extends Error {}, accountCookie: 'test',
    accountRequest: async (action, body) => {
      bridgeBody = body
      if (failed) throw new Error('registration failed')
      registered = true
      return { user: { email: 'verified-backend@example.com' }, session: 'session', expires: Date.now()/1000+100 }
    },
  }
  if (name === '@/lib/newsletter') return { subscribeNewsletter: async (email) => {
    assert.equal(registered, true)
    assert.equal(email, 'verified-backend@example.com')
    newsletterCalls++
    return Response.json({ message: 'Confirmation requested' }, { status: 502 })
  } }
  return nativeRequire(name)
}
mod._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText, filename)
async function register(consent, action = 'register') {
  const req = new Request('http://localhost:3200/api/account/register', { method: 'POST', headers: { origin: 'http://localhost:3200', host: 'localhost:3200', 'content-type': 'application/json' }, body: JSON.stringify({ email: 'browser@example.com', newsletterConsent: consent }) })
  req.cookies = { get() {} }
  return mod.exports.POST(req, { params: Promise.resolve({ action }) })
}
;(async () => {
  assert.equal((await register(false)).status, 200)
  assert.equal(newsletterCalls, 0)
  assert.equal(bridgeBody.newsletterConsent, false)
  await register('true')
  assert.equal(newsletterCalls, 0)
  const response = await register(true)
  assert.equal(response.status, 200)
  assert.equal((await response.json()).newsletter.ok, false)
  assert.equal(newsletterCalls, 1)
  assert.equal(bridgeBody.newsletterConsent, true)
  await register(true, 'login')
  assert.equal(newsletterCalls, 1)
  failed = true
  await register(true)
  assert.equal(newsletterCalls, 1)
  console.log('PASS: explicit opt-in only, server-returned email, no signup on login/failure, Brevo failure preserves account success')
})().catch(error => { console.error(error); process.exitCode = 1 })
