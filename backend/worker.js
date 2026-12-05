/**
 * PAYCYCLE CoinGecko proxy — Cloudflare Workers version.
 * Keeps the CoinGecko API key out of the APK. Deploy:
 *   npx wrangler deploy     (set secret: npx wrangler secret put CG_API_KEY)
 */
export default {
  async fetch(request, env) {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    }
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })

    const url = new URL(request.url)
    if (request.method !== 'GET' || !url.pathname.startsWith('/api/v3/')) {
      return new Response(JSON.stringify({ error: 'not found' }), { status: 404, headers: cors })
    }

    const upstreamUrl = `https://api.coingecko.com${url.pathname}${url.search}`
    const headers = { accept: 'application/json' }
    if (env.CG_API_KEY) {
      headers[env.CG_PLAN === 'pro' ? 'x-cg-pro-api-key' : 'x-cg-demo-api-key'] = env.CG_API_KEY
    }

    const upstream = await fetch(upstreamUrl, { headers })
    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        ...cors,
        'content-type': upstream.headers.get('content-type') ?? 'application/json',
        'cache-control': 'public, max-age=60',
      },
    })
  },
}
