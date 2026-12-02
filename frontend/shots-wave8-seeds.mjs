// Seed comparison only: hero viewport shots at 1440, light, one per seed.
// Run: `node w8-seeds.mjs` (served dist on 4178 must be running).
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const out = resolve('../docs/redesign/wave8/screenshots')
mkdirSync(out, { recursive: true })

const browser = await chromium.launch()
const context = await browser.newContext({ colorScheme: 'light', reducedMotion: 'reduce' })
await context.addInitScript(() => localStorage.setItem('sdr-theme', 'light'))
const page = await context.newPage()
await page.setViewportSize({ width: 1440, height: 900 })
for (const seed of [7, 42, 101, 20261202, 777]) {
  await page.goto(`http://127.0.0.1:4178/?seed=${seed}#/about`)
  await page.waitForLoadState('networkidle')
  await page.getByRole('heading', { level: 1 }).first().waitFor({ timeout: 10000 })
  await page.waitForTimeout(800)
  await page.locator('.about-hero').screenshot({ path: `${out}/seed-${seed}.png` })
  console.log(`seed-${seed}: shot`)
}
await context.close()
await browser.close()
