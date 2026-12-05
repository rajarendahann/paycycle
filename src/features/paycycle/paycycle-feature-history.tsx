import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { Text, View } from 'react-native'

import { PaycycleBrandHeader, PaycycleCard, PaycyclePage } from './ui/paycycle-ui-card'
import { useWalletIncomeEvents } from './data-access/income'
import { useValuedIncome } from './data-access/valuation'

function fmtDate(sec?: number) {
  if (!sec) return '—'
  return new Date(sec * 1000).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function PaycycleFeatureHistory() {
  const wallet = useMobileWallet()
  const { account } = wallet
  const income = useWalletIncomeEvents(account?.address)
  const { valued, isLoading } = useValuedIncome(income.data)

  if (!account) {
    return (
      <PaycyclePage centered>
        <Text className="text-zinc-500">Connect wallet untuk melihat riwayat pemasukan.</Text>
      </PaycyclePage>
    )
  }

  return (
    <PaycyclePage>
      <PaycycleBrandHeader />
      <Text className="text-lg font-bold">Riwayat pemasukan</Text>
      <Text className="mb-2 text-xs text-zinc-500 dark:text-zinc-400">
        Setiap pemasukan dinilai dengan harga SOL historis CoinGecko pada saat diterima — bukan harga hari ini.
      </Text>
      {isLoading ? <Text className="text-zinc-500">Memuat valuasi historis…</Text> : null}
      {valued.slice(0, 15).map((e) => (
        <PaycycleCard key={e.signature}>
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <View className="h-9 w-9 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900">
                <Text className="text-base">↓</Text>
              </View>
              <View>
                <Text className="font-semibold">+{e.amountSol.toFixed(4)} SOL</Text>
                <Text className="text-xs text-zinc-500 dark:text-zinc-400">{fmtDate(e.blockTime)}</Text>
              </View>
            </View>
            <View className="items-end">
              <Text className="font-bold text-emerald-600 dark:text-emerald-400">
                {e.priceUsdAtReceipt != null ? `+$${e.valueUsd.toFixed(2)}` : '—'}
              </Text>
              <Text className="text-[11px] text-zinc-400">
                {e.priceUsdAtReceipt != null ? `@$${e.priceUsdAtReceipt.toFixed(2)}/SOL saat itu` : 'harga N/A'}
              </Text>
            </View>
          </View>
        </PaycycleCard>
      ))}
      {!isLoading && valued.length === 0 ? (
        <Text className="text-zinc-500">Belum ada pemasukan terdeteksi di wallet ini.</Text>
      ) : null}
      <Text className="mb-2 text-center text-[10px] text-zinc-400">Historical prices by CoinGecko</Text>
    </PaycyclePage>
  )
}
