// Wave 8 About page screenshots. Serves dist with the e2e fixture API on
// 4178 (start `node e2e/serve-proof.mjs dist 4178` first). Captures the
// About page at 1440, 768 and 390, light and dark, into
// docs/redesign/wave8/screenshots/after-about-*.png, plus one viewport
// shot per proof seed for the seed choice. Run: `node shots-wave8-about.mjs`.
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const out = resolve('../docs/redesign/wave8/screenshots')
mkdirSync(out, { recursive: true })

const browser = await chromium.launch()

// About page, light and dark, three widths.
for (const scheme of ['light', 'dark']) {
  const context = await browser.newContext({ colorScheme: scheme, reducedMotion: 'no-preference' })
  await context.addInitScript((theme) => localStorage.setItem('sdr-theme', theme), scheme)
  const page = await context.newPage()
  for (const width of [1440, 768, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : width === 768 ? 1024 : 844 })
    await page.goto('http://127.0.0.1:4178/#/about')
    await page.waitForLoadState('networkidle')
    await page.getByRole('heading', { level: 1 }).first().waitFor({ timeout: 30000 })
    await page.waitForTimeout(1500)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
    const hero = await page.evaluate(() => {
      const canvas = document.querySelector('.proof-canvas')
      return canvas ? `${canvas.width}x${canvas.height}` : 'missing'
    })
    const seal = await page.evaluate(() => {
      const canvas = document.querySelector('.seal-canvas')
      return canvas ? `${canvas.width}x${canvas.height}` : 'missing'
    })
    await page.screenshot({ path: `${out}/after-about-${scheme}-${width}.png`, fullPage: true })
    console.log(`after-about-${scheme}-${width}: overflow=${overflow} proof=${hero} seal=${seal}`)
  }
  await context.close()
}

// Seed comparison: hero viewport shots at 1440, light, one per seed.
{
  const context = await browser.newContext({ colorScheme: 'light', reducedMotion: 'reduce' })
  await context.addInitScript(() => localStorage.setItem('sdr-theme', 'light'))
  const page = await context.newPage()
  await page.setViewportSize({ width: 1440, height: 900 })
  for (const seed of [7, 42, 101, 20261202, 777]) {
    await page.goto(`http://127.0.0.1:4178/?seed=${seed}#/about`)
    await page.waitForLoadState('networkidle')
    await page.getByRole('heading', { level: 1 }).first().waitFor({ timeout: 30000 })
    await page.waitForTimeout(800)
    await page.locator('.about-hero').screenshot({ path: `${out}/seed-${seed}.png` })
    console.log(`seed-${seed}: shot`)
  }
  await context.close()
}

await browser.close()
