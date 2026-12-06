import { PrivyProvider } from '@privy-io/expo'
import React from 'react'
import type { PropsWithChildren, ReactNode } from 'react'
import { View } from 'react-native'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { AppIdentity } from '@wallet-ui/react-native-kit'
import { MobileWalletProvider } from '@wallet-ui/react-native-kit'
import { HeroUINativeProvider } from 'heroui-native/provider'
import { GestureHandlerRootView } from 'react-native-gesture-handler'

import { ClusterProvider, useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { createClusterProps } from '@/features/cluster/data-access/create-cluster-props'
import { ShellUiThemeStatusBar } from '@/features/shell/ui/shell-ui-theme-status-bar'

const identity: AppIdentity = { name: 'PAYCYCLE', uri: 'paycycle://paycycle' }
const queryClient = new QueryClient()
const clusterConfig = createClusterProps()

const privyAppId = (process.env.EXPO_PUBLIC_PRIVY_APP_ID as string | undefined) ?? 'cmxanuiyu02si0hjqvbzt3j12'
const privyClientId = process.env.EXPO_PUBLIC_PRIVY_CLIENT_ID as string | undefined

/** True when Privy (login dengan email) is configured. */
export const isPrivyConfigured = Boolean(privyAppId)

/**
 * Guards Privy init: if anything in the Privy provider throws, the app still
 * runs with MWA-only (wallet app) instead of crashing on launch.
 */
export const PrivyFailedContext = React.createContext(false)

class AuthBoundary extends React.Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (this.state.failed) {
      return <PrivyFailedContext.Provider value={true}>{this.props.children}</PrivyFailedContext.Provider>
    }
    return this.props.children
  }
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <HeroUINativeProvider config={{ devInfo: { stylingPrinciples: false } }}>
        <QueryClientProvider client={queryClient}>
          <AuthBoundary>
            <PrivyLayer>
              <ClusterProvider store={clusterConfig.store}>
                <AppWalletProviders>{children}</AppWalletProviders>
              </ClusterProvider>
            </PrivyLayer>
          </AuthBoundary>
        </QueryClientProvider>
      </HeroUINativeProvider>
    </GestureHandlerRootView>
  )
}

function PrivyLayer({ children }: PropsWithChildren) {
  if (!isPrivyConfigured) return <>{children}</>
  try {
    return <PrivyProvider appId={privyAppId} clientId={privyClientId}>{children}</PrivyProvider>
  } catch {
    return <>{children}</>
  }
}

function AppWalletProviders({ children }: PropsWithChildren) {
  const { cluster } = useAppCluster()

  return (
    <MobileWalletProvider cluster={cluster} identity={identity}>
      <View className="flex-1 bg-white dark:bg-black">
        {children}
        <ShellUiThemeStatusBar />
      </View>
    </MobileWalletProvider>
  )
}
