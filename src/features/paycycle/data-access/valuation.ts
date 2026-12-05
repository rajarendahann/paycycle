/**
 * Valuation: value every income event in USD at the moment it was received,
 * using CoinGecko historical prices (the core data value of PAYCYCLE).
 */
import { useQueries } from '@tanstack/react-query'

import { fetchHistoricalPriceUsd } from './cg-proxy'
import type { IncomeEvent } from './income'

export interface ValuedIncomeEvent extends IncomeEvent {
  amountSol: number
  priceUsdAtReceipt: number | undefined
  valueUsd: number
}

export function useValuedIncome(events: IncomeEvent[] | undefined) {
  const queries = useQueries({
    queries: (events ?? []).map((e) => ({
      queryKey: ['cg-hist-price', e.signature, e.blockTime],
      enabled: e.blockTime != null,
      staleTime: 24 * 3600_000,
      queryFn: () => fetchHistoricalPriceUsd('solana', e.blockTime as number),
    })),
  })

  const valued: ValuedIncomeEvent[] = (events ?? []).map((e, i) => {
    const price = queries[i]?.data?.priceUsd
    const sol = e.lamportsIn / 1_000_000_000
    return {
      ...e,
      amountSol: sol,
      priceUsdAtReceipt: price,
      valueUsd: price != null ? sol * price : 0,
    }
  })

  const totalValueUsd = valued.reduce((acc, e) => acc + e.valueUsd, 0)
  const monthValueUsd = valued
    .filter((e) => e.blockTime != null && e.blockTime * 1000 > Date.now() - 30 * 24 * 3600_000)
    .reduce((acc, e) => acc + e.valueUsd, 0)
  const isLoading = queries.some((q) => q.isLoading)

  return { valued, totalValueUsd, monthValueUsd, isLoading }
}

export interface BudgetStatus {
  paceRatio: number // monthValue / expected pace
  atRisk: boolean
  message: string | undefined
}

/** Monthly budget threat check: is income tracking behind the monthly budget pace? */
export function checkBudget(monthValueUsd: number, monthlyBudgetUsd: number): BudgetStatus {
  const now = new Date()
  const dayOfMonth = now.getDate()
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const expectedPace = (monthlyBudgetUsd * dayOfMonth) / daysInMonth
  const paceRatio = expectedPace > 0 ? monthValueUsd / expectedPace : 1
  const atRisk = paceRatio < 0.7
  return {
    paceRatio,
    atRisk,
    message: atRisk
      ? `Anggaran terancam: baru ${Math.round(paceRatio * 100)}% dari target pace bulan ini.`
      : undefined,
  }
}
