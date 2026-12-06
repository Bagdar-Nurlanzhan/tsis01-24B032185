// Development-only browser checks for the personal website.
// Usage: node run-tests.mjs local            (serves ../../../src on a local port)
//        node run-tests.mjs deployed https://<subdomain>/   (checks the public site)
// Needs Microsoft Edge or Chrome; set BROWSER_PATH if it is not in the default place.
import { chromium } from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const here = path.dirname(fileURLToPath(import.meta.url))
const SRC = path.resolve(here, '../../../src')
const SHOTS = path.resolve(here, '../shots')
const mode = process.argv[2] || 'local'
let BASE = process.argv[3] || ''
const BROWSER = process.env.BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const require = createRequire(import.meta.url)
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')
fs.mkdirSync(SHOTS, { recursive: true })

// ---- dictionaries (same files the site uses) ----
const win = {}
new Function('window', fs.readFileSync(path.join(SRC, 'js/content.js'), 'utf8'))(win)
new Function('window', fs.readFileSync(path.join(SRC, 'js/data.js'), 'utf8'))(win)
const DICT = win.SITE_CONTENT
const DATA = win.SITE_DATA
const LANGS = ['kk', 'ru', 'en']

// ---- tiny static server for local mode, with the same 404 behaviour as the host config ----
let server
if (mode === 'local') {
  const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml' }
  server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    let file = path.join(SRC, p === '/' ? 'index.html' : p)
    if (!file.startsWith(SRC) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
      return res.end(fs.readFileSync(path.join(SRC, '404.html')))
    }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' })
    res.end(fs.readFileSync(file))
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  BASE = `http://127.0.0.1:${server.address().port}/`
}
if (!BASE.endsWith('/')) BASE += '/'
const ORIGIN = new URL(BASE).origin

const browser = await chromium.launch({ executablePath: BROWSER })
const results = []
const today = new Date().toISOString().slice(0, 10)

async function open(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: opts.width || 1280, height: opts.height || 900 }, reducedMotion: opts.reducedMotion, colorScheme: opts.colorScheme, locale: opts.locale || 'en-US', javaScriptEnabled: opts.js !== false, bypassCSP: !!opts.bypassCSP })
  if (opts.blockStorage) await ctx.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked') } }) })
  const page = await ctx.newPage()
  page.errors = []
  page.foreign = []
  page.sizes = 0
  page.on('console', (m) => m.type() === 'error' && page.errors.push(m.text()))
  page.on('pageerror', (e) => page.errors.push(e.message))
  page.on('request', (r) => { const u = new URL(r.url()); if (u.origin !== ORIGIN && !u.protocol.startsWith('data')) page.foreign.push(r.url()) })
  page.on('response', async (r) => { try { page.sizes += (await r.body()).length } catch { /* redirect or aborted */ } })
  page.ctx = ctx
  if (mode === 'deployed' && opts.js !== false) await page.goto(BASE) // the free host runs a JavaScript check once per browser; this sets its cookie
  return page
}
let hostPage
async function viaBrowser(fn, arg) { if (mode !== 'deployed') return null; hostPage ||= await open(); return hostPage.evaluate(fn, arg) }
const getText = async (rel) => (mode === 'deployed' ? viaBrowser((u) => fetch(u).then((r) => r.text()), BASE + rel) : (await fetch(BASE + rel)).text())
const getHead = async (rel) => (mode === 'deployed' ? viaBrowser((u) => fetch(u).then((r) => ({ status: r.status, ct: r.headers.get('content-type') })), BASE + rel) : (async () => { const r = await fetch(BASE + rel); return { status: r.status, ct: r.headers.get('content-type') } })())
const close = (p) => p.ctx.close()
const visibleTextOf = (p, sel) => p.locator(sel).innerText()
const eq = (a, b, msg) => { if (a !== b) throw new Error(`${msg}: expected "${b}" but got "${a}"`) }
const ok = (c, msg) => { if (!c) throw new Error(msg) }

async function textMatchesDictionary(page, lang) {
  const bad = await page.evaluate(([lang, dict]) => {
    const out = []
    document.querySelectorAll('[data-i18n]').forEach((n) => { if (n.textContent !== dict[n.getAttribute('data-i18n')]) out.push(n.getAttribute('data-i18n')) })
    return out
  }, [lang, DICT[lang]])
  ok(bad.length === 0, `texts not in ${lang}: ${bad.join(', ')}`)
  eq(await page.getAttribute('html', 'lang'), lang, 'html lang')
  // lists rendered by JavaScript
  const subjects = await page.locator('#subjects-completed li h4').allInnerTexts()
  eq(subjects[0], DICT[lang]['subject.' + DATA.completedSubjects[0] + '.name'], 'first subject')
}

