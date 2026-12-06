/**
 * Privy email-OTP login (kode 6 digit dikirim ke Gmail) → embedded Solana wallet.
 * Alternative wallet source: MWA connect (wallet app terinstall di Android).
 */
import { useEmbeddedSolanaWallet, useLoginWithEmail, usePrivy } from '@privy-io/expo'

export function usePrivyAddress(): string | undefined {
  const state = useEmbeddedSolanaWallet()
  if (state.status === 'connected') {
    const wallets = (state as { wallets?: { address: string }[] }).wallets
    if (wallets && wallets.length > 0) return wallets[0].address
    return (state as { publicKey?: string }).publicKey
  }
  return undefined
}

export function usePrivyEmailLogin() {
  const { sendCode, loginWithCode, state } = useLoginWithEmail()
  const { user, logout } = usePrivy()

  const accounts = (user as { linked_accounts?: { type: string; address?: string }[] } | undefined)?.linked_accounts
  const emailAccount = accounts?.find((a) => a.type === 'email')

  return {
    sendCode: async (email: string) => sendCode({ email }),
    submitCode: async (email: string, code: string) => loginWithCode({ email, code }),
    flowState: state.status,
    userEmail: emailAccount?.address,
    isLoggedIn: Boolean(user),
    logout,
  }
}
