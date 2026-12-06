import { useEffect, useRef, useState, useContext } from 'react'
import React from 'react'
import type { Address } from '@solana/kit'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { usePrivy } from '@privy-io/expo'
import { Link } from 'expo-router'
import { Pressable, Text, TextInput, View } from 'react-native'
import type { ReactNode } from 'react'

import {
  COLORS,
  LiveDot,
  PaycycleCard,
  PaycycleLogo,
  PaycyclePage,
  PrimaryButton,
  ProgressBar,
  SecondaryButton,
  Skeleton,
  Sparkline,
  SplitBar,
  Wordmark,
} from './ui/paycycle-ui-card'
import { loadRules } from './data-access/allocation-store'
import { useWalletIncomeEvents } from './data-access/income'
import { checkBudget, useValuedIncome } from './data-access/valuation'
import { notifyNow } from './data-access/notifications'
import { computeStability } from './data-access/stability'
import type { ValuedIncomeEvent } from './data-access/valuation'
import { useGetSimplePrice } from './data-access/cg-proxy'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'
import { isPrivyConfigured, PrivyFailedContext } from '@/features/core/data-access/app-providers'
import { usePrivyAddress, usePrivyEmailLogin } from './data-access/privy'

const WEEK_LABELS = Array.from({ length: 8 }, (_, i) => {
  const d = new Date(Date.now() - (7 - i) * 7 * 24 * 3600_000)
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
})

export function PaycycleFeatureDashboard() {
  const privyFailed = useContext(PrivyFailedContext)
  if (isPrivyConfigured && !privyFailed) return <PrivyGate />
  return <MwaEntry />
}

/** Catches Privy hook/render errors and falls back to wallet-app entry. */
class PrivyGateBoundary extends React.Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidUpdate(prev: Readonly<{ onFail: () => void; children: ReactNode; failed?: boolean }>) {
    if (!prev.failed && this.state.failed) this.props.onFail()
  }

  render() {
    if (this.state.failed) return null
    return this.props.children
  }
}

function PrivyGate() {
  const [failed, setFailed] = useState(false)
  if (failed) return <MwaEntry />
  return (
    <PrivyGateBoundary onFail={() => setFailed(true)}>
      <PrivyEntry />
    </PrivyGateBoundary>
  )
}

/* ---------------------------------- auth ---------------------------------- */

function WelcomeEmail({ onDone }: { onDone: () => void }) {
  const { sendCode, submitCode, flowState, userEmail } = usePrivyEmailLogin()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSend = async () => {
    setBusy(true)
    setError(null)
    try {
      await sendCode(email.trim())
    } catch (e) {
      setError((e as Error).message ?? 'Gagal mengirim kode.')
    }
    setBusy(false)
  }

  const handleVerify = async () => {
    setBusy(true)
    setError(null)
    try {
      await submitCode(email.trim(), code.trim())
      onDone()
    } catch (e) {
      setError((e as Error).message ?? 'Kode salah atau kedaluwarsa.')
    }
    setBusy(false)
  }

  const awaitingCode = flowState === 'awaiting-code-input'

  return (
    <View className="gap-4">
      {!awaitingCode ? (
        <>
          <Text className="text-[13px] font-medium text-slate-500 dark:text-zinc-400">Alamat email</Text>
          <TextInput
            className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-[15px] text-slate-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="kamu@email.com"
            placeholderTextColor="#94a3b8"
            value={email}
            onChangeText={setEmail}
          />
          <PrimaryButton label="Kirim kode" onPress={handleSend} loading={busy || flowState === 'sending-code'} disabled={!email.includes('@')} />
        </>
      ) : (
        <>
          <Text className="text-[13px] font-medium text-slate-500 dark:text-zinc-400">
            Kode 6 digit dikirim ke {email}
          </Text>
          <TextInput
            className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-center text-[20px] font-bold tracking-[8px] text-slate-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
            keyboardType="number-pad"
            maxLength={6}
            placeholder="000000"
            placeholderTextColor="#cbd5e1"
            value={code}
            onChangeText={setCode}
          />
          <PrimaryButton label="Verifikasi" onPress={handleVerify} loading={busy} disabled={code.length < 6} />
          <Pressable onPress={handleSend} disabled={busy}>
            <Text className="text-center text-[13px] font-medium text-emerald-600 dark:text-emerald-400">
              Kirim ulang kode
            </Text>
          </Pressable>
        </>
      )}
      {error ? <Text className="text-center text-[13px] text-red-600">{error}</Text> : null}
    </View>
  )
}

