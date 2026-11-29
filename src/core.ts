/**
 * Pure, dependency-free core for dsh-plugin-publish-doctor (Publish Doctor).
 * Reads only metadata from session events; never prompts, tool bodies or file contents.
 */

const SECRET_RE = /((?:token|key|secret|password|authorization|bearer)[^\s:=]{0,24}[:=]\s*)[^\s&]+/gi
const QUERY_RE = /([?&](?:token|key|secret|password|auth)=)[^&#\s]+/gi
/** Strip credential-looking substrings before anything is printed. */
export function redact(value: unknown): string {
  const text = value instanceof Error ? value.stack || value.message : String(value)
  return text.replace(SECRET_RE, '$1[redacted]').replace(QUERY_RE, '$1[redacted]')
}
export function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function analyze(events: readonly unknown[]): any {
  const list = Array.isArray(events) ? events : []
  const checks = [
    { key: 'manifest', label: 'dsh.bundle.patch declared', pass: false },
    { key: 'tests', label: 'offline tests observed', pass: false },
    { key: 'docs', label: 'README present', pass: false },
    { key: 'license', label: 'LICENSE present', pass: false },
  ]
  for (const e of list) {
    if (!isRecord(e) || !isRecord(e.data)) continue
    const t = typeof e.type === 'string' ? e.type : ''
    const text = typeof e.data.text === 'string' ? e.data.text : ''
    if (text.includes('dsh.bundle.patch')) checks[0].pass = true
    if (t.includes('test')) checks[1].pass = true
    if (text.includes('README') || (typeof e.data.path === 'string' && e.data.path.includes('README'))) checks[2].pass = true
    if (text.includes('LICENSE') || (typeof e.data.path === 'string' && e.data.path.includes('LICENSE'))) checks[3].pass = true
  }
  const passed = checks.filter(c => c.pass).length
  return { sampledEvents: list.length, checks, passed, total: checks.length, score: Math.round(100 * passed / checks.length) }
}

export function formatReport(a: any, opts: { json?: boolean } = {}): string {
  if (opts.json) return JSON.stringify(a, null, 2)
  const head = '[publish-doctor] ' + a.score + '/100 publish-readiness · ' + a.passed + '/' + a.total + ' checks pass'
  return [head, ...a.checks.map(c => '  ' + (c.pass ? '✓' : '·') + ' ' + c.label)].join('\n')
}
