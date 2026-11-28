// Only the state is ever shown: the coordinates are for the weather, the name is not for the site.
const CITY = { name: "Pernambuco", lat: -8.76, lon: -35.1 }

export type WeatherReading = {
  city: string
  temperature: number
  feelsLike: number
  wind: number
  humidity: number
  day: boolean
  /** sunrise and sunset there today, in minutes since midnight */
  sunrise: number
  sunset: number

  sky: "clear" | "clouds" | "fog" | "rain" | "thunder"

  /** The key of its description in the messages: `person.sky.<text>`. */
  text:
    | "clear"
    | "mostlyClear"
    | "partlyCloudy"
    | "overcast"
    | "foggy"
    | "drizzling"
    | "raining"
    | "onAndOff"
    | "stormy"
}

function readCode(code: number): Pick<WeatherReading, "sky" | "text"> {
  if (code === 0) return { sky: "clear", text: "clear" }
  if (code === 1) return { sky: "clear", text: "mostlyClear" }
  if (code === 2) return { sky: "clouds", text: "partlyCloudy" }
  if (code === 3) return { sky: "clouds", text: "overcast" }
  if (code <= 48) return { sky: "fog", text: "foggy" }
  if (code <= 57) return { sky: "rain", text: "drizzling" }
  if (code <= 67) return { sky: "rain", text: "raining" }
  if (code <= 82) return { sky: "rain", text: "onAndOff" }
  return { sky: "thunder", text: "stormy" }
}

/** "2026-11-28T05:01" → 301, the minutes since midnight of a local time */
function minutesOf(iso: string | undefined): number | null {
  const time = iso?.split("T")[1]
  if (!time) return null
  const [h, m] = time.split(":").map(Number)
  return Number.isFinite(h) && Number.isFinite(m) ? h! * 60 + m! : null
}

/** Minutes since midnight in Pernambuco now. */
export function minutesThere(date = new Date()): number {
  const [h = "0", m = "0"] = new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Recife",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .format(date)
    .split(":")
  return Number(h) * 60 + Number(m)
}

export async function readWeather(): Promise<WeatherReading | null> {
  const url = new URL("https://api.open-meteo.com/v1/forecast")
  url.search = new URLSearchParams({
    latitude: String(CITY.lat),
    longitude: String(CITY.lon),
    current:
      "temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,relative_humidity_2m",
    daily: "sunrise,sunset",
    forecast_days: "1",
    timezone: "America/Recife",
  }).toString()

  try {
    const answer = await fetch(url, {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(4000),
    })
    if (!answer.ok) return null
    const { current, daily } = (await answer.json()) as {
      daily: { sunrise: string[]; sunset: string[] }
      current: {
        temperature_2m: number
        apparent_temperature: number
        weather_code: number
        is_day: number
        wind_speed_10m: number
        relative_humidity_2m: number
      }
    }
    return {
      city: CITY.name,
      temperature: Math.round(current.temperature_2m),
      feelsLike: Math.round(current.apparent_temperature),
      wind: Math.round(current.wind_speed_10m),
      humidity: Math.round(current.relative_humidity_2m),
      day: current.is_day === 1,
      sunrise: minutesOf(daily.sunrise[0]) ?? 5 * 60,
      sunset: minutesOf(daily.sunset[0]) ?? 17 * 60 + 30,
      ...readCode(current.weather_code),
    }
  } catch {
    return null
  }
}
