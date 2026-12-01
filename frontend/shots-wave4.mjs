// Wave 4 screenshot helper. Serves dist with the e2e fixture API on 4176
// (start `node e2e/serve-proof.mjs dist 4176` first) and captures every
// route at 1440, 768 and 390, light theme, into
// docs/redesign/wave4/screenshots/. Run with a tag: `node shots-wave4.mjs before`.
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const tag = process.argv[2] ?? 'before'
const out = resolve('../docs/redesign/wave4/screenshots')
mkdirSync(out, { recursive: true })

const routes = [
  ['overview', '/'], ['discover', '/discover'], ['campaigns', '/campaigns'],
  ['leads', '/leads'], ['drafts', '/drafts'], ['replies', '/replies'],
  ['chat', '/chat'], ['notfound', '/missing'],
]

const browser = await chromium.launch()
const page = await browser.newPage()
await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
await page.goto('http://127.0.0.1:4176/')
await page.evaluate(() => localStorage.setItem('sdr-theme', 'light'))

for (const [name, route] of routes) {
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : width === 768 ? 1024 : 844 })
    await page.goto(`http://127.0.0.1:4176/#${route}`)
    await page.waitForLoadState('networkidle')
    await page.getByRole('heading', { level: 1 }).first().waitFor({ timeout: 10000 })
    await page.waitForTimeout(300)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth)
    await page.screenshot({ path: `${out}/${tag}-${name}-${width}.png`, fullPage: true })
    console.log(`${tag}-${name}-${width}: scrollWidth=${overflow} (viewport ${width})`)
  }
}
await browser.close()
console.log('done')
