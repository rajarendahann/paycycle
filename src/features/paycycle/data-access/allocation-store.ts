/**
 * Allocation rules + budget settings, persisted locally with MMKV.
 * The user decides how every incoming payment is split:
 * needs (kebutuhan), savings (tabungan), tax (pajak).
 */
import { createMMKV } from 'react-native-mmkv'

export const paycycleStorage = createMMKV({ id: 'paycycle-storage' })

export interface AllocationRules {
  needsPct: number
  savingsPct: number
  taxPct: number
  monthlyBudgetUsd: number
}

export const DEFAULT_RULES: AllocationRules = {
  needsPct: 60,
  savingsPct: 25,
  taxPct: 15,
  monthlyBudgetUsd: 800,
}

export function loadRules(): AllocationRules {
  const raw = paycycleStorage.getString('allocation-rules')
  return raw ? { ...DEFAULT_RULES, ...(JSON.parse(raw) as Partial<AllocationRules>) } : { ...DEFAULT_RULES }
}

export function saveRules(rules: AllocationRules) {
  paycycleStorage.set('allocation-rules', JSON.stringify(rules))
}

export function splitIncome(amountUsd: number, rules: AllocationRules) {
  return {
    needs: (amountUsd * rules.needsPct) / 100,
    savings: (amountUsd * rules.savingsPct) / 100,
    tax: (amountUsd * rules.taxPct) / 100,
  }
}
