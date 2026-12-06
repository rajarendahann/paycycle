import React, { useContext } from 'react'
import type { ReactNode } from 'react'
import { usePrivy } from '@privy-io/expo'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { Text, View } from 'react-native'

import { COLORS, PaycycleCard, PaycycleLogo, PaycyclePage, Skeleton, Wordmark } from './ui/paycycle-ui-card'
import { useWalletIncomeEvents } from './data-access/income'
import { useValuedIncome } from './data-access/valuation'
import { isPrivyConfigured, PrivyFailedContext } from '@/features/core/data-access/app-providers'
import { usePrivyAddress } from './data-access/privy'
import type { Address } from '@solana/kit'

function fmtDate(sec?: number) {
  if (!sec) return '—'
  return new Date(sec * 1000).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
}

export function PaycycleFeatureHistory() {
  if (isPrivyConfigured) return <PrivyHistory />
  return <MwaHistory />
}

function PrivyHistoryInner() {
  const { user } = usePrivy()
  const address = usePrivyAddress()
  return <HistoryContent address={address ? (address as Address) : undefined} signedIn={Boolean(user)} />
}

class PrivyHistoryGate extends React.Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (this.state.failed) return <MwaHistory />
    return this.props.children
  }
}

function PrivyHistory() {
  const privyFailed = useContext(PrivyFailedContext)
  if (privyFailed) return <MwaHistory />
  return (
    <PrivyHistoryGate>
      <PrivyHistoryInner />
    </PrivyHistoryGate>
  )
}

function MwaHistory() {
  const wallet = useMobileWallet()
  return <HistoryContent address={wallet.account?.address} signedIn={Boolean(wallet.account)} />
}

function HistoryContent({ address, signedIn }: { address: Address | undefined; signedIn: boolean }) {
  const income = useWalletIncomeEvents(address)
  const { valued, isLoading } = useValuedIncome(income.data)

  return (
    <PaycyclePage>
      <View className="mb-1 mt-2 flex-row items-center gap-2.5">
        <PaycycleLogo size={30} />
        <Wordmark size={20} />
      </View>

      <Text className="text-[22px] font-bold text-slate-900 dark:text-white">Pemasukan</Text>
      <Text className="mb-4 text-[14px] leading-5 text-slate-500 dark:text-zinc-400">
        Dinilai dengan harga SOL saat diterima — bukan harga hari ini.
      </Text>

      {!signedIn || !address ? (
        <Text className="text-[14px] text-slate-400">Masuk dulu untuk melihat riwayat.</Text>
      ) : isLoading ? (
        <View className="gap-3">
          <Skeleton height={64} />
          <Skeleton height={64} />
          <Skeleton height={64} />
        </View>
      ) : (
        <>
          {valued.slice(0, 15).map((e, i) => (
            <View
              key={e.signature}
              className="flex-row items-center justify-between border-b border-slate-100 py-3 dark:border-zinc-800"
              style={i === 0 ? { borderTopWidth: 1, borderTopColor: '#f1f5f9' } : null}
            >
              <View className="flex-row items-center gap-3">
                <View className="h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950">
                  <Text className="text-[15px] font-bold text-emerald-600 dark:text-emerald-400">↓</Text>
                </View>
                <View>
                  <Text className="text-[15px] font-semibold tabular-nums text-slate-900 dark:text-white">
                    +{e.amountSol.toFixed(4)} SOL
                  </Text>
                  <Text className="text-[12px] text-slate-400">{fmtDate(e.blockTime)}</Text>
                </View>
              </View>
              <View className="items-end">
                <Text className="text-[15px] font-semibold tabular-nums text-slate-900 dark:text-white">
                  {e.priceUsdAtReceipt != null ? `$${e.valueUsd.toFixed(2)}` : '—'}
                </Text>
                <Text className="text-[11px] tabular-nums text-slate-400">
                  {e.priceUsdAtReceipt != null ? `@$${e.priceUsdAtReceipt.toFixed(2)} saat itu` : 'harga N/A'}
                </Text>
              </View>
            </View>
          ))}
          {!isLoading && valued.length === 0 ? (
            <Text className="text-[14px] text-slate-400">
              Belum ada pemasukan. Kirim SOL ke wallet ini dan daftar akan terisi.
            </Text>
          ) : null}
        </>
      )}
      <Text className="mb-2 text-center text-[10px] text-slate-300 dark:text-zinc-600">
        Harga historis oleh CoinGecko
      </Text>
    </PaycyclePage>
  )
}