const tests = []
const T = (ac, category, steps, expected, fn) => tests.push({ ac, category, steps, expected, fn })

for (const [ac, lang, name] of [['AC-01', 'ru', 'Russian'], ['AC-03', 'kk', 'Kazakh'], ['AC-05', 'en', 'English']]) {
  T(ac, 'language', `Open home, click ${lang.toUpperCase()} button`, `All data-i18n texts equal the ${name} dictionary and html lang is ${lang}`, async () => {
    const p = await open(); await p.goto(BASE + '?lang=' + (lang === 'en' ? 'ru' : 'en'))
    await p.click(`[data-testid="lang-${lang}"]`)
    await textMatchesDictionary(p, lang)
    const letters = (await p.locator('main').innerText()).match(/\p{L}/gu) || []
    const cyr = letters.filter((c) => /\p{Script=Cyrillic}/u.test(c)).length / letters.length
    if (lang !== 'en') ok(cyr > 0.8, `Cyrillic share too low (${cyr.toFixed(2)})`); else ok(cyr < 0.05, 'English page contains Cyrillic text')
    await p.screenshot({ path: path.join(SHOTS, `${mode}-${lang}-desktop.png`), fullPage: true }); await close(p)
    return `all texts match the ${lang} dictionary; html lang=${lang}`
  })
}
T('AC-02', 'language', 'Select RU, open the site again without a parameter', 'Page is still Russian (localStorage)', async () => {
  const p = await open(); await p.goto(BASE); await p.click('[data-testid="lang-ru"]')
  await p.goto(BASE); eq(await p.getAttribute('html', 'lang'), 'ru', 'lang after reopening')
  await p.reload(); eq(await p.getAttribute('html', 'lang'), 'ru', 'lang after reload'); await close(p)
  return 'RU kept after reopening and reload'
})
T('AC-04', 'language', 'Open KK and inspect Kazakh letters', 'Letters ә ғ қ ң ө ұ ү і are present, no replacement characters', async () => {
  const p = await open(); await p.goto(BASE + '?lang=kk'); const txt = await p.locator('body').innerText()
  const missing = [...'әғқңөұүі'].filter((c) => !txt.toLowerCase().includes(c)); ok(missing.length === 0, 'missing letters: ' + missing.join(''))
  ok(!txt.includes('\uFFFD'), 'replacement character found')
  const charset = await p.evaluate(() => document.characterSet); eq(charset, 'UTF-8', 'document charset')
  await p.locator('#intro').screenshot({ path: path.join(SHOTS, `${mode}-kk-letters.png`) }); await close(p)
  return 'all eight letters shown; charset UTF-8; no U+FFFD'
})
T('AC-06', 'content', 'Open the education section in each language', 'KBTU, major and school are shown', async () => {
  for (const l of LANGS) {
    const p = await open(); await p.goto(BASE + '?lang=' + l); const t = await visibleTextOf(p, '#education')
    for (const k of ['education.univ.value', 'education.major.value', 'education.school.value']) ok(t.includes(DICT[l][k]), `${l}: missing ${k}`)
    await close(p)
  }
  return 'university, major and school present in kk, ru and en'
})
T('AC-07', 'content', 'Count completed subjects in each language', 'At least 10 subjects with descriptions', async () => {
  const counts = []
  for (const l of LANGS) {
    const p = await open(); await p.goto(BASE + '?lang=' + l)
    const n = await p.locator('#subjects-completed li').count(); const d = await p.locator('#subjects-completed li p').count()
    ok(n >= 10 && d === n, `${l}: ${n} subjects, ${d} descriptions`); counts.push(n); await close(p)
  }
  return `completed subjects: ${counts.join(', ')} (all with descriptions)`
})
T('AC-08', 'links', 'Check every project link and request it', 'https GitHub URL, rel noopener, HTTP 200', async () => {
  const p = await open(); await p.goto(BASE + '?lang=en')
  const links = await p.$$eval('#projects-list a, #github-link', (as) => as.map((a) => ({ href: a.href, rel: a.rel, target: a.target })))
  ok(links.length === DATA.projects.length + 1, 'link count ' + links.length)
  for (const l of links) {
    ok(l.href.startsWith('https://github.com/Bagdar-Nurlanzhan'), 'unexpected link ' + l.href)
    ok(l.rel.includes('noopener') && l.target === '_blank', 'missing rel/target on ' + l.href)
    const r = await fetch(l.href, { method: 'GET', redirect: 'follow' }); eq(r.status, 200, 'status of ' + l.href)
  }
  await close(p); return `${links.length} links checked, all HTTP 200`
})
T('AC-09', 'security', 'Fetch every site file and load all languages recording requests', 'No http:// links or assets, no other origins', async () => {
  for (const f of ['index.html', '404.html', 'css/style.css', 'js/app.js', 'js/content.js', 'js/data.js']) {
    const t = await getText(f); ok(!/http:\/\//i.test(t.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '')), 'http:// found in ' + f)
  }
  if (mode === 'deployed') ok(BASE.startsWith('https://'), 'site is not served over HTTPS')
  for (const l of LANGS) { const p = await open(); await p.goto(BASE + '?lang=' + l); ok(p.foreign.length === 0, 'foreign requests: ' + p.foreign.join(', ')); await close(p) }
  return 'no http:// strings; no requests to other origins'
})
T('AC-10', 'responsive', 'At 375 px press the menu button', 'Navigation opens; no horizontal scrolling', async () => {
  const p = await open({ width: 375, height: 800 }); await p.goto(BASE + '?lang=en')
  ok(!(await p.locator('#site-nav').isVisible()), 'nav should be collapsed at 375 px')
  await p.click('[data-testid="menu"]'); ok(await p.locator('#site-nav').isVisible(), 'nav not visible after click')
  eq(await p.getAttribute('[data-testid="menu"]', 'aria-expanded'), 'true', 'aria-expanded')
  await p.screenshot({ path: path.join(SHOTS, `${mode}-mobile-menu.png`) })
  const sw = await p.evaluate(() => document.documentElement.scrollWidth); ok(sw <= 375, 'scrollWidth ' + sw); await close(p)
  return 'menu opened; aria-expanded true; scrollWidth 375'
})
T('AC-11', 'navigation', 'At 375 px open the menu and choose Projects', 'Menu closes and the section is in view', async () => {
  const p = await open({ width: 375, height: 800 }); await p.goto(BASE + '?lang=en'); await p.click('[data-testid="menu"]')
  await p.click('#site-nav a[href="#projects"]'); await p.waitForTimeout(900)
  ok(!(await p.locator('#site-nav').isVisible()), 'menu still open')
  const top = await p.evaluate(() => document.querySelector('#projects').getBoundingClientRect().top); ok(top < 400 && top > -50, 'projects not in view (top=' + top + ')'); await close(p)
  return 'menu closed; Projects section scrolled into view'
})
T('AC-12', 'privacy', 'Read the contact section', 'Email and GitHub only; no phone or address', async () => {
  for (const l of LANGS) {
    const p = await open(); await p.goto(BASE + '?lang=' + l); const t = await visibleTextOf(p, '#contact')
    ok(t.includes(`${DATA.email.user}@${DATA.email.domain}`), l + ': email missing')
    ok(!/\+?\d[\d\s().-]{8,}\d/.test(t), l + ': phone-like number'); ok(!/(street|avenue|ул\.|улица|көше|проспект|дом\s?\d)/i.test(t), l + ': address-like text')
    const html = await getText(''); ok(!html.includes(`${DATA.email.user}@${DATA.email.domain}`), 'email written in plain HTML')
    await close(p)
  }
  return 'email and GitHub link only; email is not in the static HTML'
})
T('AC-13', 'privacy', 'Open the privacy section in each language', 'Privacy statement in the selected language', async () => {
  for (const l of LANGS) { const p = await open(); await p.goto(BASE + '?lang=' + l); eq(await visibleTextOf(p, '#privacy p'), DICT[l]['privacy.text'], l + ' privacy'); await close(p) }
  return 'privacy text matches the dictionary in kk, ru and en'
})
T('AC-14', 'accessibility', 'Press Tab, follow the skip link, run axe-core in each language and on mobile', 'Skip link works, focus visible, no serious or critical violations', async () => {
  const p = await open(); await p.goto(BASE + '?lang=en'); await p.keyboard.press('Tab')
  eq(await p.evaluate(() => document.activeElement.className), 'skip', 'first focus'); await p.keyboard.press('Enter')
  eq(await p.evaluate(() => document.activeElement.id), 'main', 'focus after skip link')
  await p.keyboard.press('Tab'); const outline = await p.evaluate(() => getComputedStyle(document.activeElement).outlineStyle); ok(outline !== 'none', 'no focus outline')
  const imgs = await p.$$eval('img', (is) => is.filter((i) => !i.hasAttribute('alt')).length); eq(imgs, 0, 'images without alt'); await close(p)
  let summary = []
  for (const [l, w] of [['kk', 1280], ['ru', 1280], ['en', 1280], ['en', 375]]) {
    const q = await open({ width: w, bypassCSP: true }); await q.goto(BASE + '?lang=' + l); await q.addScriptTag({ content: AXE }); await q.waitForTimeout(800) /* let page transitions and the hero animation settle before axe measures */
    const r = await q.evaluate(() => axe.run(document, { resultTypes: ['violations'] }))
    const bad = r.violations.filter((v) => ['serious', 'critical'].includes(v.impact)); ok(bad.length === 0, `${l}/${w}: ` + bad.map((v) => v.id).join(','))
    summary.push(`${l}/${w}px: ${r.violations.length} violations (0 serious)`); await close(q)
  }
  return 'skip link and focus ok; axe-core ' + summary.join('; ')
})
T('AC-15', 'accessibility', 'Click each language button and read aria-pressed', 'Exactly the chosen button is pressed', async () => {
  const p = await open(); await p.goto(BASE)
  for (const l of LANGS) {
    await p.click(`[data-testid="lang-${l}"]`)
    const states = await p.$$eval('[data-testid^="lang-"]', (bs) => bs.map((b) => b.getAttribute('data-testid') + '=' + b.getAttribute('aria-pressed')))
    eq(states.filter((s) => s.endsWith('=true')).join(), `lang-${l}=true`, 'pressed buttons')
  } await close(p); return 'aria-pressed follows the selected language'
})
T('', 'language', 'Open /?lang=kk directly', 'Kazakh page; URL keeps the parameter', async () => {
  const p = await open(); await p.goto(BASE + '?lang=kk'); eq(await p.getAttribute('html', 'lang'), 'kk', 'lang'); await p.click('[data-testid="lang-en"]')
  ok(p.url().includes('lang=en'), 'url not updated: ' + p.url()); await close(p); return 'parameter read and updated'
})
T('', 'responsive', 'At 375 px load every language and measure element widths', 'No horizontal scrolling and no element wider than the screen', async () => {
  const sizes = []
  for (const l of LANGS) {
    const p = await open({ width: 375, height: 800 }); await p.goto(BASE + '?lang=' + l)
    const r = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, wide: [...document.querySelectorAll('body *')].filter((e) => !e.closest('svg') && e.getBoundingClientRect().right > 376).map((e) => e.tagName + '.' + e.className).slice(0, 5) }))
    ok(r.sw <= 375 && r.wide.length === 0, `${l}: scrollWidth ${r.sw}, wide: ${r.wide.join(',')}`); sizes.push(r.sw)
    await p.screenshot({ path: path.join(SHOTS, `${mode}-${l}-mobile.png`), fullPage: true }); await close(p)
  } return 'scrollWidth ' + sizes.join(', ') + ' (375 px screens)'
})
T('', 'language', 'Read title, meta description and html lang in each language', 'All three are localised', async () => {
  const seen = new Set()
  for (const l of LANGS) {
    const p = await open(); await p.goto(BASE + '?lang=' + l); eq(await p.title(), DICT[l]['meta.title'], l + ' title')
    eq(await p.getAttribute('meta[name="description"]', 'content'), DICT[l]['meta.description'], l + ' description'); seen.add(await p.title()); await close(p)
  } ok(seen.size === 3, 'titles not distinct'); return 'three distinct titles and descriptions'
})
T('', 'language', 'Open the site with browser language kk-KZ, ru-RU and fr-FR', 'kk, ru and the English default', async () => {
  const got = []
  for (const [loc, want] of [['kk-KZ', 'kk'], ['ru-RU', 'ru'], ['fr-FR', 'en']]) {
    const p = await open({ locale: loc }); await p.goto(BASE); eq(await p.getAttribute('html', 'lang'), want, 'lang for ' + loc); got.push(loc + '->' + want); await close(p)
  } return got.join(', ')
})
T('', 'error handling', 'Open a page that does not exist', 'Custom, language-aware 404 page', async () => {
  const p = await open(); const r = await p.goto(BASE + 'no-such-page.html'); ok(r.status() === 404, 'status ' + r.status())
  eq(await p.locator('h1').innerText(), DICT.en['notfound.title'], '404 heading'); await p.click('[data-testid="lang-kk"]')
  eq(await p.locator('h1').innerText(), DICT.kk['notfound.title'], '404 heading kk'); await p.screenshot({ path: path.join(SHOTS, `${mode}-404.png`) }); await close(p)
  return 'status 404 with localised custom page'
})
T('', 'error handling', 'Block localStorage and switch language', 'Site still works for the visit', async () => {
  const p = await open({ blockStorage: true }); await p.goto(BASE); await p.click('[data-testid="lang-ru"]'); eq(await p.getAttribute('html', 'lang'), 'ru', 'lang')
  ok(!p.errors.some((e) => /blocked/.test(e)), 'uncaught storage error'); await close(p); return 'language switch works without storage, no uncaught errors'
})
T('', 'error handling', 'Disable JavaScript and open the page', 'Main English text is still readable', async () => {
  const p = await open({ js: false }); await p.goto(BASE)
  if (mode === 'deployed' && /requires Javascript|aes\.js/i.test(await p.content())) throw new Error('the host shows its JavaScript browser check instead of the page when JavaScript is off (hosting limitation)')
  const t = await visibleTextOf(p, 'main')
  ok(t.includes('KBTU') && t.includes('Third year'), 'fallback text missing'); await close(p)
  return 'English fallback shown (subject and project lists need JavaScript: known limitation)'
})
T('', 'performance', 'Load the home page and sum transferred bytes', 'Under 300 KB, no console errors, no other origins', async () => {
  const p = await open(); await p.goto(BASE + '?lang=kk'); await p.waitForLoadState('networkidle')
  ok(p.sizes < 300 * 1024, 'bytes ' + p.sizes); ok(p.errors.length === 0, 'console errors: ' + p.errors.join(' | ')); ok(p.foreign.length === 0, 'foreign requests')
  const kb = Math.round(p.sizes / 1024); await close(p); return `${kb} KB transferred; no console errors`
})
T('AC-11', 'accessibility', 'At 375 px open the menu with the keyboard, choose Education with Enter', 'Focus moves to the chosen section (not lost)', async () => {
  const p = await open({ width: 375, height: 800 }); await p.goto(BASE + '?lang=en'); await p.focus('[data-testid="menu"]'); await p.keyboard.press('Enter')
  await p.focus('#site-nav a[href="#education"]'); await p.keyboard.press('Enter'); await p.waitForTimeout(400)
  eq(await p.evaluate(() => document.activeElement.id), 'education', 'focused element'); await close(p); return 'focus on #education after the menu closes'
})
T('', 'security', 'Read the Content-Security-Policy meta tag of both pages and load them', 'Policy present, no violations reported', async () => {
  for (const f of ['', '404.html']) {
    const html = await getText(f); ok(/Content-Security-Policy[^>]+script-src 'self'/.test(html), 'CSP missing in ' + (f || 'index'))
  }
  const p = await open(); await p.goto(BASE + '?lang=ru'); await p.click('[data-testid="lang-kk"]'); ok(p.errors.length === 0, 'console/CSP errors: ' + p.errors.join(' | ')); await close(p)
  return 'CSP present on both pages; no violations while switching languages'
})
T('', 'accessibility', 'Emulate prefers-reduced-motion and scroll', 'Sections are not animated', async () => {
  const p = await open({ reducedMotion: 'reduce' }); await p.goto(BASE)
  const tr = await p.evaluate(() => [...document.querySelectorAll('.reveal')].map((e) => getComputedStyle(e).transform + getComputedStyle(e).transitionDuration)); ok(tr.every((x) => x.startsWith('none0s')), 'animated: ' + tr[0]); await close(p)
  return 'no transform or transition on sections'
})

