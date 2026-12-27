import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, expect, it } from 'vitest'
import { getPlatformProxy } from 'wrangler'
import { getPrompt } from '../src/game/content'
import { localDay } from '../src/game/days'
import { puzzleFor } from '../src/game/puzzles'
import { averageScore, isResult, percentBeaten, sameCatch, type Standing } from '../src/game/standing'
import worker, { type Env } from '../worker/index'

/** Runs the real server code against a real, throwaway local database. */
let env: Env
let stop: () => Promise<void>
beforeAll(async () => {
  const proxy = await getPlatformProxy<Env & Record<string, unknown>>({ persist: false })
  const sql = readFileSync('worker/migrations/0001_scores.sql', 'utf8').replace(/--.*$/gm, '')
  for (const statement of sql.split(/;\s*\n(?=\s*CREATE)/)) await proxy.env.DB.prepare(statement).run()
  env = { ...proxy.env, LIMITER: { limit: async () => ({ success: true }) } }
  stop = proxy.dispose
}, 30_000)
afterAll(() => stop())

const day = localDay(new Date())
const prompts = puzzleFor(day)!.promptIds.map(getPrompt)
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`
const none = (): string[][] => prompts.map(() => [])
/** One answer of a given depth in the first round, and nothing after. */
const first = (depth: number) => [[prompts[0]!.answers.find((a) => a.depth === depth)!.text], ...none().slice(1)]

const send = (body: unknown, init: RequestInit = {}) =>
  worker.fetch(
    new Request('https://scores.test/api/results', {
      method: 'POST',
      headers: { Origin: 'https://playtwona.github.io' },
      body: typeof body === 'string' ? body : JSON.stringify(body),
      ...init,
    }),
    env,
  )
const standing = async (player: number, found: string[][]) => {
  const response = await send({ day, player: id(player), found })
  expect(response.status).toBe(200)
  return (await response.json()) as Standing
}

it('ranks players against each other and counts shared answers', async () => {
  const alone = await standing(1, first(1))
  expect(alone).toEqual({ score: 10, players: 1, scores: [{ score: 10, players: 1 }], sameCatch: [1, 0, 0, 0, 0] })
  expect(percentBeaten(alone)).toBeNull()

  await standing(2, first(1))
  await standing(3, none())
  const top = await standing(4, first(5))
  expect(top).toMatchObject({ score: 100, players: 4, sameCatch: [1, 0, 0, 0, 0] })
  expect(percentBeaten(top)).toBe(100)
  expect(averageScore(top)).toBe(30)
  expect(sameCatch(top, 0)).toBe('Only you, so far')

  const again = await standing(1, first(1))
  expect(percentBeaten(again)).toBe(33)
  expect(sameCatch(again, 0)).toBe('33% of others caught this')
})

it('keeps the first result, and ignores answers that are not in the game', async () => {
  const before = await standing(5, [['not an answer'], ...none().slice(1)])
  expect(before.score).toBe(0)
  const after = await standing(5, first(5))
  expect(after.score).toBe(0)
  expect(after.players).toBe(before.players)
})

it('turns away anything that is not a current result', async () => {
  const good = { day, player: id(9), found: none() }
  const bad = [
    'nonsense', null, {}, { ...good, player: 'me' }, { ...good, found: [[]] }, { ...good, day: '2027-13-45' },
    { ...good, day: '2030-01-01' }, { ...good, found: [['a', 'b', 'c', 'd'], ...none().slice(1)] },
  ]
  for (const body of bad) expect((await send(body)).status, JSON.stringify(body)).toBe(400)
  expect((await send('x'.repeat(5000))).status).toBe(413)
  expect((await send(undefined, { method: 'GET', body: undefined })).status).toBe(405)
  expect(isResult(good)).toBe(true)
  const busy = { ...env, LIMITER: { limit: async () => ({ success: false }) } }
  const request = new Request('https://scores.test/api/results', { method: 'POST', body: JSON.stringify(good) })
  expect((await worker.fetch(request, busy)).status).toBe(429)
})

it('only lets our own pages read the answer', async () => {
  const body = { day, player: id(1), found: first(1) }
  expect((await send(body)).headers.get('Access-Control-Allow-Origin')).toBe('https://playtwona.github.io')
  const other = await send(body, { headers: { Origin: 'https://example.com' } })
  expect(other.headers.get('Access-Control-Allow-Origin')).toBeNull()
})
