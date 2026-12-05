/**
 * Income stability score (0–100) from weekly income history.
 * 100 = perfectly predictable weekly income, 0 = extremely erratic.
 * score = 100 * (1 - coefficient of variation of weekly income, capped at 1).
 */
import type { IncomeEvent } from './income'

export interface StabilityResult {
  score: number // 0..100
  label: 'Stabil' | 'Cukup stabil' | 'Tidak stabil'
  weeklyUsd: number[]
  cv: number
}

const WEEKS = 8

export function computeStability(events: IncomeEvent[], priceAt: (e: IncomeEvent) => number): StabilityResult {
  const now = Date.now() / 1000
  const buckets = new Array<number>(WEEKS).fill(0)
  for (const e of events) {
    if (e.blockTime == null) continue
    const weeksAgo = Math.floor((now - e.blockTime) / (7 * 24 * 3600))
    const idx = WEEKS - 1 - weeksAgo
    if (idx >= 0 && idx < WEEKS) buckets[idx] += priceAt(e)
  }
  const mean = buckets.reduce((a, b) => a + b, 0) / WEEKS
  const cv = mean > 0 ? Math.sqrt(buckets.reduce((acc, b) => acc + (b - mean) ** 2, 0) / WEEKS) / mean : 1
  const score = Math.max(0, Math.min(100, Math.round(100 * (1 - Math.min(1, cv)))))
  const label: StabilityResult['label'] = score >= 75 ? 'Stabil' : score >= 45 ? 'Cukup stabil' : 'Tidak stabil'
  return { score, label, weeklyUsd: buckets, cv }
}
