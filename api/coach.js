// coach.js – Vercel Serverless Function for StartStudy AI Coach
import { GoogleGenAI } from '@google/genai'
import {
  DEFAULT_MODEL,
  MAX_BODY_BYTES,
  MAX_OUTPUT_TOKENS,
  buildPrompt,
  getResponseSchema,
  parseAndValidateModelResponse,
  validateRequestPayload,
} from './coachCore.js'

const RATE_WINDOW_MS = 60_000
const RATE_MAX_REQUESTS = 8
const HOUR_WINDOW_MS = 60 * 60_000
const HOUR_MAX_REQUESTS = 40
const INSTANCE_HOUR_MAX_REQUESTS = 200
const MAX_TRACKED_KEYS = 1000
const UPSTREAM_TIMEOUT_MS = 12_000

// Note: In-memory rate limiting only protects a single warm serverless instance.
// It resets on cold starts and does not coordinate across parallel instances.
function createInMemoryRateLimiter(
  maxPerMinute = RATE_MAX_REQUESTS,
  windowMs = RATE_WINDOW_MS,
  maxPerHour = HOUR_MAX_REQUESTS,
  maxInstancePerHour = INSTANCE_HOUR_MAX_REQUESTS
) {
  const hits = new Map()
  let instanceHits = []

  return function checkLimit(key, now = Date.now()) {
    instanceHits = instanceHits.filter(ts => now - ts < HOUR_WINDOW_MS)
    if (instanceHits.length >= maxInstancePerHour) {
      return false
    }

    if (hits.size > MAX_TRACKED_KEYS) {
      for (const [k, timestamps] of hits.entries()) {
        const recent = timestamps.filter(ts => now - ts < HOUR_WINDOW_MS)
        if (recent.length === 0) hits.delete(k)
        else hits.set(k, recent)
      }
    }

    const hourTimestamps = (hits.get(key) || []).filter(ts => now - ts < HOUR_WINDOW_MS)
    const minuteTimestamps = hourTimestamps.filter(ts => now - ts < windowMs)
    if (minuteTimestamps.length >= maxPerMinute || hourTimestamps.length >= maxPerHour) {
      hits.set(key, hourTimestamps)
      return false
    }

    hourTimestamps.push(now)
    hits.set(key, hourTimestamps)
    instanceHits.push(now)
    return true
  }
}

function getClientIp(req) {
  const forwarded = req.headers?.['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim()
  }
  return req.socket?.remoteAddress || 'unknown'
}

// Browser-only origin check (defense in depth, NOT authentication).
function isAllowedBrowserOrigin(req, env) {
  const origin = req.headers?.origin
  const referer = req.headers?.referer
  const rawSource = origin || referer
  if (!rawSource) return true

  let sourceOrigin
  try {
    sourceOrigin = new URL(rawSource).origin
  } catch {
    return false
  }

  const configured = env.ALLOWED_ORIGINS
    ? env.ALLOWED_ORIGINS.split(',').map(s => s.trim()).filter(Boolean)
    : []

  if (configured.length > 0) {
    return configured.includes(sourceOrigin)
  }

  const host = req.headers?.host
  if (!host) return false
  return sourceOrigin === `https://${host}` || sourceOrigin === `http://${host}`
}

async function readJsonBody(req) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
      const serialized = Buffer.byteLength(JSON.stringify(req.body), 'utf8')
      if (serialized > MAX_BODY_BYTES) {
        return { ok: false, status: 413, error: 'Request body too large.' }
      }
      return { ok: true, body: req.body }
    }
    const text = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : String(req.body)
    if (Buffer.byteLength(text, 'utf8') > MAX_BODY_BYTES) {
      return { ok: false, status: 413, error: 'Request body too large.' }
    }
    try {
      return { ok: true, body: JSON.parse(text) }
    } catch {
      return { ok: false, status: 400, error: 'Invalid JSON request body.' }
    }
  }

  if (typeof req[Symbol.asyncIterator] !== 'function') {
    return { ok: false, status: 400, error: 'Missing JSON request body.' }
  }

  const chunks = []
  let totalBytes = 0
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    totalBytes += buf.length
    if (totalBytes > MAX_BODY_BYTES) {
      return { ok: false, status: 413, error: 'Request body too large.' }
    }
    chunks.push(buf)
  }

  const raw = Buffer.concat(chunks).toString('utf8')
  if (!raw.trim()) {
    return { ok: false, status: 400, error: 'Empty request body.' }
  }
  try {
    return { ok: true, body: JSON.parse(raw) }
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON request body.' }
  }
}

export function createCoachHandler({
  generateContent,
  env = process.env,
  checkRateLimit = createInMemoryRateLimiter(),
} = {}) {
  return async function coachHandler(req, res) {
    res.setHeader('Cache-Control', 'no-store')

    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST')
      return res.status(405).json({ error: 'Method not allowed.' })
    }

    if (!isAllowedBrowserOrigin(req, env)) {
      return res.status(403).json({ error: 'Request origin is not permitted.' })
    }

    if (env.AI_COACH_ENABLED === 'false') {
      return res.status(503).json({ error: 'AI coach is temporarily disabled.' })
    }

    if (!checkRateLimit(getClientIp(req))) {
      res.setHeader('Retry-After', '60')
      return res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' })
    }

    const bodyResult = await readJsonBody(req)
    if (!bodyResult.ok) {
      return res.status(bodyResult.status).json({ error: bodyResult.error })
    }

    const validation = validateRequestPayload(bodyResult.body)
    if (!validation.ok) {
      return res.status(400).json({ error: validation.error })
    }

    const apiKey = env.GEMINI_API_KEY
    if (!apiKey && !generateContent) {
      return res.status(503).json({ error: 'AI coach service is not configured.' })
    }

    const input = validation.value
    const model = env.GEMINI_MODEL || DEFAULT_MODEL
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS)

    try {
      const invokeModel = generateContent || (async (params) => {
        const ai = new GoogleGenAI({ apiKey })
        return ai.models.generateContent(params)
      })

      const response = await invokeModel({
        model,
        contents: buildPrompt(input),
        config: {
          responseMimeType: 'application/json',
          responseSchema: getResponseSchema(input.mode),
          maxOutputTokens: MAX_OUTPUT_TOKENS,
          temperature: 0.35,
          abortSignal: controller.signal,
        },
      })

      const parsed = parseAndValidateModelResponse(input.mode, response?.text)
      if (!parsed.ok) {
        return res.status(502).json({ error: 'AI coach returned an invalid response. Please try again.' })
      }

      return res.status(200).json({
        mode: input.mode,
        model,
        data: parsed.data,
      })
    } catch (err) {
      if (err?.name === 'AbortError') {
        return res.status(504).json({ error: 'AI coach request timed out. Please try again.' })
      }
      if (err?.status === 429) {
        return res.status(429).json({ error: 'AI coach rate limit reached. Please try again shortly.' })
      }
      return res.status(502).json({ error: 'AI coach request failed. Please try again.' })
    } finally {
      clearTimeout(timeoutId)
    }
  }
}

export default createCoachHandler()
