
import 'react-native-url-polyfill/auto';

import {
  createClient,
  processLock,
} from '@supabase/supabase-js';

import * as SecureStore from 'expo-secure-store';

import { AppState } from 'react-native';

// Konfigurasi Supabase
const url =
  process.env.EXPO_PUBLIC_SUPABASE_URL
    ?.trim()
    .replace(/\/$/, '') || '';

const key =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
    ?.trim() || '';

// Validasi konfigurasi
export const configured =
  /^https:\/\/[a-z0-9.-]+$/i.test(url) && !!key;

export const baseUrl = url;
export const publicKey = key;

// Konfigurasi penyimpanan sesi
const options = {
  keychainService: 'laundry-solo-session',
};

type StorageManifest = {
  prefix: string;
  count: number;
};

// Penyimpanan sesi menggunakan SecureStore
const storage = {
  async getItem(k: string): Promise<string | null> {
    const manifest = await SecureStore.getItemAsync(
      k + '.manifest',
      options
    );

    if (!manifest) {
      return null;
    }

    const { prefix, count } =
      JSON.parse(manifest) as StorageManifest;

    let value = '';

    for (let i = 0; i < count; i++) {
      const part = await SecureStore.getItemAsync(
        prefix + '.' + i,
        options
      );

      if (part === null) {
        return null;
      }

      value += part;
    }

    return value;
  },

  async setItem(
    k: string,
    value: string
  ): Promise<void> {
    const old = await SecureStore.getItemAsync(
      k + '.manifest',
      options
    );

    const prefix =
      k +
      '.' +
      Date.now() +
      '.' +
      Math.random().toString(36).slice(2);

    // Membagi data sesi menjadi bagian kecil
    const parts =
      value.match(/[\s\S]{1,400}/g) || [''];

    for (let i = 0; i < parts.length; i++) {
      await SecureStore.setItemAsync(
        prefix + '.' + i,
        parts[i],
        options
      );
    }

    // Simpan manifest setelah semua bagian tersimpan
    await SecureStore.setItemAsync(
      k + '.manifest',
      JSON.stringify({
        prefix,
        count: parts.length,
      }),
      options
    );

    // Hapus bagian sesi lama
    if (old) {
      const previous =
        JSON.parse(old) as StorageManifest;

      for (let i = 0; i < previous.count; i++) {
        await SecureStore.deleteItemAsync(
          previous.prefix + '.' + i,
          options
        );
      }
    }
  },

  async removeItem(k: string): Promise<void> {
    const old = await SecureStore.getItemAsync(
      k + '.manifest',
      options
    );

    await SecureStore.deleteItemAsync(
      k + '.manifest',
      options
    );

    if (old) {
      const previous =
        JSON.parse(old) as StorageManifest;

      for (let i = 0; i < previous.count; i++) {
        await SecureStore.deleteItemAsync(
          previous.prefix + '.' + i,
          options
        );
      }
    }
  },
};

// Inisialisasi Supabase Client
export const supabase = createClient(
  configured
    ? url
    : 'https://unconfigured.invalid',

  configured
    ? key
    : 'unconfigured',

  {
    auth: {
      storage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
      lock: processLock,
    },
  }
);

// Pengelolaan authentication lifecycle
export function authLifecycle() {
  const update = (
    state: string | null | undefined
  ) => {
    if (state === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  };

  // Memeriksa kondisi awal aplikasi
  update(AppState.currentState);

  // Memantau perubahan kondisi aplikasi
  return AppState.addEventListener(
    'change',
    update
  );
}
