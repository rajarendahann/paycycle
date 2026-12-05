import { View } from 'react-native'
import type { PropsWithChildren } from 'react'
import { Text } from 'react-native'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'

const BRAND = '#10B981'

export function PaycycleBrandHeader() {
  return (
    <View className="mb-1 mt-2 flex-row items-center justify-between">
      <View>
        <Text className="text-2xl font-extrabold tracking-tight">
          PAY<Text style={{ color: BRAND }}>CYCLE</Text>
        </Text>
        <Text className="text-[11px] italic text-zinc-500 dark:text-zinc-400">
          Your crypto income. Your real-life stability.
        </Text>
      </View>
    </View>
  )
}

export function PaycycleCard({ title, children, centered }: PropsWithChildren<{ title?: string; centered?: boolean }>) {
  return (
    <View className="rounded-2xl border border-zinc-200/60 bg-zinc-100 p-4 dark:border-zinc-800 dark:bg-zinc-900">
      {title ? <Text className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">{title}</Text> : null}
      {children}
    </View>
  )
}

export function PaycyclePage({ children, centered }: PropsWithChildren<{ centered?: boolean }>) {
  return <ShellUiPage centered={centered}>{children}</ShellUiPage>
}

/** Horizontal progress bar, 0..1, with brand color. */
export function ProgressBar({ ratio, color = BRAND, height = 8 }: { ratio: number; color?: string; height?: number }) {
  return (
    <View className="w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800" style={{ height }}>
      <View className="rounded-full" style={{ width: `${Math.max(0, Math.min(1, ratio)) * 100}%`, height, backgroundColor: color }} />
    </View>
  )
}

/** Simple weekly-income bar chart (pure views, no dependency). */
export function WeeklyBars({ values, labels }: { values: number[]; labels?: string[] }) {
  const max = Math.max(...values, 0.0001)
  return (
    <View className="mt-1">
      <View className="h-24 flex-row items-end gap-1.5">
        {values.map((v, i) => (
          <View key={i} className="flex-1 items-center gap-1">
            <View
              className="w-full rounded-t-md"
              style={{ height: Math.max(3, (v / max) * 80), backgroundColor: v > 0 ? BRAND : '#3f3f4640' }}
            />
          </View>
        ))}
      </View>
      {labels ? (
        <View className="mt-1 flex-row gap-1.5">
          {labels.map((l, i) => (
            <Text key={i} className="flex-1 text-center text-[9px] text-zinc-400">
              {l}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  )
}

/** Stacked allocation split bar (needs / savings / tax). */
export function SplitBar({ needs, savings, tax }: { needs: number; savings: number; tax: number }) {
  const total = Math.max(needs + savings + tax, 0.0001)
  return (
    <View className="h-3 w-full flex-row overflow-hidden rounded-full">
      <View style={{ flex: needs / total, backgroundColor: '#F59E0B' }} />
      <View style={{ flex: savings / total, backgroundColor: BRAND }} />
      <View style={{ flex: tax / total, backgroundColor: '#6366F1' }} />
    </View>
  )
}