function PrivyEntry() {
  const { user, isReady } = usePrivy()
  const address = usePrivyAddress()

  if (!isReady) {
    return (
      <PaycyclePage centered>
        <View className="items-center gap-4">
          <PaycycleLogo size={56} color="#059669" />
          <Text className="text-[13px] text-slate-400">Menyiapkan…</Text>
        </View>
      </PaycyclePage>
    )
  }

  if (!user) {
    return (
      <PaycyclePage centered>
        <View className="w-full max-w-sm items-center gap-2 px-2">
          <PaycycleLogo size={52} color="#059669" />
          <Wordmark size={30} />
          <Text className="mb-4 mt-1 text-center text-[15px] leading-6 text-slate-500 dark:text-zinc-400">
            Ubah pemasukan crypto jadi rencana hidup yang stabil.
          </Text>
          <WelcomeEmail onDone={() => {}} />
          <View className="my-3 w-full flex-row items-center gap-3">
            <View className="h-px flex-1 bg-slate-200 dark:bg-zinc-800" />
            <Text className="text-[11px] uppercase tracking-wider text-slate-400">atau</Text>
            <View className="h-px flex-1 bg-slate-200 dark:bg-zinc-800" />
          </View>
          <MwaConnect />
          <Text className="mt-4 text-center text-[11px] leading-4 text-slate-400">
            Wallet Solana dibuat otomatis saat login email.{'\n'}Market data by CoinGecko
          </Text>
        </View>
      </PaycyclePage>
    )
  }

  return <PaycycleDashboard address={address ? (address as Address) : undefined} signOut={async () => {}} accountLabel="Wallet internal" />
}

function MwaConnect() {
  const wallet = useMobileWallet()
  return (
    <WalletUiConnectButton connect={wallet.connect} size="lg">
      <Text className="text-[15px] font-semibold text-slate-800 dark:text-zinc-100">
        Pakai wallet di HP ini
      </Text>
    </WalletUiConnectButton>
  )
}

function MwaEntry() {
  const wallet = useMobileWallet()

  if (!wallet.account) {
    return (
      <PaycyclePage centered>
        <View className="w-full max-w-sm items-center gap-4 px-2">
          <PaycycleLogo size={52} color="#059669" />
          <Wordmark size={30} />
          <Text className="mb-2 text-center text-[15px] leading-6 text-slate-500 dark:text-zinc-400">
            Ubah pemasukan crypto jadi rencana hidup yang stabil.
          </Text>
          <MwaConnect />
          <Text className="text-center text-[11px] text-slate-400">
            Membutuhkan wallet app (Phantom, Solflare, dsb.)
          </Text>
          <Text className="text-[10px] text-slate-400">Market data by CoinGecko</Text>
        </View>
      </PaycyclePage>
    )
  }

  return (
    <PaycycleDashboard
      address={wallet.account.address}
      signOut={async () => wallet.disconnect()}
      accountLabel={wallet.account.label ?? 'Wallet terhubung'}
    />
  )
}

/* -------------------------------- dashboard ------------------------------- */

