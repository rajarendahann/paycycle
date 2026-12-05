#!/usr/bin/env node
/**
 * PAYCYCLE CoinGecko proxy.
 * Keeps the CoinGecko API key OUT of the mobile APK: the app calls this proxy,
 * the proxy attaches the key server-side. Deploy anywhere (Render/Fly/Cloudflare/VPS).
 *
 * Env:
 *   CG_API_KEY   your CoinGecko API key (required)
 *   CG_PLAN      'demo' (header x-cg-demo-api-key) or 'analyst'/'pro' (header x-cg-pro-api-key)
 *   PORT         default 8787
 *
 * Endpoints: any GET path under /api/v3/* is forwarded to api.coingecko.com.
 */
const http = require('http')

const CG_API_KEY = process.env.CG_API_KEY || ''
const CG_PLAN = process.env.CG_PLAN || 'demo'
const PORT = process.env.PORT || 8787

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || '*'
  const cors = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  }
  if (req.method === 'OPTIONS') {
    res.writeHead(204, cors)
    return res.end()
  }
  if (req.method !== 'GET' || !req.url.startsWith('/api/v3/')) {
    res.writeHead(404, cors)
    return res.end(JSON.stringify({ error: 'not found' }))
  }

  const upstreamPath = req.url.replace('/api/v3', '')
  const url = `https://api.coingecko.com/api/v3${upstreamPath}`
  const headers = { accept: 'application/json' }
  if (CG_API_KEY) {
    headers[CG_PLAN === 'demo' ? 'x-cg-demo-api-key' : 'x-cg-pro-api-key'] = CG_API_KEY
  }

  try {
    const upstream = await fetch(url, { headers })
    const body = await upstream.text()
    res.writeHead(upstream.status, { ...cors, 'content-type': upstream.headers.get('content-type') ?? 'application/json' })
    res.end(body)
  } catch (err) {
    res.writeHead(502, cors)
    res.end(JSON.stringify({ error: String(err) }))
  }
})

const port = process.env.PORT || 8787
server.listen(port, () => console.log(`PAYCYCLE CoinGecko proxy listening on :${port}`))
