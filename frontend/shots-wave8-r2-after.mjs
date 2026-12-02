// Wave 8 rework (round 2) after screenshots. Serves dist with the e2e
// fixture API on 4181 (start `node e2e/serve-proof.mjs dist 4181` first)
// and captures the reworked design at 1440, 768 and 390, light, plus
// About in dark, into docs/redesign/wave8/screenshots/r2-after-*.png.
// Run: `TMPDIR=../.scratch/tmp node shots-wave8-r2-after.mjs`.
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

async function shoot(theme, widths, names) {
  const context = await browser.newContext({ colorScheme: theme, reducedMotion: 'reduce' })
  await context.addInitScript((t) => localStorage.setItem('sdr-theme', t), theme)
  const page = await context.newPage()
  for (const [name, route] of routes) {
    if (names && !names.includes(name)) continue
    for (const width of widths) {
      await page.setViewportSize({ width, height: width === 1440 ? 900 : width === 768 ? 1024 : 844 })
      await page.goto(`http://127.0.0.1:4181/#${route}`)
      await page.waitForLoadState('networkidle')
      await page.getByRole('heading', { level: 1 }).first().waitFor({ timeout: 30000 })
      await page.waitForTimeout(400)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
      const h1s = await page.evaluate(() => document.querySelectorAll('h1').length)
      await page.screenshot({ path: `${out}/r2-after-${name}-${theme}-${width}.png`, fullPage: true })
      console.log(`r2-after-${name}-${theme}-${width}: overflow=${overflow} h1=${h1s}`)
    }
  }
  await context.close()
}

await shoot('light', [1440, 768, 390])
await shoot('dark', [1440, 390], ['about'])
await browser.close()
