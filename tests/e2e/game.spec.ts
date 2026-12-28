import { expect, test, type Page } from '@playwright/test'

const field = (page: Page) => page.getByRole('textbox')
const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name })

/** What the score server would say. Null means it can't be reached. */
async function answerScores(page: Page, standing: object | null) {
  await page.route('http://scores.test/**', (route) =>
    standing ? route.fulfill({ json: standing, headers: { 'Access-Control-Allow-Origin': '*' } }) : route.abort(),
  )
}

async function open(page: Page, at: string, standing: object | null = null) {
  await answerScores(page, standing)
  await page.clock.install({ time: new Date(at) })
  await page.goto('./')
}

async function say(page: Page, text: string) {
  await field(page).fill(text)
  await field(page).press('Enter')
}

async function finishDay(page: Page) {
  await button(page, /^Play No/).click()
  for (let i = 0; i < 5; i++) {
    await button(page, 'I’m done').click()
    await button(page, i < 4 ? 'Next pair' : 'See your score').click()
  }
  await expect(page.getByText('Next puzzle in')).toBeVisible()
}

test('plays a day by keyboard, shares it, and will not replay it', async ({ page }) => {
  await open(page, '2026-12-25T12:00:00')
  await button(page, 'Play No. 1').click()
  await expect(field(page)).toBeFocused()
  await say(page, 'jaguar')
  await say(page, 'Cobras')
  await say(page, 'wombat')
  await say(page, 'JAGUAR')
  await expect(page.getByText('50 pts')).toBeVisible()
  await expect(page.getByRole('img', { name: '1 cast left' })).toBeVisible()
  await expect(field(page)).toBeFocused()
  await expect(page.getByRole('list', { name: 'Found so far' }).getByRole('listitem')).toHaveCount(2)

  await button(page, 'I’m done').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Open sea')
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  await button(page, 'This should count: wombat').click()
  await expect(button(page, /^Noted/)).toBeVisible()
  for (let i = 0; i < 4; i++) {
    await button(page, 'Next pair').click()
    await button(page, 'I’m done').click()
  }
  await button(page, 'See your score').click()

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('50 out of 500')
  await expect(page.getByText('1 day in a row')).toBeVisible()
  await expect(button(page, /Copy the 1 guess/)).toBeVisible()
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'share', { value: undefined })
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text: string) => void (document.title = text) },
    })
  })
  await button(page, 'Share score').click()
  await expect(page.getByText('Copied, ready to paste.')).toBeVisible()
  expect(await page.title()).toBe('Twona #1 50/500 🐡🥾🥾🥾🥾')

  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('50 out of 500')
  await expect(button(page, /^Play No/)).toHaveCount(0)

  await button(page, /An animal/).click()
  await expect(page.getByText('Barracuda')).toBeVisible()
  await button(page, 'Back to results').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('50 out of 500')
})

test('a refresh mid-prompt keeps the answers and does not add time', async ({ page }) => {
  await open(page, '2026-12-25T12:00:00')
  await button(page, 'Play No. 1').click()
  await say(page, 'mustang')
  await page.clock.runFor(12_000)
  await page.reload()
  await expect(page.getByText('Mustang')).toBeVisible()
  const left = Number(await page.locator('.timer-seconds').innerText())
  expect(left).toBeGreaterThan(10)
  expect(left).toBeLessThanOrEqual(19)
  await page.clock.runFor(20_000)
  await expect(page.getByText('Mustang scored 10 points.')).toBeVisible()
})

test('a right answer still in the box when time runs out is counted', async ({ page }) => {
  await open(page, '2026-12-25T12:00:00')
  await button(page, 'Play No. 1').click()
  await field(page).fill('viper')
  await page.clock.runFor(32_000)
  await expect(page.getByText('Viper scored 25 points.')).toBeVisible()
})

