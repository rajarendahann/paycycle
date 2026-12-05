/**
 * Privy embedded Solana wallet (login dengan Gmail).
 * Two ways to get a wallet address in PAYCYCLE:
 *  - MWA: connect an installed wallet app (original flow)
 *  - Privy: Google login creates an embedded Solana wallet in-app (no wallet app needed)
 */
import { useEmbeddedSolanaWallet, useLoginWithOAuth, usePrivy } from '@privy-io/expo'
import { useMutation } from '@tanstack/react-query'

import { isPrivyConfigured } from '@/features/core/data-access/app-providers'

export function usePrivyAddress(): string | undefined {
  const state = useEmbeddedSolanaWallet()
  if (state.status === 'connected') {
    // wallets[0].address is the recommended source; fall back to publicKey
    const wallets = (state as { wallets?: { address: string }[] }).wallets
    if (wallets && wallets.length > 0) return wallets[0].address
    return (state as { publicKey?: string }).publicKey
  }
  return undefined
}

export function usePrivyLoginGoogle() {
  const { login, state } = useLoginWithOAuth()
  const { user } = usePrivy()

  const mutation = useMutation({
    mutationFn: async () => {
      await login({ provider: 'google' })
    },
  })

  return {
    loginWithGoogle: mutation.mutate,
    isLoggingIn: mutation.isPending || state.status === 'loading',
    error: (mutation.error as Error | null)?.message ?? null,
    isLoggedIn: Boolean(user),
  }
}
