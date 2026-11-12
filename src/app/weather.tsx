import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import type { SoloWeather } from "../types/weather";
import { fetchSoloWeather, SOLO_WEATHER_API } from "../services/weatherService";
import { styles } from "../constants/styles";

type RequestStatus = "loading" | "success" | "error";

export default function WeatherScreen() {
  const [weather, setWeather] = useState<SoloWeather | null>(null);
  const [status, setStatus] = useState<RequestStatus>("loading");
  const [error, setError] = useState<string>("");

  /** .then() menerima hasil Promise jika berhasil; .catch() menangani reject/error. */
  const loadWeather = useCallback((forceFailure = false) => {
    setStatus("loading");
    setError("");
    setWeather(null);

    fetchSoloWeather(forceFailure)
      .then((result: SoloWeather) => {
        setWeather(result);
        setStatus("success");
        console.log("[Modul 3] .then(): data cuaca diterima:", result);
      })
      .catch((reason: unknown) => {
        const message = reason instanceof Error ? reason.message : "Terjadi kesalahan.";
        setError(message);
        setStatus("error");
        console.log("[Modul 3] .catch():", message);
      })
      .finally(() => {
        console.log("[Modul 3] .finally(): permintaan selesai.");
      });
  }, []);

  // Ketika halaman dibuka, ambil data dari server secara asynchronous.
  useEffect(() => {
    loadWeather(false);
  }, [loadWeather]);

  return (
    <ScrollView
      style={{ backgroundColor: "#e0f2fe" }}
      contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
    >
      <Text style={styles.eyebrow}>DEMO MODUL 3 • ASYNCHRONOUS & API</Text>
      <Text style={styles.header}>Cuaca Kota Solo</Text>
      <Text style={styles.intro}>
        Data cuaca diambil langsung menggunakan GET request dari Open-Meteo.
        Ini informasi tambahan untuk perencanaan laundry, bukan penentu waktu selesai pesanan.
      </Text>

      <View style={styles.card}>
        <Text style={styles.serviceName}>Hasil API Eksternal</Text>
        {status === "loading" ? (
          <View style={{ alignItems: "center", paddingVertical: 26, gap: 12 }}>
            <ActivityIndicator size="large" color="#0f766e" />
            <Text style={styles.detailText}>Sedang mengambil data dari server...</Text>
          </View>
        ) : status === "error" ? (
          <View style={{ paddingVertical: 14, gap: 8 }}>
            <Text style={{ fontSize: 28 }}>⚠️</Text>
            <Text style={{ color: "#b91c1c", fontWeight: "700" }}>Permintaan gagal</Text>
            <Text style={styles.detailText}>{error}</Text>
            <Text style={styles.note}>
              Jika ini hasil tombol Simulasi Gagal, pesan tersebut sengaja dibuat
              untuk menunjukkan reject() dan .catch().
            </Text>
          </View>
        ) : weather ? (
          <View style={{ gap: 10, paddingTop: 12 }}>
            <Text style={{ fontSize: 14, color: "#64748b" }}>
              Lokasi: {weather.city}
            </Text>
            <Text style={{ fontSize: 36, fontWeight: "800", color: "#0f766e" }}>
              {weather.temperatureC.toFixed(1)}°C
            </Text>
            <Text style={styles.serviceName}>{weather.description}</Text>
            <View style={{ borderTopColor: "#dbeafe", borderTopWidth: 1, marginVertical: 4 }} />
            <Text style={styles.detailText}>Kelembapan: {weather.humidityPercent}%</Text>
            <Text style={styles.detailText}>Presipitasi: {weather.precipitationMm} mm</Text>
            <Text style={styles.duration}>Waktu data: {weather.observedAt.replace("T", " ")} WIB</Text>
            <Text style={styles.note}>Sumber: Open-Meteo Weather Forecast API</Text>
          </View>
        ) : (
          <Text style={styles.detailText}>Data belum tersedia.</Text>
        )}
      </View>

      <Pressable
        accessibilityRole="button"
        style={styles.primaryButton}
        disabled={status === "loading"}
        onPress={() => loadWeather(false)}
      >
        <Text style={styles.primaryButtonText}>↻ Ambil Data Asli Lagi</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        style={styles.secondaryButton}
        disabled={status === "loading"}
        onPress={() => loadWeather(true)}
      >
        <Text style={styles.secondaryButtonText}>⚠ Simulasi Gagal (reject)</Text>
      </Pressable>

      <View style={styles.card}>
        <Text style={styles.serviceName}>Bagian kode yang dinilai</Text>
        <Text style={styles.detailText}>1. Interface → src/types/weather.ts</Text>
        <Text style={styles.detailText}>2. fetch() + async/await → src/services/weatherService.ts</Text>
        <Text style={styles.detailText}>3. Promise resolve/reject → simulateConnection()</Text>
        <Text style={styles.detailText}>4. .then/.catch → src/app/weather.tsx</Text>
        <Text style={styles.note}>
          Tombol Simulasi Gagal tidak melakukan HTTP request. Tujuannya khusus menguji
          penanganan Promise yang ditolak.
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        style={styles.secondaryButton}
        onPress={() => router.back()}
      >
        <Text style={styles.secondaryButtonText}>Kembali</Text>
      </Pressable>
      <Text style={[styles.note, { marginTop: 4 }]}>Endpoint GET: {SOLO_WEATHER_API}</Text>
    </ScrollView>
  );
}
