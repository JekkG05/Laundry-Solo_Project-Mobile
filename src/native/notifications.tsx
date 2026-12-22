
import { useEffect, useRef } from 'react';

import {
  router,
  useRootNavigationState,
} from 'expo-router';

import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';

import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { Platform } from 'react-native';

import { useApp } from '../context';
import { supabase } from '../lib/supabase';

// Konfigurasi notifikasi saat aplikasi aktif
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Meminta izin notifikasi
export async function permission() {
  if (Platform.OS === 'web') throw new Error('Notifikasi perangkat tersedia di aplikasi HP.');
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(
      'laundry',
      {
        name: 'Laundry Solo',
        importance: Notifications.AndroidImportance.HIGH,
      }
    );
  }

  const old = await Notifications.getPermissionsAsync();

  if (old.granted || old.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) {
    return;
  }

  const result =
    await Notifications.requestPermissionsAsync();

  if (!result.granted && result.ios?.status !== Notifications.IosAuthorizationStatus.PROVISIONAL) {
    throw new Error('Izin notifikasi belum diberikan. Aktifkan notifikasi melalui pengaturan HP.');
  }
}

// Membuat notifikasi langsung atau terjadwal
export async function scheduleReminder(
  orderId: string | undefined,
  seconds: number,
  uid: string
) {
  await permission();
  if (!Number.isFinite(seconds) || seconds < 0) throw new Error('Waktu pengingat tidak valid.');
  if (orderId && seconds > 0) await cancelOrderReminders(orderId);

  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'Pengingat Laundry Solo',
      body: 'Periksa cucian dan jadwalmu.',

      data: {
        orderId: orderId || '',
        uid,
        dueAt: Date.now() + seconds * 1000,
      },

      sound: 'default',
    },

    trigger:
      seconds > 0
        ? {
            type:
              Notifications.SchedulableTriggerInputTypes
                .TIME_INTERVAL,

            seconds,
            channelId: 'laundry',
          }
        : Platform.OS === 'android' ? { channelId: 'laundry' } : null,
  });
}

// Membatalkan pengingat berdasarkan ID pesanan
export async function cancelOrderReminders(
  orderId: string
) {
  const all =
    await Notifications.getAllScheduledNotificationsAsync();

  const reminders = all.filter(
    (notification) =>
      notification.content.data?.orderId === orderId
  );

  await Promise.all(
    reminders.map((notification) =>
      Notifications.cancelScheduledNotificationAsync(
        notification.identifier
      )
    )
  );
}

// Mendaftarkan token remote push notification
export function canRegisterPush() {
  return Platform.OS !== 'web' && Constants.executionEnvironment !== 'storeClient' && Device.isDevice && !!(Constants.easConfig?.projectId || process.env.EXPO_PUBLIC_EAS_PROJECT_ID);
}

export async function registerPush(uid: string) {
  if (Constants.executionEnvironment === 'storeClient') {
    throw new Error(
      'Remote push membutuhkan development build, bukan Expo Go.'
    );
  }

  if (!Device.isDevice) {
    throw new Error('Gunakan HP fisik.');
  }

  const projectId =
    Constants.easConfig?.projectId ||
    process.env.EXPO_PUBLIC_EAS_PROJECT_ID;

  if (!projectId) {
    throw new Error(
      'EAS project ID belum dikonfigurasi.'
    );
  }

  await permission();

  // Mendapatkan Expo Push Token
  const token = (
    await Notifications.getExpoPushTokenAsync({
      projectId,
    })
  ).data;

  // Memeriksa token sebelumnya
  const prior = await AsyncStorage.getItem(
    'registered-push-token'
  );

  // Menghapus token lama jika berubah
  if (prior && prior !== token) {
    const { error } = await supabase
      .from('push_tokens')
      .delete()
      .eq('token', prior)
      .eq('user_id', uid);

    if (error) {
      throw error;
    }
  }

  // Menyimpan token ke Supabase
  const { error } = await supabase
    .from('push_tokens')
    .upsert({
      token,
      user_id: uid,
      updated_at: new Date().toISOString(),
    });

  if (error) {
    throw error;
  }

  // Menyimpan token pada perangkat
  await AsyncStorage.setItem(
    'registered-push-token',
    token
  );

  return token;
}

