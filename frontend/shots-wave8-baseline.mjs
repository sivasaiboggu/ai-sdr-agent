// Wave 8 baseline screenshots. Serves dist with the e2e fixture API on 4178
// (start `node e2e/serve-proof.mjs dist 4178` first) and captures the
// current design at 1440 and 390, light, into
// docs/redesign/wave8/screenshots/before-*.png. Run: `node shots-wave8-baseline.mjs`.
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const out = resolve('../docs/redesign/wave8/screenshots')
mkdirSync(out, { recursive: true })

const routes = [
  ['overview', '/'],
  ['chat', '/chat'],
  ['drafts', '/drafts'],
]

const browser = await chromium.launch()
const context = await browser.newContext({ colorScheme: 'light', reducedMotion: 'reduce' })
await context.addInitScript(() => localStorage.setItem('sdr-theme', 'light'))
const page = await context.newPage()
for (const [name, route] of routes) {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 })
    await page.goto(`http://127.0.0.1:4178/#${route}`)
    await page.waitForLoadState('networkidle')
    await page.getByRole('heading', { level: 1 }).first().waitFor({ timeout: 10000 })
    await page.waitForTimeout(300)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
    await page.screenshot({ path: `${out}/before-${name}-${width}.png`, fullPage: true })
    console.log(`before-${name}-${width}: overflow=${overflow}`)
  }
}
await context.close()
await browser.close()
