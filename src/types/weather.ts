/** Response API dari Open-Meteo (GET /v1/forecast, current=...). */
export interface OpenMeteoResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    precipitation: number;
    weather_code: number;
  };
}

/** Object yang ditampilkan di halaman Cuaca Solo. */
export interface SoloWeather {
  city: string;
  observedAt: string;
  temperatureC: number;
  humidityPercent: number;
  precipitationMm: number;
  weatherCode: number;
  description: string;
}
