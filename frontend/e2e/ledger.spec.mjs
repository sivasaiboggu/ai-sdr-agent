import { expect, test } from '@playwright/test'

const screens = [
  ['/', 'Overview'], ['/discover', 'Discover'], ['/campaigns', 'Letter sets'],
  ['/leads', 'Who to write to'], ['/drafts', 'Drafts'], ['/replies', 'Replies'],
  ['/chat', 'Chat'], ['/missing', 'Page not found'],
]

// 90s: the loop visits 8 screens at 2 widths in 2 themes (32 page loads),
// which takes about 50s on this machine, over the 30s default.
test('all screens fit at phone and desktop widths in both themes', async ({ page }) => {
  test.setTimeout(90000)
  await page.route('**/api/**', (route) => route.fulfill({ status: 503 }))
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await page.goto('/')
    await page.evaluate((theme) => localStorage.setItem('sdr-theme', theme), colorScheme)
    await page.reload()
    await expect(page.locator('html')).toHaveCSS('color-scheme', colorScheme)
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      for (const [route, title] of screens) {
        await page.goto(`/#${route}`)
        await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
        await expect(page.locator('.skeleton')).toHaveCount(0)
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
      }
    }
  }
})

test('keyboard opens the palette and lead record, then restores focus', async ({ page }) => {
  await page.route('**/api/**', (route) => route.fulfill({ status: 503 }))
  await page.goto('/')
  await page.getByRole('button', { name: 'Commands' }).focus()
  await page.keyboard.press('Control+k')
  await expect(page.getByRole('combobox', { name: 'Search commands' })).toBeFocused()
  await page.keyboard.type('people')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 1, name: 'Who to write to' })).toBeVisible()
  await page.keyboard.press('/')
  await expect(page.getByRole('searchbox', { name: 'Search people' })).toBeFocused()
  await page.keyboard.type('Sanjaya')
  const lead = page.getByRole('button', { name: 'Sanjaya Molligoda' })
  await lead.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog', { name: 'Sanjaya Molligoda' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(lead).toBeFocused()
})