test('unrevealed answers are never in the page', async ({ page }) => {
  await open(page, '2026-12-25T12:00:00')
  await button(page, 'Play No. 1').click()
  await expect(field(page)).toBeVisible()
  const html = (await page.locator('#root').innerHTML()).toLowerCase()
  for (const answer of ['jaguar', 'barracuda', 'roadrunner', 'marlin']) expect(html).not.toContain(answer)
})

test('midnight brings a new puzzle and the streak grows, then a missed day resets it', async ({ page }) => {
  await open(page, '2026-12-25T23:58:00')
  await finishDay(page)
  await page.clock.runFor(180_000)
  await button(page, 'Today’s puzzle is ready').click()
  await expect(page.getByText('1 of 5')).toBeVisible()
  for (let i = 0; i < 5; i++) {
    await button(page, 'I’m done').click()
    await button(page, i < 4 ? 'Next pair' : 'See your score').click()
  }
  await expect(page.getByText('2 days in a row')).toBeVisible()
  await page.clock.setSystemTime(new Date('2026-12-28T09:00:00'))
  await page.reload()
  await expect(page.getByText(/streak/)).toHaveCount(0)
  await finishDay(page)
  await expect(page.getByText('1 day in a row. Your best is 2.')).toBeVisible()
})

test.describe('daylight saving', () => {
  test.use({ timezoneId: 'America/New_York' })
  test('does not break a streak or skip a puzzle', async ({ page }) => {
    await open(page, '2027-03-13T12:00:00-05:00')
    await expect(button(page, 'Play No. 79')).toBeVisible()
    await finishDay(page)
    await page.clock.setSystemTime(new Date('2027-03-14T12:00:00-04:00'))
    await page.reload()
    await expect(button(page, 'Play No. 80')).toBeVisible()
    await finishDay(page)
    await expect(page.getByText('2 days in a row')).toBeVisible()
  })
})

test('practice uses its own prompts and leaves the streak alone', async ({ page }) => {
  await open(page, '2026-12-25T12:00:00')
  await button(page, 'Practice first').click()
  await say(page, 'lime')
  await button(page, 'I’m done').click()
  await expect(page.getByText('A fruit + a color')).toBeVisible()
  await button(page, 'Another pair').click()
  await button(page, 'I’m done').click()
  await expect(page.getByText('A flower + a color')).toBeVisible()
  await button(page, 'Leave practice').click()
  await expect(button(page, 'Play No. 1')).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('twona'))).toBeNull()
})

test('nothing scrolls sideways at common sizes', async ({ page }) => {
  await open(page, '2026-12-25T12:00:00')
  await page.evaluate(() => document.fonts.ready)
  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [768, 1024], [1024, 768], [1920, 1080]] as const) {
    await page.setViewportSize({ width, height })
    const spill = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(spill, `${width}x${height}`).toBeLessThanOrEqual(0)
  }
})

test('a right answer still in the box counts when the player presses done', async ({ page }) => {
  await open(page, '2026-12-25T12:00:00')
  await button(page, 'Play No. 1').click()
  await field(page).fill('viper')
  await button(page, 'I’m done').click()
  await expect(page.getByText('Viper scored 25 points.')).toBeVisible()
})

test('the question is part of the box’s name, so a screen reader says it', async ({ page }) => {
  await open(page, '2026-12-25T12:00:00')
  await button(page, 'Play No. 1').click()
  await expect(field(page)).toHaveAccessibleName(/An animal \+ a car model/)
})

test('a refresh just after midnight carries on with the same game', async ({ page }) => {
  await open(page, '2026-12-25T23:59:50')
  await button(page, 'Play No. 1').click()
  await say(page, 'jaguar')
  await page.clock.runFor(15_000)
  await page.reload()
  await expect(page.getByText('Jaguar')).toBeVisible()
  await expect(page.getByText('1 of 5')).toBeVisible()
})

