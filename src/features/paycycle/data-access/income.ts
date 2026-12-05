/**
 * Income detection: turn raw wallet transaction history into "income events".
 * An income event = a confirmed transaction where the wallet's SOL balance
 * increased (incoming transfer, excluding fees paid).
 */
import type { Address } from '@solana/kit'
import { useQuery } from '@tanstack/react-query'

import { useAppCluster } from '@/features/cluster/data-access/cluster-provider'

export interface IncomeEvent {
  signature: string
  blockTime: number | undefined // seconds
  lamportsIn: number // net SOL received (lamports), > 0
}

interface RpcTransaction {
  blockTime?: number
  meta?: {
    preBalances: number[]
    postBalances: number[]
    fee: number
    err: unknown
  } | null
}

export async function fetchIncomeEvents(
  rpcUrl: string,
  address: Address,
  limit = 50,
): Promise<IncomeEvent[]> {
  const sigsRes = await fetch(rpcUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'getSignaturesForAddress',
      params: [address, { limit }],
    }),
  })
  const sigs = (await sigsRes.json())?.result as
    | { signature: string; blockTime?: number; err: unknown }[]
    | undefined
  if (!sigs) return []

  const events: IncomeEvent[] = []
  for (const s of sigs) {
    if (s.err) continue
    try {
      const txRes = await fetch(rpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'getTransaction',
          params: [s.signature, { encoding: 'json', maxSupportedTransactionVersion: 0 }],
        }),
      })
      const tx = (await txRes.json())?.result as RpcTransaction | undefined | null
      if (!tx?.meta || tx.meta.err) continue
      const idx = tx.meta.postBalances.findIndex((_, i) => i === 0) // fee payer = index 0 convention; scan all below
      void idx
      // The wallet is account index 0 in most user-initiated transfers; find any
      // positive delta and record it against the wallet address index.
      // We locate the wallet index by fetching accountKeys — for json encoding
      // the top-level `transaction.message.accountKeys` is available.
      const txFull = tx as unknown as { transaction?: { message?: { accountKeys?: { pubkey: string }[] } } }
      const keys = txFull.transaction?.message?.accountKeys ?? []
      const walletIndex = keys.findIndex((k) => k.pubkey === address.toString())
      if (walletIndex < 0) continue
      const delta = tx.meta.postBalances[walletIndex] - tx.meta.preBalances[walletIndex]
      if (delta > 0) {
        events.push({ signature: s.signature, blockTime: s.blockTime ?? tx.blockTime, lamportsIn: delta })
      }
    } catch {
      // skip failures for individual txs
    }
  }
  return events.sort((a, b) => (b.blockTime ?? 0) - (a.blockTime ?? 0))
}

export function useWalletIncomeEvents(address: Address | undefined) {
  const { cluster } = useAppCluster()
  return useQuery({
    queryKey: ['paycycle-income-events', cluster.id, cluster.url, address?.toString()],
    enabled: !!address,
    queryFn: () => fetchIncomeEvents(cluster.url, address as Address),
    staleTime: 60_000,
  })
}
