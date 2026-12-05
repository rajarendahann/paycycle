import { PrivyProvider } from '@privy-io/expo'
import type { PropsWithChildren, ReactNode } from 'react'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { AppIdentity } from '@wallet-ui/react-native-kit'
import { MobileWalletProvider } from '@wallet-ui/react-native-kit'
import { HeroUINativeProvider } from 'heroui-native/provider'
import { View } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'

import { ClusterProvider, useAppCluster } from '@/features/cluster/data-access/cluster-provider'
import { createClusterProps } from '@/features/cluster/data-access/create-cluster-props'
import { ShellUiThemeStatusBar } from '@/features/shell/ui/shell-ui-theme-status-bar'

const identity: AppIdentity = { name: 'PAYCYCLE', uri: 'paycycle://paycycle' }
const queryClient = new QueryClient()
const clusterConfig = createClusterProps()

const privyAppId = process.env.EXPO_PUBLIC_PRIVY_APP_ID as string | undefined
const privyClientId = process.env.EXPO_PUBLIC_PRIVY_CLIENT_ID as string | undefined

/** True when Privy (login dengan Gmail) is configured. */
export const isPrivyConfigured = Boolean(privyAppId && privyClientId)

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <HeroUINativeProvider config={{ devInfo: { stylingPrinciples: false } }}>
        <QueryClientProvider client={queryClient}>
          {isPrivyConfigured ? (
            <PrivyProvider appId={privyAppId as string} clientId={privyClientId as string}>
              <ClusterProvider store={clusterConfig.store}>
                <AppWalletProviders>{children}</AppWalletProviders>
              </ClusterProvider>
            </PrivyProvider>
          ) : (
            <ClusterProvider store={clusterConfig.store}>
              <AppWalletProviders>{children}</AppWalletProviders>
            </ClusterProvider>
          )}
        </QueryClientProvider>
      </HeroUINativeProvider>
    </GestureHandlerRootView>
  )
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
