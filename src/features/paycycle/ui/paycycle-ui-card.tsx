import { View } from 'react-native'
import type { PropsWithChildren } from 'react'
import { Text } from 'react-native'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'

export function PaycycleCard({ title, children, centered }: PropsWithChildren<{ title?: string; centered?: boolean }>) {
  return (
    <View className="rounded-2xl bg-zinc-100 p-4 dark:bg-zinc-900">
      {title ? <Text className="mb-2 text-sm font-semibold text-zinc-500 dark:text-zinc-400">{title}</Text> : null}
      {children}
    </View>
  )
}

export function PaycyclePage({ children, centered }: PropsWithChildren<{ centered?: boolean }>) {
  return <ShellUiPage centered={centered}>{children}</ShellUiPage>
}

export function BigNumber({ value, label }: { value: string; label: string }) {
  return (
    <View>
      <Text className="text-3xl font-bold">{value}</Text>
      <Text className="text-xs text-zinc-500 dark:text-zinc-400">{label}</Text>
    </View>
  )
}
