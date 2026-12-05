import { useEffect, useRef } from 'react'
import type { Address } from '@solana/kit'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { usePrivy } from '@privy-io/expo'
import { Link } from 'expo-router'
import { Pressable, Text, View } from 'react-native'

import {
  PaycycleBrandHeader,
  PaycycleCard,
  PaycyclePage,
  ProgressBar,
  SplitBar,
  WeeklyBars,
} from './ui/paycycle-ui-card'
import { loadRules } from './data-access/allocation-store'
import { useWalletIncomeEvents } from './data-access/income'
import { checkBudget, useValuedIncome } from './data-access/valuation'
import { notifyNow } from './data-access/notifications'
import { computeStability } from './data-access/stability'
import type { ValuedIncomeEvent } from './data-access/valuation'
import { useGetSimplePrice } from './data-access/cg-proxy'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { useTheme } from '@/features/shell/data-access/use-theme'
import { isPrivyConfigured } from '@/features/core/data-access/app-providers'
import { usePrivyAddress, usePrivyLoginGoogle } from './data-access/privy'

const WEEK_LABELS = Array.from({ length: 8 }, (_, i) => {
  const d = new Date(Date.now() - (7 - i) * 7 * 24 * 3600_000)
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
})

/** Entry: pick the wallet source (Privy Gmail login or MWA connect). */
export function PaycycleFeatureDashboard() {
  if (isPrivyConfigured) return <PrivyEntry />
  return <MwaEntry />
}

/** Login with Gmail → Privy embedded Solana wallet. No external wallet app required. */
function PrivyEntry() {
  const { user, logout, isReady } = usePrivy()
  const { loginWithGoogle, isLoggingIn, error } = usePrivyLoginGoogle()
  const address = usePrivyAddress()

  if (!isReady) {
    return (
      <PaycyclePage centered>
        <Text className="text-zinc-500">Menyiapkan autentikasi…</Text>
      </PaycyclePage>
    )
  }

  if (!user) {
    return (
      <PaycyclePage centered>
        <View className="items-center gap-5 px-6">
          <Text className="text-4xl font-extrabold tracking-tight">
            PAY<Text style={{ color: '#10B981' }}>CYCLE</Text>
          </Text>
          <Text className="text-center text-base text-zinc-500 dark:text-zinc-400">
            Your crypto income.{'\n'}Your real-life stability.
          </Text>
          <Pressable
            className="rounded-xl bg-emerald-500 px-6 py-3"
            onPress={() => loginWithGoogle()}
            disabled={isLoggingIn}
          >
            <Text className="font-semibold text-white">
              {isLoggingIn ? 'Membuka login Google…' : 'Masuk dengan Gmail'}
            </Text>
          </Pressable>
          {error ? <Text className="text-center text-xs text-red-500">{error}</Text> : null}
          <Text className="text-center text-xs text-zinc-400">
            Wallet Solana otomatis dibuat di dalam aplikasi{'\n'}— tanpa perlu install wallet terpisah.
          </Text>
          <Text className="text-[10px] text-zinc-400">Auth by Privy · Market data by CoinGecko</Text>
        </View>
      </PaycyclePage>
    )
  }

  return <PaycycleDashboard address={address ? (address as Address) : undefined} onSignOut={logout} accountLabel="Privy wallet" />
}

/** Original flow: connect an installed wallet app via Mobile Wallet Adapter. */
function MwaEntry() {
  const wallet = useMobileWallet()

  if (!wallet.account) {
    return (
      <PaycyclePage centered>
        <View className="items-center gap-5 px-6">
          <Text className="text-4xl font-extrabold tracking-tight">
            PAY<Text style={{ color: '#10B981' }}>CYCLE</Text>
          </Text>
          <Text className="text-center text-base text-zinc-500 dark:text-zinc-400">
            Your crypto income.{'\n'}Your real-life stability.
          </Text>
          <WalletUiConnectButton connect={wallet.connect} size="lg">
            Connect Wallet
          </WalletUiConnectButton>
          <Text className="text-center text-[11px] text-zinc-400">
            Butuh wallet app (Phantom/Solflare) terinstall.
          </Text>
          <Text className="text-[10px] text-zinc-400">Market data by CoinGecko</Text>
        </View>
      </PaycyclePage>
    )
  }

  return (
    <PaycycleDashboard
      address={wallet.account.address}
      onSignOut={wallet.disconnect}
      accountLabel={wallet.account.label ?? 'Connected wallet'}
    />
  )
}

