// Verifies agentic-review findings F-02, F-03, F-05 against the running site (evidence for docs/05_ai_review.md).
import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' })
const base = 'http://127.0.0.1:5701/'
let p = await b.newPage({ viewport: { width: 1024, height: 800 }, locale: 'en-US' }); await p.goto(base + '?lang=en')
console.log('F-02 header height (desktop 1024):', await p.evaluate(() => Math.round(document.querySelector('.site-header').getBoundingClientRect().height)), 'px; scroll-padding-top:', await p.evaluate(() => getComputedStyle(document.documentElement).scrollPaddingTop))
await p.click('#site-nav a[href="#contact"]'); await p.waitForTimeout(1000)
console.log('F-02 after click Contact: h2 top =', await p.evaluate(() => Math.round(document.querySelector('#contact h2').getBoundingClientRect().top)), 'header bottom =', await p.evaluate(() => Math.round(document.querySelector('.site-header').getBoundingClientRect().bottom)))
await p.close()
p = await b.newPage({ viewport: { width: 375, height: 800 }, locale: 'en-US' }); await p.goto(base + '?lang=en')
await p.click('[data-testid="menu"]'); await p.click('#site-nav a[href="#education"]'); await p.waitForTimeout(500)
console.log('F-03 activeElement after choosing a link in the mobile menu:', await p.evaluate(() => document.activeElement.tagName + '#' + document.activeElement.id))
await p.close()
const d = await (await fetch(base + 'js/data.js')).text(); const w = {}; new Function('window', d)(w)
console.log('F-05 subjects both completed and current:', w.SITE_DATA.completedSubjects.filter((x) => w.SITE_DATA.currentSubjects.includes(x)).join(','))
await b.close()
