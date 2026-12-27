/**
 * The score server: takes a finished day, scores it, and says how it compares.
 * It uses the game's own rules from src/game, so the two can't disagree.
 */
import type { D1Database, RateLimit } from '@cloudflare/workers-types'
import { getPrompt } from '../src/game/content'
import { daysBetween } from '../src/game/days'
import { puzzleFor } from '../src/game/puzzles'
import { bestCatch, promptScore } from '../src/game/scoring'
import { isResult, type Result, type Standing } from '../src/game/standing'

export interface Env {
  DB: D1Database
  LIMITER: RateLimit
  ALLOWED_ORIGINS: string
}

const MAX_BODY = 4000

/** The date is the player's own, so it can be a day either side of the server's. */
const isCurrent = (day: string, now: Date) => Math.abs(daysBetween(now.toISOString().slice(0, 10), day)) <= 1

async function record(env: Env, { day, player, found }: Result, promptIds: string[]): Promise<Standing> {
  const prompts = promptIds.map(getPrompt)
  const score = prompts.reduce((sum, prompt, i) => sum + promptScore(prompt, found[i]!), 0)
  const catches = prompts.map((prompt, i) => bestCatch(prompt, found[i]!)?.text ?? null)

  const [, own, scores, same] = await env.DB.batch<Record<string, unknown>>([
    env.DB.prepare('INSERT OR IGNORE INTO scores (day, player, score, catches) VALUES (?, ?, ?, ?)').bind(
      day, player, score, JSON.stringify(catches),
    ),
    env.DB.prepare('SELECT score FROM scores WHERE day = ? AND player = ?').bind(day, player),
    env.DB.prepare('SELECT score, players FROM score_counts WHERE day = ? ORDER BY score').bind(day),
    // Looked up from the saved row, so a second, different result can't fish for answers.
    env.DB.prepare(
      `SELECT mine.key AS round, c.players FROM scores s, json_each(s.catches) mine
       JOIN catch_counts c ON c.day = s.day AND c.round = mine.key AND c.answer = mine.value
       WHERE s.day = ? AND s.player = ?`,
    ).bind(day, player),
  ])
  const counts = scores!.results as Standing['scores']
  const sameCatch = prompts.map((_, i) => Number(same!.results.find((row) => row.round === i)?.players ?? 0))
  return {
    score: Number(own!.results[0]!.score),
    players: counts.reduce((sum, row) => sum + row.players, 0),
    scores: counts,
    sameCatch,
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin') ?? ''
    const headers: Record<string, string> = { 'Cache-Control': 'no-store', Vary: 'Origin', 'X-Content-Type-Options': 'nosniff' }
    if (env.ALLOWED_ORIGINS.split(' ').includes(origin)) {
      headers['Access-Control-Allow-Origin'] = origin
      headers['Access-Control-Allow-Headers'] = 'Content-Type'
    }
    const reply = (status: number, body: unknown) => Response.json(body, { status, headers })

    if (new URL(request.url).pathname !== '/api/results') return reply(404, { error: 'Not found' })
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers })
    if (request.method !== 'POST') return reply(405, { error: 'Use POST' })

    const { success } = await env.LIMITER.limit({ key: request.headers.get('CF-Connecting-IP') ?? 'local' })
    if (!success) return reply(429, { error: 'Too many requests' })

    const text = await request.text()
    if (text.length > MAX_BODY) return reply(413, { error: 'Too large' })
    let result: unknown
    try {
      result = JSON.parse(text)
    } catch {
      return reply(400, { error: 'Not a result' })
    }
    if (!isResult(result)) return reply(400, { error: 'Not a result' })
    const puzzle = isCurrent(result.day, new Date()) ? puzzleFor(result.day) : null
    if (!puzzle) return reply(400, { error: 'That day is not open' })

    try {
      return reply(200, await record(env, result, puzzle.promptIds))
    } catch (error) {
      console.error(error)
      return reply(500, { error: 'Could not save that' })
    }
  },
}
