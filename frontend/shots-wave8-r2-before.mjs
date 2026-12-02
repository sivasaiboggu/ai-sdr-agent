// Wave 8 rework (round 2) before screenshots. Serves dist with the e2e
// fixture API on 4181 (start `node e2e/serve-proof.mjs dist 4181` first)
// and captures the current design at 1440, 768 and 390, light, into
// docs/redesign/wave8/screenshots/r2-before-*.png.
// Run: `TMPDIR=../.scratch/tmp node shots-wave8-r2-before.mjs`.
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const out = resolve('../docs/redesign/wave8/screenshots')
mkdirSync(out, { recursive: true })

const routes = [
  ['overview', '/'],
  ['chat', '/chat'],
  ['drafts', '/drafts'],
  ['about', '/about'],
]

const browser = await chromium.launch()
const context = await browser.newContext({ colorScheme: 'light', reducedMotion: 'reduce' })
await context.addInitScript(() => localStorage.setItem('sdr-theme', 'light'))
const page = await context.newPage()
for (const [name, route] of routes) {
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : width === 768 ? 1024 : 844 })
    await page.goto(`http://127.0.0.1:4181/#${route}`)
    await page.waitForLoadState('networkidle')
    await page.getByRole('heading', { level: 1 }).first().waitFor({ timeout: 30000 })
    await page.waitForTimeout(400)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
    await page.screenshot({ path: `${out}/r2-before-${name}-${width}.png`, fullPage: true })
    console.log(`r2-before-${name}-${width}: overflow=${overflow}`)
  }
}
await context.close()
await browser.close()
