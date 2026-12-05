import { Stack } from 'expo-router'

export default function PaycycleLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="history" />
      <Stack.Screen name="allocate" />
    </Stack>
  )
}
