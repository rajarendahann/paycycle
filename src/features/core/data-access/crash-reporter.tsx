/**
 * CrashReporter: captures fatal JS errors on the device, persists them, and
 * shows them on the next launch — so a launch crash is diagnosable from the
 * phone screen alone (no emulator, no logcat app needed).
 */
import React from 'react'
import { createMMKV } from 'react-native-mmkv'
import type { MMKV } from 'react-native-mmkv'
import { Pressable, ScrollView, Text, View } from 'react-native'

const storage: MMKV = createMMKV({ id: 'paycycle-crash' })

export function installGlobalErrorHandler() {
  const prev = (global as any).ErrorUtils?.getGlobalHandler?.()
  ;(global as any).ErrorUtils?.setGlobalHandler?.((error: any, isFatal: boolean) => {
    try {
      const message = `${isFatal ? 'FATAL' : 'ERROR'}: ${error?.message ?? String(error)}\n\n${error?.stack ?? '(no stack)'}`
      storage.set('last-crash', message.slice(0, 8000))
    } catch {
      // ignore — we are already crashing
    }
    prev?.(error, isFatal)
  })
}

export function CrashReporter() {
  const [crash, setCrash] = React.useState<string | null>(() => storage.getString('last-crash') ?? null)

  if (!crash) return null

  return (
    <View style={{ position: 'absolute', inset: 0, zIndex: 9999, backgroundColor: '#7F1D1D', padding: 16, paddingTop: 48 }}>
      <Text style={{ color: '#FECACA', fontWeight: '700', fontSize: 15, marginBottom: 8 }}>
        Paycycle error (last crash) — screenshot this and send it to support
      </Text>
      <ScrollView style={{ flex: 1 }}>
        <Text style={{ color: '#FFF', fontFamily: 'monospace', fontSize: 11 }}>{crash}</Text>
      </ScrollView>
      <Pressable
        onPress={() => {
          storage.remove('last-crash')
          setCrash(null)
        }}
        style={{ backgroundColor: '#FEE2E2', borderRadius: 8, padding: 12, alignItems: 'center', marginTop: 12 }}
      >
        <Text style={{ color: '#7F1D1D', fontWeight: '700' }}>Tutup</Text>
      </Pressable>
    </View>
  )
}
