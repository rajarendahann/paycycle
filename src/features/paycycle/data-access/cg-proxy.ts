/**
 * CoinGecko API client — all calls go through a small proxy backend so the
 * API key never ships inside the APK (see /backend/server.js).
 *
 * Configure the proxy URL via app.json extra or EXPO_PUBLIC_CG_PROXY_URL.
 * Attribution: data provided by CoinGecko (https://www.coingecko.com)
 */
import { useQuery } from '@tanstack/react-query'

const PROXY_URL: string =
  (process.env.EXPO_PUBLIC_CG_PROXY_URL as string | undefined) ??
  'https://paycycle-proxy.tidyrobin40.workers.dev'

const CG_BASE = `${PROXY_URL}/api/v3`

export interface PricePoint {
  timestamp: number
  priceUsd: number
}

async function cgFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${CG_BASE}${path}`)
  if (!res.ok) {
    throw new Error(`CoinGecko proxy error ${res.status}: ${await res.text()}`)
  }
  return (await res.json()) as T
}

/** Current simple price for a coin id (e.g. 'solana') in USD (+ optional fiat). */
export function useGetSimplePrice(coinId: string, vsCurrencies: string[] = ['usd', 'idr']) {
  return useQuery({
    queryKey: ['cg-simple-price', coinId, vsCurrencies.join(',')],
    queryFn: async () => {
      const data = await cgFetch<Record<string, Record<string, number>>>(
        `/simple/price?ids=${coinId}&vs_currencies=${vsCurrencies.join(',')}`,
      )
      return data[coinId] ?? {}
    },
    refetchInterval: 60_000,
  })
}

/**
 * Historical price nearest to a given receipt timestamp.
 * Uses market_chart/range with a ±12h window; picks the closest point.
 */
export async function fetchHistoricalPriceUsd(
  coinId: string,
  timestampSeconds: number,
): Promise<PricePoint | undefined> {
  const from = (timestampSeconds - 12 * 3600) * 1000
  const to = (timestampSeconds + 12 * 3600) * 1000
  const data = await cgFetch<{ prices?: [number, number][] }>(
    `/coins/${coinId}/market_chart/range?vs_currency=usd&from=${from}&to=${to}`,
  )
  const prices = data?.prices ?? []
  if (!prices.length) return undefined
  let best = prices[0]
  for (const p of prices) {
    if (Math.abs(p[0] - timestampSeconds * 1000) < Math.abs(best[0] - timestampSeconds * 1000)) best = p
  }
  return { timestamp: best[0], priceUsd: best[1] }
}

/** Daily price series (last `days`) used for income-trend charts and stability analysis. */
export function useGetMarketChart(coinId: string, days = 30) {
  return useQuery({
    queryKey: ['cg-market-chart', coinId, days],
    queryFn: async () => {
      const data = await cgFetch<{ prices: [number, number][] }>(
        `/coins/${coinId}/market_chart?vs_currency=usd&days=${days}`,
      )
      return data.prices.map(([timestamp, priceUsd]) => ({ timestamp, priceUsd }) satisfies PricePoint)
    },
    staleTime: 5 * 60_000,
  })
}
