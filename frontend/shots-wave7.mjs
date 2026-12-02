// Wave 7 screenshot helper. Serves dist with the e2e fixture API on 4176
// (start `node e2e/serve-proof.mjs dist 4176` first) and captures every
// route at 1440, 768 and 390, light and dark, into
// docs/redesign/wave7/screenshots/. Run: `node shots-wave7.mjs`.
// The Chat run fills the message box and sends, so the "Drafts ready"
// stamp is visible in the Chat shots. Also logs the stamp's computed
// animation so the press is verified, not assumed.
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const out = resolve('../docs/redesign/wave7/screenshots')
mkdirSync(out, { recursive: true })

const routes = [
  ['overview', '/'], ['discover', '/discover'], ['campaigns', '/campaigns'],
  ['leads', '/leads'], ['drafts', '/drafts'], ['replies', '/replies'],
  ['chat', '/chat'], ['notfound', '/missing'],
]

const browser = await chromium.launch()
for (const scheme of ['light', 'dark']) {
  const context = await browser.newContext({ colorScheme: scheme, reducedMotion: 'reduce' })
  await context.addInitScript((theme) => localStorage.setItem('sdr-theme', theme), scheme)
  const page = await context.newPage()
  for (const [name, route] of routes) {
    for (const width of [1440, 768, 390]) {
      await page.setViewportSize({ width, height: width === 1440 ? 900 : width === 768 ? 1024 : 844 })
      await page.goto(`http://127.0.0.1:4176/#${route}`)
      await page.waitForLoadState('networkidle')
      await page.getByRole('heading', { level: 1 }).first().waitFor({ timeout: 10000 })
      if (name === 'chat') {
        // Hash navigation keeps the old transcript, so reload for a clean run.
        await page.reload()
        await page.waitForLoadState('networkidle')
        await page.getByRole('heading', { level: 1 }).first().waitFor({ timeout: 10000 })
        await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Research Northstar Robotics and draft mails')
        await page.getByRole('button', { name: 'Send', exact: true }).click()
        await page.getByText('I found two verified contacts', { exact: false }).waitFor({ timeout: 15000 })
        await page.waitForFunction(() => !document.querySelector('.toast'), null, { timeout: 8000 }).catch(() => {})
        const stamp = await page.evaluate(() => {
          const el = [...document.querySelectorAll('.stamp')].find((s) => s.textContent === 'Drafts ready')
          if (!el) return 'missing'
          const style = getComputedStyle(el)
          return `present animation=${style.animationName} duration=${style.animationDuration}`
        })
        console.log(`chat stamp (${scheme}, ${width}): ${stamp}`)
      }
      await page.waitForTimeout(300)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
      await page.screenshot({ path: `${out}/after-${name}-${scheme}-${width}.png`, fullPage: true })
      console.log(`after-${name}-${scheme}-${width}: overflow=${overflow}`)
    }
  }
  await context.close()
}
// Verify the press itself with motion on: one Chat run at 1440 light with
// reduced motion off, then read the stamp's computed animation.
{
  const context = await browser.newContext({ colorScheme: 'light', reducedMotion: 'no-preference' })
  await context.addInitScript(() => localStorage.setItem('sdr-theme', 'light'))
  const page = await context.newPage()
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('http://127.0.0.1:4176/#/chat')
  await page.waitForLoadState('networkidle')
  await page.getByRole('textbox', { name: 'Message', exact: true }).fill('Research Northstar Robotics and draft mails')
  await page.getByRole('button', { name: 'Send', exact: true }).click()
  await page.getByText('I found two verified contacts', { exact: false }).waitFor({ timeout: 15000 })
  const stamp = await page.evaluate(() => {
    const el = [...document.querySelectorAll('.stamp')].find((s) => s.textContent === 'Drafts ready')
    if (!el) return 'missing'
    const style = getComputedStyle(el)
    return `present animation=${style.animationName} duration=${style.animationDuration} timing=${style.animationTimingFunction}`
  })
  console.log(`chat stamp press (motion on): ${stamp}`)
  await context.close()
}
await browser.close()
console.log('done')
