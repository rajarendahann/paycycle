import { useEffect, useRef } from 'react'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { Link } from 'expo-router'
import { Pressable, Text, View } from 'react-native'

import { PaycycleCard, PaycyclePage } from './ui/paycycle-ui-card'
import { loadRules } from './data-access/allocation-store'
import { useWalletIncomeEvents } from './data-access/income'
import { checkBudget, useValuedIncome } from './data-access/valuation'
import { notifyNow } from './data-access/notifications'
import { computeStability } from './data-access/stability'
import type { ValuedIncomeEvent } from './data-access/valuation'
import { useGetSimplePrice } from './data-access/cg-proxy'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { useTheme } from '@/features/shell/data-access/use-theme'

export function PaycycleFeatureDashboard() {
  const wallet = useMobileWallet()
  const { account } = wallet
  const income = useWalletIncomeEvents(account?.address)
  const { valued, monthValueUsd, isLoading } = useValuedIncome(income.data)
  const price = useGetSimplePrice('solana')
  const rules = loadRules()
  const budget = checkBudget(monthValueUsd, rules.monthlyBudgetUsd)
  const stability = computeStability(valued as ValuedIncomeEvent[], (e) => (e as ValuedIncomeEvent).valueUsd)
  const { tintColor } = useTheme()
  const lastNotifiedRef = useRef<string | null>(null)

  // Push notification when the monthly budget is threatened (fires once per alert period).
  useEffect(() => {
    if (!account || !budget.atRisk || !budget.message) return
    const key = `${new Date().getMonth()}:${new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()).getDate()}`
    if (lastNotifiedRef.current === key) return
    lastNotifiedRef.current = key
    void notifyNow('PAYCYCLE — Anggaran terancam', budget.message)
  }, [account, budget.atRisk, budget.message])

  if (!account) {
    return (
      <PaycyclePage centered>
        <View className="items-center gap-4">
          <Text className="text-2xl font-bold">PAYCYCLE</Text>
          <Text className="text-center text-zinc-500 dark:text-zinc-400">
            Your crypto income.{'\n'}Your real-life stability.
          </Text>
          <WalletUiConnectButton connect={wallet.connect} size="lg">
            Connect Wallet
          </WalletUiConnectButton>
        </View>
      </PaycyclePage>
    )
  }

  return (
    <PaycyclePage>
      {budget.atRisk ? (
        <View className="rounded-2xl bg-red-100 p-4 dark:bg-red-950">
          <Text className="font-semibold text-red-700 dark:text-red-300">⚠️ {budget.message}</Text>
        </View>
      ) : null}

      <PaycycleCard title="Pendapatan 30 hari terakhir (valuasi saat diterima)">
        <Text className="text-3xl font-bold">
          {isLoading ? '…' : `$${monthValueUsd.toFixed(2)}`}
        </Text>
        <Text className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          SOL sekarang: ${price.data?.usd?.toFixed(2) ?? '—'} · Data by CoinGecko
        </Text>
      </PaycycleCard>

      <PaycycleCard title="Kestabilan pendapatan">
        <Text className="text-2xl font-bold">{stability.score}/100</Text>
        <Text className="text-sm text-zinc-500 dark:text-zinc-400">{stability.label}</Text>
      </PaycycleCard>

      <PaycycleCard title="Alokasi dari pendapatan bulan ini">
        <View className="gap-1">
          <Text>🧾 Kebutuhan ({rules.needsPct}%): ${((monthValueUsd * rules.needsPct) / 100).toFixed(2)}</Text>
          <Text>🏦 Tabungan ({rules.savingsPct}%): ${((monthValueUsd * rules.savingsPct) / 100).toFixed(2)}</Text>
          <Text>📊 Pajak ({rules.taxPct}%): ${((monthValueUsd * rules.taxPct) / 100).toFixed(2)}</Text>
        </View>
      </PaycycleCard>

      <View className="flex-row gap-3">
        <Link asChild href="./history">
          <Pressable className="flex-1 rounded-xl bg-zinc-800 p-3 dark:bg-zinc-100">
            <Text className="text-center font-semibold text-white dark:text-zinc-900">Riwayat</Text>
          </Pressable>
        </Link>
        <Link asChild href="./allocate">
          <Pressable className="flex-1 rounded-xl p-3" style={{ backgroundColor: tintColor }}>
            <Text className="text-center font-semibold text-white">Atur Alokasi</Text>
          </Pressable>
        </Link>
      </View>

      <Text className="text-center text-[10px] text-zinc-400">
        Market data by CoinGecko · Runs on Solana
      </Text>
    </PaycyclePage>
  )
}