function PaycycleDashboard({
  address,
  signOut,
  accountLabel,
}: {
  address: Address | undefined
  signOut: () => void
  accountLabel: string
}) {
  const income = useWalletIncomeEvents(address)
  const { valued, monthValueUsd, isLoading } = useValuedIncome(income.data)
  const price = useGetSimplePrice('solana')
  const rules = loadRules()
  const budget = checkBudget(monthValueUsd, rules.monthlyBudgetUsd)
  const stability = computeStability(valued as ValuedIncomeEvent[], (e) => (e as ValuedIncomeEvent).valueUsd)
  const lastNotifiedRef = useRef<string | null>(null)

  useEffect(() => {
    if (!address || !budget.atRisk || !budget.message) return
    const key = `${new Date().getMonth()}:${new Date().getDate()}`
    if (lastNotifiedRef.current === key) return
    lastNotifiedRef.current = key
    void notifyNow('Paycycle — anggaran terancam', budget.message)
  }, [address, budget.atRisk, budget.message])

  const shortAddress = address ? `${address.toString().slice(0, 4)}…${address.toString().slice(-4)}` : '—'

  return (
    <PaycyclePage>
      <View className="mb-1 mt-2 flex-row items-center justify-between">
        <Wordmark size={22} />
        <Pressable onPress={signOut}>
          <Text className="text-[12px] font-medium text-slate-400">Keluar</Text>
        </Pressable>
      </View>

      <View className="mb-3 flex-row items-center gap-2">
        <LiveDot />
        <Text className="text-[12px] text-slate-500 dark:text-zinc-400">
          {accountLabel} · {shortAddress}
        </Text>
      </View>

      {budget.atRisk ? (
        <View className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 dark:border-red-900 dark:bg-red-950">
          <Text className="text-[13px] font-medium text-red-700 dark:text-red-300">{budget.message}</Text>
        </View>
      ) : null}

      <PaycycleCard title="Pendapatan 30 hari · valuasi saat diterima">
        {isLoading ? (
          <View className="gap-2">
            <Skeleton height={36} width={180} />
            <Skeleton height={6} />
          </View>
        ) : (
          <>
            <Text className="text-[34px] font-bold leading-tight text-slate-900 dark:text-white" style={{ fontVariant: ['tabular-nums'] }}>
              ${monthValueUsd.toFixed(2)}
            </Text>
            <View className="mt-3 gap-1.5">
              <ProgressBar ratio={budget.paceRatio} color={budget.atRisk ? COLORS.danger : COLORS.savings} />
              <Text className="text-[12px] text-slate-500 dark:text-zinc-400">
                {Math.round(budget.paceRatio * 100)}% dari pace anggaran ${rules.monthlyBudgetUsd.toLocaleString('id-ID')}/bulan
              </Text>
            </View>
            <Text className="mt-3 text-[12px] tabular-nums text-slate-400">
              SOL ${price.data?.usd?.toFixed(2) ?? '—'} · Rp {price.data?.idr != null ? Math.round(price.data.idr).toLocaleString('id-ID') : '—'}
            </Text>
          </>
        )}
      </PaycycleCard>

      <PaycycleCard title="Kestabilan pendapatan">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-[28px] font-bold text-slate-900 dark:text-white">{stability.score}</Text>
            <Text className="text-[12px] text-slate-500 dark:text-zinc-400">
              dari 100 · {stability.label.toLowerCase()}
            </Text>
          </View>
          <View className="flex-1 pl-3">
            <Sparkline values={stability.weeklyUsd} />
          </View>
        </View>
        <Text className="mt-1 text-[10px] text-slate-400">Mingguan, 8 minggu terakhir (USD)</Text>
      </PaycycleCard>

      <PaycycleCard title="Alokasi bulan ini">
        <SplitBar
          needs={monthValueUsd * rules.needsPct}
          savings={monthValueUsd * rules.savingsPct}
          tax={monthValueUsd * rules.taxPct}
        />
        <View className="mt-3 gap-2.5">
          <LegendRow
            color={COLORS.needs}
            label={`Kebutuhan · ${rules.needsPct}%`}
            value={(monthValueUsd * rules.needsPct) / 100}
          />
          <LegendRow
            color={COLORS.savings}
            label={`Tabungan · ${rules.savingsPct}%`}
            value={(monthValueUsd * rules.savingsPct) / 100}
          />
          <LegendRow
            color={COLORS.tax}
            label={`Pajak · ${rules.taxPct}%`}
            value={(monthValueUsd * rules.taxPct) / 100}
          />
        </View>
      </PaycycleCard>

      <View className="flex-row gap-3">
        <Link asChild href="./history">
          <Pressable className="flex-1 rounded-xl border border-slate-200 bg-white py-3 dark:border-zinc-700 dark:bg-zinc-900">
            <Text className="text-center text-[14px] font-semibold text-slate-700 dark:text-zinc-200">Riwayat</Text>
          </Pressable>
        </Link>
        <Link asChild href="./allocate">
          <Pressable className="flex-1 rounded-xl bg-slate-900 py-3 dark:bg-emerald-600">
            <Text className="text-center text-[14px] font-semibold text-white">Atur alokasi</Text>
          </Pressable>
        </Link>
      </View>

      <Text className="mb-2 text-center text-[10px] text-slate-300 dark:text-zinc-600">
        Data pasar oleh CoinGecko · Dibangun di Solana
      </Text>
    </PaycyclePage>
  )
}

function LegendRow({ color, label, value }: { color: string; label: string; value: number }) {
  return (
    <View className="flex-row items-center justify-between">
      <View className="flex-row items-center gap-2">
        <View className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
        <Text className="text-[14px] text-slate-600 dark:text-zinc-300">{label}</Text>
      </View>
      <Text className="text-[14px] font-semibold tabular-nums text-slate-900 dark:text-white">
        ${value.toFixed(2)}
      </Text>
    </View>
  )
}
