import { useState } from 'react'
import { Pressable, Text, TextInput, View } from 'react-native'

import { COLORS, PaycycleCard, PaycycleLogo, PaycyclePage, PrimaryButton, SplitBar, Wordmark } from './ui/paycycle-ui-card'
import { loadRules, saveRules, type AllocationRules } from './data-access/allocation-store'

const STEPS = [5, 10, 15, 25]

function PctRow({
  label,
  color,
  value,
  onChange,
}: {
  label: string
  color: string
  value: number
  onChange: (v: number) => void
}) {
  return (
    <View className="gap-2 py-3">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2.5">
          <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
          <Text className="text-[15px] font-medium text-slate-700 dark:text-zinc-200">{label}</Text>
        </View>
        <Text className="text-[16px] font-bold tabular-nums text-slate-900 dark:text-white">{value}%</Text>
      </View>
      <View className="flex-row gap-1.5">
        {STEPS.map((s) => (
          <Pressable
            key={s}
            onPress={() => onChange(Math.max(0, Math.min(100, value - s)))}
            className="flex-1 rounded-lg border border-slate-200 py-1.5 dark:border-zinc-700"
          >
            <Text className="text-center text-[12px] font-semibold text-slate-500 dark:text-zinc-400">−{s}</Text>
          </Pressable>
        ))}
        <Pressable
          onPress={() => onChange(Math.max(0, Math.min(100, value + 5)))}
          className="flex-1 rounded-lg border border-slate-200 py-1.5 dark:border-zinc-700"
        >
          <Text className="text-center text-[12px] font-semibold text-slate-500 dark:text-zinc-400">+5</Text>
        </Pressable>
        <Pressable
          onPress={() => onChange(Math.max(0, Math.min(100, value + 10)))}
          className="flex-1 rounded-lg border border-slate-200 py-1.5 dark:border-zinc-700"
        >
          <Text className="text-center text-[12px] font-semibold text-slate-500 dark:text-zinc-400">+10</Text>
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
      <View className="mb-1 mt-2 flex-row items-center gap-2.5">
        <PaycycleLogo size={30} />
        <Wordmark size={20} />
      </View>

      <Text className="text-[22px] font-bold text-slate-900 dark:text-white">Rencana alokasi</Text>
      <Text className="mb-4 text-[14px] leading-5 text-slate-500 dark:text-zinc-400">
        Setiap pemasukan dibagi otomatis mengikuti rencana ini.
      </Text>

      <PaycycleCard>
        <SplitBar needs={rules.needsPct} savings={rules.savingsPct} tax={rules.taxPct} />
        <View className="mt-2">
          <PctRow label="Kebutuhan" color={COLORS.needs} value={rules.needsPct} onChange={(v) => update({ needsPct: v })} />
          <View className="h-px bg-slate-100 dark:bg-zinc-800" />
          <PctRow label="Tabungan" color={COLORS.savings} value={rules.savingsPct} onChange={(v) => update({ savingsPct: v })} />
          <View className="h-px bg-slate-100 dark:bg-zinc-800" />
          <PctRow label="Pajak" color={COLORS.tax} value={rules.taxPct} onChange={(v) => update({ taxPct: v })} />
        </View>
      </PaycycleCard>

      <View
        className={`rounded-xl px-4 py-3 ${total === 100 ? 'bg-emerald-50 dark:bg-emerald-950' : 'bg-amber-50 dark:bg-amber-950'}`}
      >
        <Text
          className={`text-[13px] font-medium ${total === 100 ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'}`}
        >
          {total === 100
            ? 'Total 100% — siap dipakai.'
            : `Total ${total}% — masih perlu ${(100 - total > 0 ? 'tambah ' : 'kurangi ') + Math.abs(100 - total)}% untuk pas.`}
        </Text>
      </View>

      <PaycycleCard title="Anggaran bulanan">
        <View className="flex-row items-center gap-2">
          <Text className="text-[16px] font-semibold text-slate-400">$</Text>
          <TextInput
            className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[16px] font-semibold tabular-nums text-slate-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
            keyboardType="number-pad"
            value={String(rules.monthlyBudgetUsd)}
            onChangeText={(t) => update({ monthlyBudgetUsd: Math.max(0, Number(t) || 0) })}
          />
        </View>
        <Text className="mt-2.5 text-[12px] leading-4 text-slate-400">
          Notifikasi dikirim saat pendapatan tidak mengikuti pace anggaran.
        </Text>
      </PaycycleCard>

      <PrimaryButton label="Simpan" onPress={() => saveRules(rules)} />
      <Text className="mb-2 text-center text-[10px] text-slate-300 dark:text-zinc-600">Data pasar oleh CoinGecko</Text>
    </PaycyclePage>
  )
}