function PaycycleDashboard({
  address,
  onSignOut,
  accountLabel,
}: {
  address: Address | undefined
  onSignOut: () => void
  accountLabel: string
}) {
  const income = useWalletIncomeEvents(address)
  const { valued, monthValueUsd, isLoading } = useValuedIncome(income.data)
  const price = useGetSimplePrice('solana')
  const rules = loadRules()
  const budget = checkBudget(monthValueUsd, rules.monthlyBudgetUsd)
  const stability = computeStability(valued as ValuedIncomeEvent[], (e) => (e as ValuedIncomeEvent).valueUsd)
  const lastNotifiedRef = useRef<string | null>(null)

  // Push notification when the monthly budget is threatened (fires once per alert period).
  useEffect(() => {
    if (!address || !budget.atRisk || !budget.message) return
    const key = `${new Date().getMonth()}:${new Date().getDate()}`
    if (lastNotifiedRef.current === key) return
    lastNotifiedRef.current = key
    void notifyNow('PAYCYCLE — Anggaran terancam', budget.message)
  }, [address, budget.atRisk, budget.message])

  const shortAddress = address ? `${address.toString().slice(0, 4)}…${address.toString().slice(-4)}` : '—'

  return (
    <PaycyclePage>
      <PaycycleBrandHeader />

      <View className="flex-row items-center justify-between">
        <Text className="text-xs text-zinc-500 dark:text-zinc-400">
          {accountLabel} · {shortAddress}
        </Text>
        <Pressable onPress={onSignOut}>
          <Text className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Keluar</Text>
        </Pressable>
      </View>

      {!address ? (
        <PaycycleCard>
          <Text className="text-sm text-zinc-500 dark:text-zinc-400">
            Menyiapkan wallet Solana internal… Jika ini muncul terus, buka ulang aplikasi.
          </Text>
        </PaycycleCard>
      ) : null}

      {budget.atRisk ? (
        <View className="rounded-2xl border border-red-300/60 bg-red-100 p-3 dark:border-red-900 dark:bg-red-950">
          <Text className="font-semibold text-red-700 dark:text-red-300">⚠️ {budget.message}</Text>
        </View>
      ) : null}

      <PaycycleCard title="Pendapatan 30 hari (valuasi saat diterima)">
        <Text className="text-4xl font-extrabold">{isLoading ? '…' : `$${monthValueUsd.toFixed(2)}`}</Text>
        <View className="mt-3 gap-1.5">
          <ProgressBar ratio={budget.paceRatio} color={budget.atRisk ? '#EF4444' : '#10B981'} />
          <Text className="text-[11px] text-zinc-500 dark:text-zinc-400">
            {Math.round(budget.paceRatio * 100)}% dari pace anggaran ${rules.monthlyBudgetUsd}/bulan
          </Text>
        </View>
        <Text className="mt-2 text-xs text-zinc-400">
          SOL ${price.data?.usd?.toFixed(2) ?? '—'} · Rp {price.data?.idr != null ? Math.round(price.data.idr).toLocaleString('id-ID') : '—'}
        </Text>
      </PaycycleCard>

      <PaycycleCard title="Kestabilan pendapatan">
        <View className="flex-row items-center gap-4">
          <Text className="text-3xl font-extrabold">{stability.score}</Text>
          <View className="flex-1 gap-2">
            <ProgressBar
              ratio={stability.score / 100}
              color={stability.score >= 75 ? '#10B981' : stability.score >= 45 ? '#F59E0B' : '#EF4444'}
            />
            <Text className="text-xs text-zinc-500 dark:text-zinc-400">{stability.label}</Text>
          </View>
        </View>
        <WeeklyBars values={stability.weeklyUsd} labels={WEEK_LABELS} />
        <Text className="mt-1 text-[10px] text-zinc-400">Pendapatan mingguan (USD, 8 minggu)</Text>
      </PaycycleCard>

      <PaycycleCard title="Alokasi pendapatan bulan ini">
        <SplitBar
          needs={monthValueUsd * rules.needsPct}
          savings={monthValueUsd * rules.savingsPct}
          tax={monthValueUsd * rules.taxPct}
        />
        <View className="mt-3 gap-1.5">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm">🧾 Kebutuhan ({rules.needsPct}%)</Text>
            <Text className="font-semibold">${((monthValueUsd * rules.needsPct) / 100).toFixed(2)}</Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-sm">🏦 Tabungan ({rules.savingsPct}%)</Text>
            <Text className="font-semibold">${((monthValueUsd * rules.savingsPct) / 100).toFixed(2)}</Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-sm">📊 Pajak ({rules.taxPct}%)</Text>
            <Text className="font-semibold">${((monthValueUsd * rules.taxPct) / 100).toFixed(2)}</Text>
          </View>
        </View>
      </PaycycleCard>

      <View className="flex-row gap-3">
        <Link asChild href="./history">
          <Pressable className="flex-1 rounded-xl border border-zinc-300 p-3 dark:border-zinc-700">
            <Text className="text-center font-semibold">Riwayat</Text>
          </Pressable>
        </Link>
        <Link asChild href="./allocate">
          <Pressable className="flex-1 rounded-xl p-3" style={{ backgroundColor: '#10B981' }}>
            <Text className="text-center font-semibold text-white">Atur Alokasi</Text>
          </Pressable>
        </Link>
      </View>

      <Text className="mb-2 text-center text-[10px] text-zinc-400">
        Market data by CoinGecko · Built on Solana
      </Text>
    </PaycyclePage>
  )
}
