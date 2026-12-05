/**
 * Budget-threat notifications (expo-notifications).
 * Called when the dashboard detects the monthly budget is behind pace.
 */
import * as Notifications from 'expo-notifications'

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
})

export async function ensureNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync()
  if (current.granted) return true
  const req = await Notifications.requestPermissionsAsync()
  return req.granted
}

/** Fire an immediate local notification (budget threat / income detected). */
export async function notifyNow(title: string, body: string) {
  const ok = await ensureNotificationPermission()
  if (!ok) return false
  await Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: null, // immediately
  })
  return true
}
