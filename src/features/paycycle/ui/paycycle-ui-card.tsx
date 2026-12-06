import React, { useEffect, useRef, useState } from 'react'
import { View } from 'react-native'
import type { PropsWithChildren } from 'react'
import { Text, ActivityIndicator } from 'react-native'
import Svg, { Circle, Path, Polyline } from 'react-native-svg'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'

/** Cycle mark: circle broken into an arrow — income in, plan out. */
export function PaycycleLogo({ size = 44, color = '#0F172A' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Circle cx={24} cy={24} r={16} stroke={color} strokeWidth={4} fill="none" strokeDasharray="80 20" strokeLinecap="round" />
      <Path d="M33 12 l9 -2 l-3 9 z" fill={color} />
    </Svg>
  )
}

export function Wordmark({ size = 26, light = false }: { size?: number; light?: boolean }) {
  return (
    <View className="flex-row items-baseline">
      <Text
        className={`font-extrabold tracking-tight ${light ? 'text-white' : 'text-slate-900 dark:text-white'}`}
        style={{ fontSize: size, letterSpacing: -0.5 }}
      >
        Pay
      </Text>
      <Text style={{ fontSize: size, letterSpacing: -0.5, color: '#059669' }} className="font-extrabold">
        cycle
      </Text>
    </View>
  )
}

export function PaycycleCard({ title, children, centered }: PropsWithChildren<{ title?: string; centered?: boolean }>) {
  return (
    <View
      className="rounded-2xl bg-white p-4 dark:bg-zinc-900"
      style={{
        borderWidth: 1,
        borderColor: '#e2e8f0',
        shadowColor: '#0f172a',
        shadowOpacity: 0.05,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
        elevation: 1,
      }}
    >
      {title ? (
        <Text className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-zinc-500">
          {title}
        </Text>
      ) : null}
      {children}
    </View>
  )
}

export function PaycyclePage({ children, centered }: PropsWithChildren<{ centered?: boolean }>) {
  return <ShellUiPage centered={centered}>{children}</ShellUiPage>
}

/** Skeleton shimmer block (static, tasteful). */
export function Skeleton({ height = 16, width }: { height?: number; width?: string | number }) {
  return (
    <View
      className="rounded-md bg-slate-100 dark:bg-zinc-800"
      style={{ height, width: width ?? '100%', opacity: 0.8 }}
    />
  )
}

/** Primary button — solid emerald, pressed handled by caller. */
export function PrimaryButton({
  label,
  onPress,
  disabled,
  loading,
}: {
  label: string
  onPress: () => void
  disabled?: boolean
  loading?: boolean
}) {
  return (
    <PressableShim onPress={onPress} disabled={disabled || loading} className="rounded-xl bg-emerald-600 px-5 py-3.5">
      {loading ? (
        <ActivityIndicator color="#ffffff" />
      ) : (
        <Text className="text-center text-[15px] font-semibold text-white">{label}</Text>
      )}
    </PressableShim>
  )
}

/** Secondary/outline button. */
export function SecondaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string
  onPress: () => void
  disabled?: boolean
}) {
  return (
    <PressableShim
      onPress={onPress}
      disabled={disabled}
      className="rounded-xl border border-slate-200 bg-white px-5 py-3.5 dark:border-zinc-700 dark:bg-zinc-900"
    >
      <Text className="text-center text-[15px] font-semibold text-slate-700 dark:text-zinc-200">{label}</Text>
    </PressableShim>
  )
}

import { Pressable } from 'react-native'

function PressableShim({
  onPress,
  disabled,
  className,
  children,
}: PropsWithChildren<{ onPress: () => void; disabled?: boolean; className?: string }>) {
  const [pressed, setPressed] = useState(false)
  return (
    <Pressable
      className={className}
      disabled={disabled}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      onPress={onPress}
      style={{ opacity: pressed ? 0.85 : 1 }}
    >
      {children}
    </Pressable>
  )
}

/** Horizontal progress bar, 0..1. */
export function ProgressBar({ ratio, color = '#059669', height = 6 }: { ratio: number; color?: string; height?: number }) {
  return (
    <View className="w-full overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800" style={{ height }}>
      <View className="rounded-full" style={{ width: `${Math.max(0, Math.min(1, ratio)) * 100}%`, height, backgroundColor: color }} />
    </View>
  )
}

/** Sparkline (SVG polyline) for 8 weekly values. */
export function Sparkline({ values, width = 280, height = 56 }: { values: number[]; width?: number; height?: number }) {
  const max = Math.max(...values, 0.0001)
  const stepX = width / Math.max(values.length - 1, 1)
  const pts = values.map((v, i) => `${i * stepX},${height - (v / max) * (height - 6) - 3}`).join(' ')
  const lastX = (values.length - 1) * stepX
  const lastY = height - (values[values.length - 1] / max) * (height - 6) - 3
  return (
    <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
      <Polyline points={pts} fill="none" stroke="#059669" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      {values[values.length - 1] > 0 ? <Circle cx={lastX} cy={lastY} r={3.5} fill="#059669" /> : null}
    </Svg>
  )
}

/** Stacked allocation split bar (needs / savings / tax). */
export function SplitBar({ needs, savings, tax }: { needs: number; savings: number; tax: number }) {
  const total = Math.max(needs + savings + tax, 0.0001)
  const c = { needs: '#d97706', savings: '#059669', tax: '#4f46e5' }
  return (
    <View className="h-2.5 w-full flex-row overflow-hidden rounded-full">
      <View style={{ flex: needs / total, backgroundColor: c.needs }} />
      <View style={{ flex: savings / total, backgroundColor: c.savings }} />
      <View style={{ flex: tax / total, backgroundColor: c.tax }} />
    </View>
  )
}

export const COLORS = { needs: '#d97706', savings: '#059669', tax: '#4f46e5', danger: '#dc2626' }

/** Small pulsing dot for "live" indicators. */
export function LiveDot() {
  const [on, setOn] = useState(true)
  const ref = useRef<ReturnType<typeof setInterval> | null>(null)
  useEffect(() => {
    ref.current = setInterval(() => setOn((v) => !v), 900)
    return () => {
      if (ref.current) clearInterval(ref.current)
    }
  }, [])
  return (
    <View className="h-2 w-2 rounded-full" style={{ backgroundColor: on ? '#059669' : '#a7f3d0' }} />
  )
}