// Membersihkan notifikasi dan token pengguna
export async function listReminders(uid: string) {
  if (Platform.OS === 'web') return [];
  return (await Notifications.getAllScheduledNotificationsAsync())
    .filter(n => n.content.data?.uid === uid);
}

export async function clearNotifications(uid: string) {
  const results = await Promise.allSettled([
    Promise.resolve().then(async () => {
      if (Platform.OS === 'web') return;
      await Notifications.cancelAllScheduledNotificationsAsync();
    }),
    Promise.resolve().then(async () => {
      if (Platform.OS === 'web') return;
      await Notifications.dismissAllNotificationsAsync();
    }),
    Promise.resolve().then(async () => {
      if (Platform.OS !== 'web') await Notifications.clearLastNotificationResponseAsync();
    }),
    Promise.resolve().then(async () => {
      const token = await AsyncStorage.getItem('registered-push-token');
      if (!token) return;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2800);
      try {
        const { error } = await supabase.from('push_tokens').delete()
          .eq('token', token).eq('user_id', uid).abortSignal(controller.signal);
        if (error) throw error;
        await AsyncStorage.removeItem('registered-push-token');
      } finally { clearTimeout(timer); }
    }),
  ]);
  if (results.some(r => r.status === 'rejected')) {
    throw new Error('Sebagian notifikasi belum dapat dibersihkan.');
  }
}

// Mengatur navigasi ketika notifikasi ditekan
export function NotificationRouter() {
  const { session, ready, prefs } = useApp();

  const nav = useRootNavigationState();

  const seen = useRef('');

  const pending =
    useRef<Notifications.NotificationResponse | null>(
      null
    );

  useEffect(() => {
    if (Platform.OS === 'web') return;
    let alive = true;
    if (ready && !session) pending.current = null;

    function dispatch(
      response: Notifications.NotificationResponse
    ) {
      // Pastikan aplikasi dan pengguna sudah siap
      if (
        !alive ||
        !ready ||
        !nav?.key ||
        !session ||
        !prefs.notifications
      ) {
        return;
      }

      const notificationKey =
        response.notification.request.identifier;

      // Mencegah notifikasi diproses dua kali
      if (seen.current === notificationKey) {
        return;
      }

      // Payload notifikasi dapat bernilai undefined
      const data =
        response.notification.request.content.data;

      const orderId = data?.orderId;
      const notificationUserId = data?.uid;

      // Mencegah pengguna membuka notifikasi akun lain
      if (
        notificationUserId &&
        notificationUserId !== session.user.id
      ) {
        pending.current = null;
        seen.current = notificationKey;
        void Notifications.clearLastNotificationResponseAsync().catch(() => {});
        return;
      }

      seen.current = notificationKey;
      pending.current = null;

      void Notifications.clearLastNotificationResponseAsync().catch(() => {});

      // Validasi format UUID pesanan
      const uuidPattern =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

      if (
        typeof orderId === 'string' &&
        uuidPattern.test(orderId)
      ) {
        // Periksa apakah pesanan dapat diakses
        void Promise.resolve(supabase
          .from('laundry_orders')
          .select('id')
          .eq('id', orderId)
          .maybeSingle())
          .then(({ data }) => {
            if (alive && data) {
              router.push({
                pathname: '/order/[id]',
                params: {
                  id: orderId,
                },
              });
            } else if (alive) router.push('/notifications');
          }).catch(() => { if (alive) router.push('/notifications'); });
      } else {
        // Buka halaman notifikasi umum
        router.push('/notifications');
      }
    }

    // Listener ketika pengguna menekan notifikasi
    const subscription =
      Notifications.addNotificationResponseReceivedListener(
        (response) => {
          pending.current = response;
          dispatch(response);
        }
      );

    // Menangani notifikasi yang masih tertunda
    if (pending.current) {
      dispatch(pending.current);
    } else {
      // Menangani notifikasi ketika aplikasi baru dibuka
      void Notifications
        .getLastNotificationResponseAsync()
        .then((response) => {
          if (alive && response) {
            pending.current = response;
            dispatch(response);
          }
        }).catch(() => {});
    }

    // Membersihkan listener untuk mencegah memory leak
    return () => {
      alive = false;
      subscription.remove();
    };
  }, [
    session?.user.id,
    ready,
    prefs.notifications,
    nav?.key,
  ]);

  return null;
}
