import type { OpenMeteoResponse, SoloWeather } from "../types/weather";
import { delay } from "../utils/delay";

/**
 * Open-Meteo adalah API eksternal gratis yang mengembalikan JSON.
 * Koordinat di bawah adalah titik tetap Kota Surakarta/Solo,
 * BUKAN lokasi pengguna yang diambil dari perangkat.
 */
export const SOLO_WEATHER_API =
  "https://api.open-meteo.com/v1/forecast" +
  "?latitude=-7.5755&longitude=110.8243" +
  "&current=temperature_2m,relative_humidity_2m,precipitation,weather_code" +
  "&timezone=Asia%2FJakarta";

/**
 * Custom asynchronous function untuk latihan Promise.
 * - resolve(): simulasi koneksi berhasil
 * - reject(): simulasi koneksi gagal, untuk tombol uji error
 * Tidak mengubah hasil API atau membuat data cuaca palsu.
 */
export function simulateConnection(shouldFail = false): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) {
        reject(new Error("SIMULASI: Koneksi sengaja digagalkan untuk demo reject()."));
      } else {
        resolve();
      }
    }, 650);
  });
}

/** Mengubah kode cuaca WMO menjadi label untuk tampilan. */
export function describeWeather(code: number): string {
  if (code === 0) return "Cerah";
  if ([1, 2, 3].includes(code)) return "Cerah berawan / berawan";
  if ([45, 48].includes(code)) return "Berkabut";
  if ([51, 53, 55, 56, 57].includes(code)) return "Gerimis";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Hujan";
  if ([95, 96, 99].includes(code)) return "Badai petir";
  return "Kondisi cuaca lainnya";
}

/**
 * GET data eksternal dengan pre-built async function fetch().
 * async/await dipakai agar kode mudah dibaca.
 * Interface menjaga bentuk data JSON yang diolah dengan TypeScript.
 */
export async function fetchSoloWeather(
  simulateError = false,
): Promise<SoloWeather> {
  await simulateConnection(simulateError);
  const response = await fetch(SOLO_WEATHER_API, {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`API gagal merespons (HTTP ${response.status}).`);
  }

  const payload = (await response.json()) as OpenMeteoResponse;
  const current = payload?.current;
  if (
    !current ||
    typeof current.temperature_2m !== "number" ||
    typeof current.relative_humidity_2m !== "number" ||
    typeof current.precipitation !== "number" ||
    typeof current.weather_code !== "number" ||
    typeof current.time !== "string"
  ) {
    throw new Error("Format JSON API tidak sesuai interface data cuaca.");
  }

  return {
    city: "Solo (Surakarta)",
    observedAt: current.time,
    temperatureC: current.temperature_2m,
    humidityPercent: current.relative_humidity_2m,
    precipitationMm: current.precipitation,
    weatherCode: current.weather_code,
    description: describeWeather(current.weather_code),
  };
}

/** Contoh tambahan custom async function, bisa dijelaskan saat demo. */
export async function waitForDemo(milliseconds: number): Promise<string> {
  await delay(milliseconds);
  return `Jeda ${milliseconds} ms selesai`;
}