// ---- extra checks added after the agentic test review (G-01, G-02, G-03, G-05, G-06, G-08) ----
T('AC-03', 'language', 'Compare the three dictionaries key by key', 'Same keys, no empty values, kk differs from en/ru except an allowlist', async () => {
  const en = DICT.en, same = new Set(['brand', 'footer.text', 'lang.kk', 'lang.ru', 'lang.en', 'project.shop.name', 'project.album.name', 'project.campus.name', 'project.trustcore.name'])
  for (const l of ['kk', 'ru']) {
    ok(Object.keys(DICT[l]).join() === Object.keys(en).join(), l + ': keys differ')
    for (const [k, v] of Object.entries(DICT[l])) {
      ok(typeof v === 'string', l + ' ' + k + ' not a string')
      if (!v && !k.endsWith('.desc')) throw new Error(l + ' empty: ' + k)
      if (v === en[k] && !same.has(k) && !/\.desc$/.test(k) && !/^lang\./.test(k)) throw new Error(`${l}.${k} equals the English text (untranslated?)`)
    }
  }
  const kkOnly = /[әғқңөұүһ]/i; ok(kkOnly.test(Object.values(DICT.kk).join(' ')), 'kk has no Kazakh letters'); ok(!kkOnly.test(Object.entries(DICT.ru).filter(([k]) => !k.startsWith('lang.')).map(([, v]) => v).join(' ')), 'ru contains Kazakh-only letters')
  return `${Object.keys(en).length} keys in each language; no untranslated values; Kazakh-only letters only in kk`
})
T('AC-07', 'content', 'Compare every rendered subject card with the dictionary; check duplicates', 'Each card has its own title; no subject is both completed and current', async () => {
  const dup = DATA.completedSubjects.filter((x) => DATA.currentSubjects.includes(x)); eq(dup.join(), '', 'subjects listed as both completed and current')
  for (const l of LANGS) {
    const p = await open(); await p.goto(BASE + '?lang=' + l)
    const titles = await p.locator('#subjects-completed h4').allInnerTexts(); eq(titles.join('|'), DATA.completedSubjects.map((k) => DICT[l]['subject.' + k + '.name']).join('|'), l + ' completed titles')
    ok(new Set(titles).size === titles.length, l + ' duplicate titles in one list'); await close(p)
  }
  return 'all cards match the dictionary in order; titles unique inside each list; overlap uiux,cyber is the student\'s own data'
})
T('AC-02', 'language', 'Check priority URL > stored value > browser language, invalid values, hash', 'Priority holds, invalid values fall back safely, hash kept', async () => {
  let p = await open({ locale: 'kk-KZ' }); await p.addInitScript(() => localStorage.setItem('lang', 'ru')); await p.goto(BASE); eq(await p.getAttribute('html', 'lang'), 'ru', 'stored beats browser'); await close(p)
  p = await open(); await p.addInitScript(() => { if (!sessionStorage.getItem('seed')) { localStorage.setItem('lang', 'ru'); sessionStorage.setItem('seed', '1') } }); await p.goto(BASE + '?lang=en'); eq(await p.getAttribute('html', 'lang'), 'en', 'URL beats stored'); await close(p)
  for (const bad of ['xx', 'KK', '']) { p = await open(); await p.goto(BASE + '?lang=' + bad); eq(await p.getAttribute('html', 'lang'), 'en', 'invalid ?lang=' + bad); ok(p.errors.length === 0, 'errors'); await close(p) }
  p = await open(); await p.addInitScript(() => localStorage.setItem('lang', '<img src=x onerror=alert(1)>')); await p.goto(BASE); eq(await p.getAttribute('html', 'lang'), 'en', 'invalid stored value'); await close(p)
  p = await open(); await p.goto(BASE + '#projects'); await p.click('[data-testid="lang-kk"]'); ok(p.url().endsWith('#projects') && p.url().includes('lang=kk'), 'hash lost: ' + p.url()); await close(p)
  return 'URL > stored > browser; invalid ?lang and stored values fall back to en; hash preserved'
})
T('AC-08', 'links', 'Match every external href against the exact pattern', 'Only the owner\'s GitHub URLs, each a project key', async () => {
  const p = await open(); await p.goto(BASE + '?lang=ru')
  const hrefs = await p.$$eval('a[href^="http"]', (as) => as.map((a) => a.href)); const re = /^https:\/\/github\.com\/Bagdar-Nurlanzhan(\/[A-Za-z0-9._-]+)?$/
  for (const h of hrefs) ok(re.test(h), 'unexpected external link ' + h)
  for (const pr of DATA.projects) ok(hrefs.includes(pr.url), 'project link missing ' + pr.url)
  const labels = await p.$$eval('#projects-list a', (as) => as.map((a) => a.getAttribute('aria-label'))); ok(labels.every((x) => x.startsWith(DICT.ru['projects.open'])), 'link labels not Russian'); await close(p)
  return `${hrefs.length} external links match the exact pattern; labels localised`
})
T('AC-12', 'privacy', 'Scan all pages and dictionaries for phone, address, grade and ID patterns; check cookies and storage', 'No private patterns; no cookies; storage holds only lang', async () => {
  const bad = [/\+?\d[\d\s().-]{6,}\d/, /\b\d{6,}\b/, /\b(GPA|grade|оценк|баға)\b/i, /\b(ул\.|көш|мкр|пр\.|str\.|apt\b)/i]
  const texts = Object.values(DICT).flatMap((d) => Object.values(d)).concat([JSON.stringify(DATA.projects)])
  for (const t of texts) for (const re of bad) ok(!re.test(t), `pattern ${re} in "${t.slice(0, 40)}"`)
  const p = await open(); await p.goto(BASE); for (const l of LANGS) await p.click(`[data-testid="lang-${l}"]`)
  eq(await p.evaluate(() => document.cookie.split('; ').filter((c) => c && !c.startsWith('__test=')).join('; ')), '', 'cookies set by the site (the free host adds its own __test cookie for its bot check)'); eq(await p.evaluate(() => Object.keys(localStorage).join()), 'lang', 'localStorage keys')
  eq(await p.locator('a[href^="mailto:"]').count(), 1, 'mailto links'); eq(await p.locator('a[href^="tel:"]').count(), 0, 'tel links')
  eq(await p.locator('form, input, iframe, object, img').count(), 0, 'forms/inputs/frames/images'); await close(p)
  const files = fs.readdirSync(SRC, { recursive: true }).filter((f) => fs.statSync(path.join(SRC, f)).isFile()); ok(files.every((f) => /\.(html|css|js|svg)$|(^|[\\/])\.htaccess$/.test(f)), 'unexpected file in src: ' + files.join(','))
  return `no private patterns in ${texts.length} strings; cookies empty; storage keys: lang; ${files.length} files in src, all allowed types`
})
T('', 'error handling', 'Block content.js and data.js from loading', 'Page does not break; English fallback stays', async () => {
  for (const f of ['content.js', 'data.js']) {
    const p = await open(); await p.route('**/js/' + f, (r) => r.abort()); await p.goto(BASE + '?lang=ru')
    ok(!p.errors.some((e) => /Uncaught|TypeError|ReferenceError/.test(e)), `${f}: uncaught error ${p.errors.join('|')}`); ok((await visibleTextOf(p, '#education')).includes('Kazakh-British') || f === 'data.js', f + ': fallback missing'); await close(p)
  }
  return 'no uncaught errors when a script is missing; fallback text visible'
})
T('', 'security', 'Search the source for dangerous DOM and script patterns', 'No innerHTML, eval, document.write, inline handlers or foreign scripts', async () => {
  const js = fs.readFileSync(path.join(SRC, 'js/app.js'), 'utf8') + fs.readFileSync(path.join(SRC, 'js/data.js'), 'utf8')
  ok(!/innerHTML|outerHTML|insertAdjacent|document\.write|\beval\(|new Function/.test(js), 'dangerous API in js')
  for (const f of ['index.html', '404.html']) { const h = fs.readFileSync(path.join(SRC, f), 'utf8'); ok(!/\son\w+\s*=/.test(h), 'inline handler in ' + f); ok(!/<script[^>]+src="https?:/.test(h), 'foreign script in ' + f) }
  return 'no innerHTML/eval/document.write; no inline handlers; no foreign scripts'
})

// ---- visual enhancements (iteration 2, after the design update of 6 December 2026) ----
T('AC-16', 'accessibility', 'Open the site in dark system mode, toggle the theme button, run axe-core in both themes (kk desktop, en 375 px)', 'Theme follows the system and the button; no serious or critical violations in either theme', async () => {
  let p = await open({ colorScheme: 'dark' }); await p.goto(BASE + '?lang=kk'); eq(await p.getAttribute('html', 'data-theme'), 'dark', 'dark by system'); eq(await p.getAttribute('[data-testid="theme"]', 'aria-pressed'), 'true', 'aria-pressed dark')
  await p.screenshot({ path: path.join(SHOTS, `${mode}-dark-desktop.png`), fullPage: true }); await close(p)
  const seen = []
  for (const [scheme, w, l] of [['dark', 1280, 'kk'], ['dark', 375, 'en'], ['light', 1280, 'ru']]) {
    const q = await open({ colorScheme: scheme, width: w, bypassCSP: true }); await q.goto(BASE + '?lang=' + l); await q.addScriptTag({ content: AXE }); await q.waitForTimeout(800)
    if (scheme === 'light') { await q.click('[data-testid="theme"]'); eq(await q.getAttribute('html', 'data-theme'), 'dark', 'toggle to dark'); await q.waitForTimeout(700) /* let the colour transition finish before axe measures contrast */ }
    const r = await q.evaluate(() => axe.run(document, { resultTypes: ['violations'] })); const bad = r.violations.filter((v) => ['serious', 'critical'].includes(v.impact))
    ok(bad.length === 0, `${scheme}/${w}/${l}: ` + bad.map((v) => v.id + ' ' + v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(';')).join(',')); seen.push(`${scheme}/${w}px/${l}: ${r.violations.length} violations (0 serious)`)
    if (w === 375) await q.screenshot({ path: path.join(SHOTS, `${mode}-dark-mobile.png`), fullPage: true }); await close(q)
  }
  return 'dark by system, button switches; axe-core ' + seen.join('; ')
})
T('AC-06', 'content', 'Read the numbers of the stats strip in every language', 'Numbers equal the data (11, 5, 5, 3) after the count-up', async () => {
  for (const l of LANGS) {
    const p = await open(); await p.goto(BASE + '?lang=' + l); await p.waitForTimeout(1500)
    eq((await p.locator('.stats dd').allInnerTexts()).join(','), [DATA.completedSubjects.length, DATA.currentSubjects.length, DATA.projects.length, DATA.languages.length].join(','), l + ' stats'); await close(p)
  } return 'stats 11, 5, 5, 3 in kk, ru and en'
})
T('', 'navigation', 'Scroll to Projects and read the progress bar and the active nav link', 'Progress bar grows; Projects link is marked aria-current', async () => {
  const p = await open(); await p.goto(BASE + '?lang=en'); await p.evaluate(() => document.querySelector('#projects').scrollIntoView()); await p.waitForTimeout(900)
  eq(await p.getAttribute('#site-nav a[href="#projects"]', 'aria-current'), 'location', 'aria-current'); const v = Number(await p.evaluate(() => getComputedStyle(document.querySelector('.progress span')).getPropertyValue('--p'))); ok(v > 0.2 && v < 1, 'progress ' + v)
  const sw = await p.evaluate(() => document.documentElement.scrollWidth); ok(sw <= 1280, 'scrollWidth ' + sw); await close(p); return `Projects link active; progress ${v.toFixed(2)}`
})
if (mode === 'deployed') {
  T('', 'deployed', 'Open the public URL over HTTPS and read response headers', 'HTTPS URL, 200 OK, charset utf-8', async () => {
    ok(BASE.startsWith('https://'), 'not https'); const r = await getHead(''); eq(r.status, 200, 'status'); ok(/utf-8/i.test(r.ct || ''), 'content-type: ' + r.ct)
    const hh = await getHead('favicon.svg'); eq(hh.status, 200, 'favicon status'); const hc = await getHead('css/style.css'); eq(hc.status, 200, 'css status')
    return `HTTP ${r.status}; content-type ${r.ct}; favicon and CSS HTTP 200`
  })
}

for (const [i, t] of tests.entries()) {
  const id = 'T-' + String(i + 1).padStart(2, '0')
  let actual, result = 'PASS'
  try { actual = await t.fn() } catch (e) { actual = String(e.message).split('\n')[0]; result = 'FAIL' }
  results.push({ test_id: id, ac_id: t.ac, category: t.category, steps: t.steps, expected: t.expected, actual, result, date: today, mode, base: BASE })
  console.log(`${id} ${result} [${t.ac || '-'}] ${t.steps} -> ${actual}`)
}
if (hostPage) await close(hostPage)
await browser.close(); if (server) server.close()
fs.writeFileSync(path.resolve(here, `../test-results-${mode}.json`), JSON.stringify(results, null, 2))
const failed = results.filter((r) => r.result === 'FAIL').length
console.log(`\n${results.length - failed}/${results.length} passed (${mode}, ${BASE})`)
process.exit(failed ? 1 : 0)
