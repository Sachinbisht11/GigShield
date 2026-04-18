import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// =========================
// 🔔 HANDLE NOTIFICATIONS
// =========================
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,     // still needed
    shouldPlaySound: true,
    shouldSetBadge: false,

    // ✅ NEW REQUIRED FIELDS
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});
// =========================
// 🔐 REQUEST PERMISSION
// =========================
export const requestNotificationPermission = async () => {
  const { status } = await Notifications.requestPermissionsAsync();

  if (status !== 'granted') {
    console.log('Notification permission denied');
    return false;
  }

  // Android channel setup
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: 4, // 👈 FIX: use number instead of enum
      sound: 'default',
    });
  }

  return true;
};

// =========================
// 🔔 SEND NOTIFICATION
// =========================
export const sendLocalNotification = async (title: string, body: string) => {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
      },
      trigger: null as any, // 👈 FIX: type workaround
    });
  } catch (error) {
    console.log('Notification error:', error);
  }
};