test('a tab that fell behind cannot undo a finished day', async ({ page }) => {
  await open(page, '2026-12-25T12:00:00')
  await button(page, 'Play No. 1').click()
  const finished = await page.evaluate(() => {
    // Written from this same page, so no storage event fires: just like a frozen tab.
    const save = JSON.parse(localStorage.getItem('twona')!)
    save.daily.run = { ...save.daily.run, index: 4, phase: 'finished', deadline: null }
    save.scores = { '2026-12-25': 0 }
    save.streak = { current: 1, best: 1, lastDay: '2026-12-25' }
    localStorage.setItem('twona', JSON.stringify(save))
    return localStorage.getItem('twona')
  })
  await say(page, 'jaguar')
  await expect(page.getByText('Next puzzle in')).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('twona'))).toBe(finished)
})

test('the box and the newest word stay visible above a phone keyboard', async ({ page }) => {
  await open(page, '2026-12-25T12:00:00')
  for (const [width, height] of [[390, 340], [375, 290], [844, 190], [667, 150]] as const) {
    await page.evaluate(() => localStorage.clear())
    await page.setViewportSize({ width, height })
    await page.reload()
    await button(page, 'Play No. 1').click()
    for (const word of ['jaguar', 'barracuda']) await say(page, word)
    await expect(field(page)).toBeInViewport({ ratio: 1 })
    await expect(page.locator('.word').last()).toBeInViewport({ ratio: 0.95 })
    const size = await page.locator('.zone-a .category').evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
    expect(size, `${width}x${height}`).toBeGreaterThanOrEqual(16)
  }
})

test('the third catch ends the round, and only the deepest scores', async ({ page }) => {
  await open(page, '2026-12-25T12:00:00')
  await button(page, 'Play No. 1').click()
  for (const word of ['jaguar', 'panda', 'cobra']) await say(page, word)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('A Twona!')
  await expect(page.getByText('Panda scored 100 points. You also had Jaguar and Cobra.')).toBeVisible()
})

test('a misspelled answer counts, and says what it was taken for', async ({ page }) => {
  await open(page, '2026-12-25T12:00:00')
  await button(page, 'Play No. 1').click()
  await say(page, 'barakuda')
  await expect(page.getByText('75 pts')).toBeVisible()
  await expect(page.getByText('“barakuda” is Barracuda')).toBeVisible()
  await say(page, 'jaguars')
  await expect(page.getByText(/is Jaguar/)).toHaveCount(0)
})

test('shows how the day compares with everyone else', async ({ page }) => {
  const sent: { day: string; player: string; found: string[][] }[] = []
  page.on('request', (request) => {
    if (request.url() === 'http://scores.test/api/results' && request.method() === 'POST') sent.push(request.postDataJSON())
  })
  const scores = [{ score: 0, players: 3 }, { score: 120, players: 2 }]
  await open(page, '2026-12-25T12:00:00', { score: 120, players: 5, scores, sameCatch: [2, 0, 0, 0, 0] })
  await button(page, 'Play No. 1').click()
  await say(page, 'jaguar')
  for (let i = 0; i < 5; i++) {
    await button(page, 'I’m done').click()
    await button(page, i < 4 ? 'Next pair' : 'See your score').click()
  }
  await expect(page.getByText('You beat 75% of the 4 other players so far.')).toBeVisible()
  await expect(page.getByText('25% of others caught this')).toBeVisible()
  await expect(page.getByText('The average score is 48.')).toBeVisible()
  expect(sent[0]).toMatchObject({ day: '2026-12-25', found: [['Jaguar'], [], [], [], []] })
  await page.reload()
  await expect(page.getByText(/You beat 75%/)).toBeVisible()
  expect(new Set(sent.map((s) => s.player)).size).toBe(1)
})

test('still works when the scoreboard is down, and can try again', async ({ page }) => {
  await open(page, '2026-12-25T12:00:00')
  await finishDay(page)
  await expect(page.getByText('We couldn’t reach the scoreboard.')).toBeVisible()
  await page.unroute('http://scores.test/**')
  await answerScores(page, { score: 0, players: 1, scores: [{ score: 0, players: 1 }], sameCatch: [0, 0, 0, 0, 0] })
  await button(page, 'Try again').click()
  await expect(page.getByText('You’re the first one in.')).toBeVisible()
})
