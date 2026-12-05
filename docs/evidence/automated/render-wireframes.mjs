import { chromium } from 'playwright-core'
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'
const here = path.dirname(fileURLToPath(import.meta.url))
const b = await chromium.launch({ executablePath: process.env.BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' })
for (const [n, w, h] of [['desktop', 720, 900], ['mobile', 375, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  await p.goto(pathToFileURL(path.resolve(here, `../../diagrams/wireframe-${n}.svg`)).href); await p.screenshot({ path: path.resolve(here, `../wireframe-${n}.png`) }); await p.close()
}
await b.close()
