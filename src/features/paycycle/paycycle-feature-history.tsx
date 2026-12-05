import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { Text, View } from 'react-native'

import { PaycycleCard, PaycyclePage } from './ui/paycycle-ui-card'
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
      <Text className="text-lg font-bold">Pemasukan wallet</Text>
      <Text className="mb-2 text-xs text-zinc-500 dark:text-zinc-400">
        Nilai dihitung dengan harga SOL historis CoinGecko saat pemasukan diterima.
      </Text>
      {isLoading ? <Text>Memuat valuasi historis…</Text> : null}
      {valued.map((e) => (
        <PaycycleCard key={e.signature}>
          <View className="flex-row justify-between">
            <View>
              <Text className="font-semibold">+{e.amountSol.toFixed(4)} SOL</Text>
              <Text className="text-xs text-zinc-500 dark:text-zinc-400">{fmtDate(e.blockTime)}</Text>
            </View>
            <View className="items-end">
              <Text className="font-semibold">
                {e.priceUsdAtReceipt != null ? `$${e.valueUsd.toFixed(2)}` : '—'}
              </Text>
              <Text className="text-xs text-zinc-500 dark:text-zinc-400">
                {e.priceUsdAtReceipt != null ? `@$${e.priceUsdAtReceipt.toFixed(2)}/SOL` : 'harga N/A'}
              </Text>
            </View>
          </View>
        </PaycycleCard>
      ))}
      {!isLoading && valued.length === 0 ? (
        <Text className="text-zinc-500">Belum ada pemasukan terdeteksi di wallet ini.</Text>
      ) : null}
      <Text className="text-center text-[10px] text-zinc-400">Historical prices by CoinGecko</Text>
    </PaycyclePage>
  )
}
