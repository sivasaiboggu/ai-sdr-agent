// Wave 8 rework (round 2) scroll verification for the seal story with
// its route track. Captures viewport shots as the page scrolls through
// the pinned seal section at 1440 and 390, logs the active chapter and
// the route fill at each stop, and checks the four fixes. Serves dist
// with the e2e fixture API on 4181 first.
// Run: `TMPDIR=../.scratch/tmp node shots-wave8-r2-scroll.mjs`.
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const out = resolve('../docs/redesign/wave8/screenshots')
mkdirSync(out, { recursive: true })

const browser = await chromium.launch()

async function sealState(page) {
  return page.evaluate(() => {
    const active = document.querySelector('.seal-chapter[data-active="true"] h3')
    const chapter = active?.textContent ?? document.querySelector('.seal-chapter h3')?.textContent ?? 'none'
    const progress = document.querySelector('.seal-progress')?.textContent ?? 'none'
    const route = document.querySelector('.seal-route span')?.style.width ?? 'none'
    const canvases = [...document.querySelectorAll('canvas')].map((c) => c.className)
    const calmHasCanvas = !!document.querySelector('.about-checks canvas, .about-close canvas')
    return { chapter, progress, route, canvases, calmHasCanvas }
  })
}

// Desktop 1440: scroll through the pinned range in four stops.
{
  const context = await browser.newContext({ colorScheme: 'light', reducedMotion: 'no-preference' })
  await context.addInitScript(() => localStorage.setItem('sdr-theme', 'light'))
  const page = await context.newPage()
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('http://127.0.0.1:4181/#/about')
  await page.waitForLoadState('networkidle')
  await page.getByRole('heading', { level: 1 }).first().waitFor({ timeout: 30000 })
  await page.waitForTimeout(1200)
  const top = await page.evaluate(() => document.querySelector('.seal-story').getBoundingClientRect().top + window.scrollY)
  for (let i = 0; i < 4; i += 1) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top + i * 600)
    await page.waitForTimeout(900)
    const state = await sealState(page)
    await page.screenshot({ path: `${out}/r2-scroll-desktop-${i}.png` })
    console.log(`r2-scroll-desktop-${i}: chapter=${state.chapter} progress=${state.progress} route=${state.route} calmHasCanvas=${state.calmHasCanvas}`)
  }
  await context.close()
}

// Mobile 390: stacked chapters, one shot per chapter.
{
  const context = await browser.newContext({ colorScheme: 'light', reducedMotion: 'no-preference' })
  await context.addInitScript(() => localStorage.setItem('sdr-theme', 'light'))
  const page = await context.newPage()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('http://127.0.0.1:4181/#/about')
  await page.waitForLoadState('networkidle')
  await page.getByRole('heading', { level: 1 }).first().waitFor({ timeout: 30000 })
  await page.waitForTimeout(1200)
  for (let i = 0; i < 4; i += 1) {
    await page.evaluate((n) => document.querySelectorAll('.seal-chapter')[n].scrollIntoView({ block: 'center' }), i)
    await page.waitForTimeout(900)
    const state = await sealState(page)
    await page.screenshot({ path: `${out}/r2-scroll-mobile-${i}.png` })
    console.log(`r2-scroll-mobile-${i}: chapter=${state.chapter} progress=${state.progress} route=${state.route} calmHasCanvas=${state.calmHasCanvas}`)
  }
  await context.close()
}

// Reduced motion 1440: one still frame, hero proof drawn once.
{
  const context = await browser.newContext({ colorScheme: 'light', reducedMotion: 'reduce' })
  await context.addInitScript(() => localStorage.setItem('sdr-theme', 'light'))
  const page = await context.newPage()
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('http://127.0.0.1:4181/#/about')
  await page.waitForLoadState('networkidle')
  await page.getByRole('heading', { level: 1 }).first().waitFor({ timeout: 30000 })
  await page.waitForTimeout(1200)
  const state = await sealState(page)
  await page.screenshot({ path: `${out}/r2-scroll-reduced-0.png` })
  console.log(`r2-scroll-reduced-0: chapter=${state.chapter} progress=${state.progress} route=${state.route}`)
  await context.close()
}

await browser.close()
