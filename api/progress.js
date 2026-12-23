/* api/progress.js — Vercel serverless function that stores synced study progress.
 *
 *   GET                           -> 200 { version, data }, or 404 if the code has none
 *   PUT { version, data }         -> 200 { version }, or 409 { version, data } if another
 *                                    device saved since `version` (0 means "create")
 *
 * The caller's sync code is the credential, sent as `Authorization: Bearer <code>`. It carries
 * 80 random bits, and only its hash is stored. The header forces a CORS preflight that this
 * function never grants, so other sites cannot call it from a browser. */
import { createHash } from 'node:crypto';

const CODE = /^Bearer ([0-9A-HJKMNP-TV-Z]{16})$/;
const MAX_CHARS = 256 * 1024;
const KEEP_SECONDS = 400 * 24 * 3600; // since the last save
const NEW_PER_DAY = 20; // codes one address can create

/* Compare the version and save in one step, so two devices saving at once cannot overwrite each other. */
const SAVE = `
local v = tonumber(redis.call('HGET', KEYS[1], 'v') or '0')
if v ~= tonumber(ARGV[1]) then return {'conflict', v, redis.call('HGET', KEYS[1], 'd')} end
if v == 0 then
  local n = redis.call('INCR', KEYS[2])
  if n == 1 then redis.call('EXPIRE', KEYS[2], 86400) end
  if n > tonumber(ARGV[4]) then return {'limited'} end
end
redis.call('HSET', KEYS[1], 'v', v + 1, 'd', ARGV[2])
redis.call('EXPIRE', KEYS[1], ARGV[3])
return {'saved', v + 1}`;

/* The variables that Vercel's Upstash Redis integration adds to the project. */
async function redis(...command) {
  const res = await fetch(process.env.KV_REST_API_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.KV_REST_API_TOKEN}` },
    body: JSON.stringify(command),
  });
  const { result, error } = await res.json();
  if (!res.ok || error) throw new Error(`Redis ${res.status}: ${error}`);
  return result;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!process.env.KV_REST_API_URL || !process.env.KV_REST_API_TOKEN) return res.status(503).json({ error: 'Sync is not configured' });
  const code = (String(req.headers.authorization || '').match(CODE) || [])[1];
  if (!code) return res.status(401).json({ error: 'Missing or malformed sync code' });
  const key = `progress:${createHash('sha256').update(code).digest('hex')}`;

  try {
    if (req.method === 'GET') {
      const [version, data] = await redis('HMGET', key, 'v', 'd');
      if (!version) return res.status(404).json({ error: 'Nothing saved under this code' });
      return res.status(200).json({ version: Number(version), data: JSON.parse(data) });
    }
    if (req.method !== 'PUT') return res.status(405).json({ error: 'Method not allowed' });

    const { version, data } = req.body || {};
    if (!Number.isInteger(version) || version < 0 || !data || typeof data !== 'object' || Array.isArray(data)) return res.status(400).json({ error: 'Expected { version, data }' });
    const text = JSON.stringify(data);
    if (text.length > MAX_CHARS) return res.status(413).json({ error: 'Too much data' });

    const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
    const [outcome, now, theirs] = await redis('EVAL', SAVE, 2, key, `new:${ip}`, version, text, KEEP_SECONDS, NEW_PER_DAY);
    if (outcome === 'limited') return res.status(429).json({ error: 'Too many new codes today' });
    if (outcome === 'saved') return res.status(200).json({ version: Number(now) });
    // Expired since this device last saw it: version 0 and no data.
    return theirs ? res.status(409).json({ version: Number(now), data: JSON.parse(theirs) }) : res.status(404).json({ error: 'Nothing saved under this code' });
  } catch (e) {
    console.error('Progress sync error:', e);
    return res.status(502).json({ error: 'Sync temporarily unavailable' });
  }
}
