const assert = require('node:assert/strict')
const fs = require('node:fs')
const Module = require('node:module')
const ts = require('typescript')
const filename = require('node:path').resolve(__dirname, '../app/api/newsletter/route.ts')
const mod = new Module(filename, module)
mod.filename = filename
mod.paths = module.paths
const nativeRequire = mod.require.bind(mod)
mod.require = name => {
  if (name !== '@/lib/newsletter') return nativeRequire(name)
  const helper = new Module(filename + '.helper', module)
  helper.paths = module.paths
  const helperRequire = helper.require.bind(helper)
  helper.require = id => id === 'server-only' ? {} : helperRequire(id)
  helper._compile(ts.transpileModule(fs.readFileSync(require('node:path').resolve(__dirname, '../lib/newsletter.ts'), 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText, filename + '.helper')
  return helper.exports
}
mod._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText, filename)
const { POST } = mod.exports
const req = (body, origin = 'http://localhost:3200') => new Request('http://localhost:3200/api/newsletter', {
  method: 'POST', headers: { origin, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
})
async function main() {
  process.env.BREVO_API_KEY = 'test-key'
  process.env.BREVO_NEWSLETTER_LIST_ID = '5'
  process.env.BREVO_DOI_TEMPLATE_ID = '12'
  delete process.env.SITE_URL
  let calls = 0
  global.fetch = async (url, options) => {
    calls++
    assert.equal(url, 'https://api.brevo.com/v3/contacts/doubleOptinConfirmation')
    const body = JSON.parse(options.body)
    assert.deepEqual(body.includeListIds, [5])
    assert.equal(body.templateId, 12)
    assert.equal(body.redirectionUrl, 'http://localhost:3200/newsletter/confirmed')
    assert.equal(body.email, 'test@example.com')
    return new Response('{}', { status: 201 })
  }
  assert.equal((await POST(req({ email: 'test@example.com', consent: true }, 'https://bad.example'))).status, 403)
  assert.equal((await POST(req({ email: 'invalid', consent: true }))).status, 400)
  assert.equal((await POST(req({ email: 'test@example.com' }))).status, 400)
  assert.equal((await POST(req({ website: 'bot' }))).status, 200)
  assert.equal(calls, 0)
  const normalized = new Request('http://localhost:3200/api/newsletter', {
    method: 'POST', headers: { host: '127.0.0.1:3200', origin: 'http://127.0.0.1:3200', 'Content-Type': 'application/json' },
    body: JSON.stringify({ website: 'diagnostic-no-mail' }),
  })
  assert.equal((await POST(normalized)).status, 200)
  assert.equal((await POST(req({ email: ' Test@Example.com ', consent: true }))).status, 200)
  assert.equal((await POST(req({ email: 'test@example.com', consent: true }))).status, 429)
  assert.equal(calls, 1)
  global.fetch = async () => { throw new Error('network') }
  assert.equal((await POST(req({ email: 'network@example.com', consent: true }))).status, 502)
  global.fetch = async () => new Response('{"code":"duplicate_parameter"}', { status: 400 })
  assert.equal((await POST(req({ email: 'existing@example.com', consent: true }))).status, 200)
  process.env.BREVO_NEWSLETTER_LIST_ID = 'invalid'
  assert.equal((await POST(req({ email: 'config@example.com', consent: true }))).status, 503)
  console.log('PASS: DOI payload, normalization, consent, origin protection, honeypot, cooldown, network error, duplicate and missing config (no real email sent)')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
