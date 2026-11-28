// Lab only: the weather with the day around it (sunrise, sunset, the next hours), for the
// weather options. The real card reads less, in components/site/person/weather-data.ts.
const PLACE = { lat: -8.76, lon: -35.1, tz: "America/Recife" }

export type Sky = "clear" | "clouds" | "fog" | "rain" | "thunder"

export type SkyReading = {
  temperature: number
  feelsLike: number
  wind: number
  humidity: number
  sky: Sky
  /** minutes since local midnight */
  sunrise: number
  sunset: number
  hours: { hour: number; temperature: number; sky: Sky }[]
}

export function skyOf(code: number): Sky {
  if (code <= 1) return "clear"
  if (code <= 3) return "clouds"
  if (code <= 48) return "fog"
  if (code <= 82) return "rain"
  return "thunder"
}

const minutes = (iso: string) => {
  const [, time = "00:00"] = iso.split("T")
  const [h = 0, m = 0] = time.split(":").map(Number)
  return h * 60 + m
}

export async function readSky(): Promise<SkyReading | null> {
  const url = new URL("https://api.open-meteo.com/v1/forecast")
  url.search = new URLSearchParams({
    latitude: String(PLACE.lat),
    longitude: String(PLACE.lon),
    current: "temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m",
    hourly: "temperature_2m,weather_code",
    daily: "sunrise,sunset",
    forecast_days: "2",
    timezone: PLACE.tz,
  }).toString()
  try {
    const answer = await fetch(url, {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(4000),
    })
    if (!answer.ok) return null
    const body = (await answer.json()) as {
      current: {
        time: string
        temperature_2m: number
        apparent_temperature: number
        weather_code: number
        wind_speed_10m: number
        relative_humidity_2m: number
      }
      hourly: { time: string[]; temperature_2m: number[]; weather_code: number[] }
      daily: { sunrise: string[]; sunset: string[] }
    }
    const now = body.current.time.slice(0, 13)
    const start = Math.max(
      0,
      body.hourly.time.findIndex((time) => time.slice(0, 13) === now),
    )
    const hours = body.hourly.time.slice(start, start + 12).map((time, i) => ({
      hour: Number(time.slice(11, 13)),
      temperature: Math.round(body.hourly.temperature_2m[start + i] ?? 0),
      sky: skyOf(body.hourly.weather_code[start + i] ?? 0),
    }))
    return {
      temperature: Math.round(body.current.temperature_2m),
      feelsLike: Math.round(body.current.apparent_temperature),
      wind: Math.round(body.current.wind_speed_10m),
      humidity: Math.round(body.current.relative_humidity_2m),
      sky: skyOf(body.current.weather_code),
      sunrise: minutes(body.daily.sunrise[0] ?? "T05:00"),
      sunset: minutes(body.daily.sunset[0] ?? "T17:30"),
      hours,
    }
  } catch {
    return null
  }
}
