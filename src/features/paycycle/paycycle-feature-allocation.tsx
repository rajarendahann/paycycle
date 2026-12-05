import { useState } from 'react'
import { Pressable, Text, TextInput, View } from 'react-native'

import { PaycycleCard, PaycyclePage } from './ui/paycycle-ui-card'
import { loadRules, saveRules, type AllocationRules } from './data-access/allocation-store'

function PctRow({
  label,
  emoji,
  value,
  onChange,
}: {
  label: string
  emoji: string
  value: number
  onChange: (v: number) => void
}) {
  return (
    <View className="flex-row items-center justify-between py-2">
      <Text className="text-base">
        {emoji} {label}
      </Text>
      <View className="flex-row items-center gap-2">
        <Pressable
          className="h-9 w-9 items-center justify-center rounded-lg bg-zinc-200 dark:bg-zinc-800"
          onPress={() => onChange(Math.max(0, value - 5))}
        >
          <Text className="text-lg font-bold">−</Text>
        </Pressable>
        <Text className="w-14 text-center text-base font-semibold">{value}%</Text>
        <Pressable
          className="h-9 w-9 items-center justify-center rounded-lg bg-zinc-200 dark:bg-zinc-800"
          onPress={() => onChange(Math.min(100, value + 5))}
        >
          <Text className="text-lg font-bold">+</Text>
        </Pressable>
      </View>
    </View>
  )
}

export function PaycycleFeatureAllocation() {
  const [rules, setRules] = useState<AllocationRules>(loadRules)
  const total = rules.needsPct + rules.savingsPct + rules.taxPct

  const update = (patch: Partial<AllocationRules>) => {
    const next = { ...rules, ...patch }
    setRules(next)
    saveRules(next)
  }

  return (
    <PaycyclePage>
      <Text className="text-lg font-bold">Atur alokasi pendapatan</Text>
      <Text className="text-xs text-zinc-500 dark:text-zinc-400">
        Setiap pemasukan wallet otomatis dibagi sesuai rencana ini.
      </Text>

      <PaycycleCard>
        <PctRow label="Kebutuhan" emoji="🧾" value={rules.needsPct} onChange={(v) => update({ needsPct: v })} />
        <PctRow label="Tabungan" emoji="🏦" value={rules.savingsPct} onChange={(v) => update({ savingsPct: v })} />
        <PctRow label="Pajak" emoji="📊" value={rules.taxPct} onChange={(v) => update({ taxPct: v })} />
        <View className="mt-2 border-t border-zinc-200 pt-2 dark:border-zinc-800">
          <Text className={total === 100 ? 'font-semibold text-green-600' : 'font-semibold text-red-500'}>
            Total: {total}% {total === 100 ? '✓' : '(harus 100%)'}
          </Text>
        </View>
      </PaycycleCard>

      <PaycycleCard title="Anggaran bulanan (USD)">
        <TextInput
          className="rounded-lg bg-zinc-200 p-3 text-base dark:bg-zinc-800"
          keyboardType="number-pad"
          value={String(rules.monthlyBudgetUsd)}
          onChangeText={(t) => update({ monthlyBudgetUsd: Math.max(0, Number(t) || 0) })}
        />
        <Text className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
          Kamu dapat notifikasi saat pendapatan bulan ini tidak sesuai pace anggaran.
        </Text>
      </PaycycleCard>
    </PaycyclePage>
  )
}
