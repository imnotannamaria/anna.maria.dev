import { LiveSky } from "./live-sky"
import { minutesThere, readWeather } from "./weather-data"

/** The weather card: read on the server (cached for half an hour), drawn live in the browser. */
export async function Weather() {
  const weather = await readWeather()
  return <LiveSky reading={weather} now={minutesThere()} />
}