test('mobile menu, board selection, validation and coverage handoff', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const messages = []
  await page.route('**/api/**', async (route) => {
    if (!route.request().url().endsWith('/chat/stream')) return route.fulfill({ status: 503 })
    messages.push(route.request().postDataJSON().message)
    return route.fulfill({
      contentType: 'text/event-stream',
      body: 'event: done\ndata: {"reply":"Research finished.","drafts":[]}\n\n',
    })
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.getByRole('dialog', { name: 'Workspace menu' }).getByRole('link', { name: 'Discover', exact: true }).click()
  await page.getByRole('button', { name: 'Check coverage' }).click()
  await expect(page.getByText('Enter a company name.')).toBeVisible()
  await page.getByRole('button', { name: /HiringCafe/ }).click()
  await expect(page.getByRole('link', { name: 'Open HiringCafe' })).toBeVisible()
  await page.getByRole('textbox', { name: 'Company name' }).fill('Example Industry')
  await page.getByRole('button', { name: 'Check coverage' }).click()
  await page.getByRole('button', { name: 'Look up in chat' }).click()
  await expect(page.getByRole('log').getByText('Research finished.')).toBeVisible()
  expect(messages).toEqual(['Look up Example Industry and draft letters'])
})

test('company approval refreshes live records and the tracker shows live replies', async ({ page }) => {
  let approved = false
  let attempts = 0
  const date = Math.floor(Date.now() / 1000)
  const draft = {
    company: 'Example Industry', recipient: 'Casey Doe', email: 'casey@example.com',
    subject: 'An introduction', body: 'Hello Casey, here is the draft.', status: 'draft',
    reply_class: null, sent_at: null, replied_at: null,
  }
  await page.route('**/api/**', async (route) => {
    const path = new URL(route.request().url()).pathname
    if (path === '/api/health') return route.fulfill({ json: { status: 'ok', gmail_configured: true, gmail_send_enabled: false } })
    if (path === '/api/people') return route.fulfill({ json: { people: [] } })
    if (path === '/api/coverage') return route.fulfill({ json: { companies: [], do_not_mail: [] } })
    if (path === '/api/approve') {
      expect(route.request().postDataJSON()).toEqual({ company: 'Example Industry', approve: true })
      attempts += 1
      if (attempts === 1) return route.fulfill({ status: 409, json: { detail: 'Approval is blocked for this company.' } })
      approved = true
      return route.fulfill({ json: { company: draft.company, sent: [{ to: draft.email, status: 'sent' }] } })
    }
    if (path === '/api/campaigns') {
      const mail = approved ? { ...draft, status: 'sent', reply_class: 'out of office', sent_at: date, replied_at: date } : draft
      return route.fulfill({ json: { companies: [], mails: [mail] } })
    }
    return route.fulfill({ status: 404 })
  })
  await page.goto('/#/drafts')
  await expect(page.getByRole('heading', { name: 'An introduction' })).toBeVisible()
  const approve = page.getByRole('button', { name: 'Approve these drafts' })
  await approve.click()
  await expect(page.getByRole('alert')).toHaveText('Approval is blocked for this company.')
  await expect(approve).toBeEnabled()
  await approve.click()
  await expect(page.getByRole('heading', { name: 'No drafts waiting' })).toBeVisible()
  await page.getByRole('navigation', { name: 'Workspace' }).getByRole('link', { name: 'Replies' }).click()
  await expect(page.getByRole('heading', { name: 'An introduction' })).toBeVisible()
  await expect(page.getByText('Follow up after the recipient returns.')).toBeVisible()
})

test('edits a saved draft and approves the current recipient versions', async ({ page }) => {
  const company = 'Northstar Robotics'
  let currentId = 10
  let subject = 'Saved draft'
  let delivered = false
  const first = { company, recipient: 'Avery Chen', email: 'avery@example.com', body: 'The original copy.', status: 'draft' }
  const second = { ...first, id: 11, recipient: 'Nora Patel', email: 'nora@example.com', subject: 'Second draft' }
  await page.route('**/api/**', async (route) => {
    const { pathname } = new URL(route.request().url())
    if (pathname === '/api/health') return route.fulfill({ json: { status: 'ok', gmail_configured: true, gmail_send_enabled: false } })
    if (pathname === '/api/campaigns') return route.fulfill({ json: { companies: [], mails: delivered ? [] : [{ ...first, id: currentId, subject }, second] } })
    if (pathname === '/api/drafts/10') {
      const changes = route.request().postDataJSON()
      expect(changes).toEqual({ subject: 'Reviewed copy', body: 'The original copy.' })
      currentId = 12
      subject = changes.subject
      return route.fulfill({ json: { id: currentId } })
    }
    if (pathname === '/api/approve') {
      expect(route.request().postDataJSON()).toEqual({ company, approve: true, draft_ids: [12, 11] })
      delivered = true
      return route.fulfill({ json: { company, sent: [first, second].map(({ email }) => ({ to: email, status: 'draft (dry-run)' })) } })
    }
    return route.fulfill({ status: 503 })
  })
  await page.goto('/#/drafts')
  await page.getByRole('button', { name: 'Edit draft' }).click()
  await page.getByRole('textbox', { name: 'Subject' }).fill('Reviewed copy')
  await page.getByRole('button', { name: 'Save draft' }).click()
  await expect(page.getByRole('heading', { name: 'Reviewed copy' })).toBeVisible()
  await page.getByText('2 recipients at Northstar Robotics').click()
  await expect(page.getByRole('listitem').filter({ hasText: 'Nora Patel' }).getByText('nora@example.com', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Approve these drafts' }).click()
  await expect(page.getByRole('heading', { name: 'No drafts waiting' })).toBeVisible()
  await expect(page.getByRole('status').getByText(/2 recorded as dry runs/)).toBeVisible()
})

test('an interrupted chat stream keeps the request and does not start another run', async ({ page }) => {
  let fallbacks = 0
  await page.route('**/api/**', (route) => {
    const path = new URL(route.request().url()).pathname
    if (path === '/api/chat/stream') return route.fulfill({
      contentType: 'text/event-stream',
      body: 'event: step\ndata: {"key":"research","state":"start"}\n\n',
    })
    if (path === '/api/chat') fallbacks += 1
    return route.fulfill({ status: 503 })
  })
  const message = 'Look up Northstar Robotics and draft letters'
  await page.goto('/#/chat')
  const input = page.getByRole('textbox', { name: 'Message' })
  await input.fill(message)
  await page.getByRole('button', { name: 'Send', exact: true }).click()
  await expect(page.getByRole('log').getByText(/connection closed before I confirmed/)).toBeVisible()
  await expect(input).toHaveValue(message)
  expect(fallbacks).toBe(0)
  const nav = page.getByRole('navigation', { name: 'Workspace' })
  await nav.getByRole('link', { name: 'Overview', exact: true }).click()
  await nav.getByRole('link', { name: 'Chat', exact: true }).click()
  await expect(page.getByRole('log').getByText(message, { exact: true })).toBeVisible()
  await expect(input).toHaveValue(message)
})

test('lead verification and sorting respect company scope and survive reload', async ({ page }) => {
  await page.route('**/api/**', (route) => route.fulfill({ status: 503 }))
  await page.goto('/#/leads?company=iion')
  await page.getByRole('button', { name: 'Email checked 4', exact: true }).click()
  await page.getByRole('combobox', { name: 'Sort people' }).selectOption('name')
  await expect(page.getByRole('table').getByRole('row').nth(1)).toContainText('Giuseppe Martoriello')
  await page.reload()
  await expect(page.getByRole('button', { name: 'Email checked 4', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('combobox', { name: 'Sort people' })).toHaveValue('name')
  await expect(page.getByRole('table').getByRole('row')).toHaveCount(5)
  await page.getByRole('searchbox', { name: 'Search people' }).fill('Sanjaya')
  await expect(page).toHaveURL(/[?&]q=Sanjaya/)
  await page.reload()
  await expect(page.getByRole('searchbox', { name: 'Search people' })).toHaveValue('Sanjaya')
  await expect(page.getByRole('table').getByRole('row')).toHaveCount(2)
})

test('a research command opens Chat and runs the selected company once', async ({ page }) => {
  const requests = []
  await page.route('**/api/**', (route) => {
    if (!route.request().url().endsWith('/chat/stream')) return route.fulfill({ status: 503 })
    requests.push(route.request().postDataJSON().message)
    return route.fulfill({
      contentType: 'text/event-stream',
      body: 'event: done\ndata: {"reply":"Research saved.","drafts":[]}\n\n',
    })
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Commands' }).click()
  await page.getByRole('combobox', { name: 'Search commands' }).fill('Look up iion')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('log').getByText('Research saved.')).toBeVisible()
  expect(requests).toEqual(['Look up iion and draft letters'])
})

test('reports partial outages and refreshes the affected records', async ({ page }) => {
  let peopleAvailable = false
  await page.route('**/api/**', (route) => {
    const path = new URL(route.request().url()).pathname
    if (path === '/api/campaigns') return route.fulfill({ json: { companies: [], mails: [] } })
    if (path === '/api/people' && peopleAvailable) return route.fulfill({ json: { people: [] } })
    return route.fulfill({ status: 503 })
  })
  await page.goto('/#/leads')
  await expect(page.getByRole('alert')).toContainText('People records are unavailable.')
  await expect(page.getByText('No people yet')).toHaveCount(0)
  peopleAvailable = true
  await page.getByRole('button', { name: 'Reload records' }).click()
  await expect(page.getByRole('heading', { name: 'No people yet' })).toBeVisible()
  await expect(page.getByRole('alert')).toHaveCount(0)
})

test('labels loading before showing demo records and supports retry', async ({ page }) => {
  let release
  const untilReleased = new Promise((resolve) => { release = resolve })
  let online = false
  await page.route('**/api/**', async (route) => {
    if (!online) {
      await untilReleased
      return route.fulfill({ status: 503 })
    }
    const path = new URL(route.request().url()).pathname
    if (path === '/api/campaigns') return route.fulfill({ json: { companies: [], mails: [] } })
    if (path === '/api/people') return route.fulfill({ json: { people: [] } })
    return route.fulfill({ status: 503 })
  })
  try {
    await page.goto('/#/')
    await expect(page.getByRole('status').getByText('Loading your outreach records…')).toBeVisible()
  } finally {
    release()
  }
  await expect(page.getByRole('note')).toContainText('Demo data.')
  online = true
  await page.getByRole('button', { name: 'Retry connection' }).click()
  await expect(page.getByRole('heading', { name: 'Look up your first company' })).toBeVisible()
  await expect(page.getByRole('note')).toHaveCount(0)
})
