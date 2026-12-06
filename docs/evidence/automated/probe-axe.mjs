import { chromium } from 'playwright-core'
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module'
const require = createRequire(import.meta.url); const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')
const SRC = path.resolve('../../../src')
const srv = http.createServer((q, r) => { const f = path.join(SRC, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]); if (!fs.existsSync(f)) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' }[path.extname(f)] }); r.end(fs.readFileSync(f)) })
await new Promise((r) => srv.listen(0, r)); const base = 'http://127.0.0.1:' + srv.address().port + '/'
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' })
for (const [scheme, lang, wait] of [['light', 'ru', 0], ['light', 'ru', 1500], ['dark', 'kk', 0], ['dark', 'kk', 1500]]) {
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: scheme, bypassCSP: true, locale: 'en-US' }); const p = await c.newPage(); await p.goto(base + '?lang=' + lang); await p.addScriptTag({ content: AXE }); await p.waitForTimeout(wait)
  const r = await p.evaluate(() => axe.run(document, { runOnly: ['color-contrast'] }))
  console.log(scheme, lang, 'wait', wait, 'violations:', r.violations.length, 'incomplete:', r.incomplete.length)
  for (const v of r.violations) for (const n of v.nodes.slice(0, 3)) console.log('  ', n.target.join(' '), '|', (n.any[0] && n.any[0].message || '').slice(0, 150))
  await c.close()
}
await b.close(); srv.close()
