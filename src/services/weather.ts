/**
 * WEATHER: live conditions for the map.
 *
 * Two free services, and neither one needs an API key:
 * - Open-Meteo (open-meteo.com) gives the weather right now at a point.
 *   We use it to pick the rain or snow animation and the weather chip.
 * - RainViewer (rainviewer.com) gives rain radar pictures ("tiles") that
 *   sit on top of the map. Free use is for personal and school projects,
 *   it updates every 10 minutes, and it only goes up to zoom level 7, so
 *   when you zoom in close the radar gets a little blurry.
 */

export type WeatherKind = 'clear' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'storm';

export type WeatherNow = {
  kind: WeatherKind;
  /** 0 = none, 1 = light, 2 = medium, 3 = heavy. Sets how many drops fall. */
  intensity: 0 | 1 | 2 | 3;
  /** Plain words, like "Light snow". */
  label: string;
  /** SF Symbol name for the chip. */
  symbol: string;
  tempF: number;
  isDay: boolean;
};

/**
 * Turns a WMO weather code (the standard number weather services use)
 * into something our app can draw. Codes: open-meteo.com/en/docs
 */
export function describeWeatherCode(code: number, isDay = true): Omit<WeatherNow, 'tempF' | 'isDay'> {
  const sun = isDay ? 'sun.max.fill' : 'moon.stars.fill';
  if (code === 0) return { kind: 'clear', intensity: 0, label: 'Clear', symbol: sun };
  if (code === 1) return { kind: 'clear', intensity: 0, label: 'Mostly clear', symbol: isDay ? 'sun.min.fill' : 'moon.fill' };
  if (code === 2) return { kind: 'cloudy', intensity: 0, label: 'Partly cloudy', symbol: isDay ? 'cloud.sun.fill' : 'cloud.moon.fill' };
  if (code === 3) return { kind: 'cloudy', intensity: 0, label: 'Cloudy', symbol: 'cloud.fill' };
  if (code === 45 || code === 48) return { kind: 'fog', intensity: 0, label: 'Foggy', symbol: 'cloud.fog.fill' };
  if (code === 51 || code === 56) return { kind: 'drizzle', intensity: 1, label: 'Light drizzle', symbol: 'cloud.drizzle.fill' };
  if (code === 53 || code === 55 || code === 57) return { kind: 'drizzle', intensity: 1, label: 'Drizzle', symbol: 'cloud.drizzle.fill' };
  if (code === 61 || code === 80) return { kind: 'rain', intensity: 1, label: 'Light rain', symbol: 'cloud.rain.fill' };
  if (code === 63 || code === 81 || code === 66) return { kind: 'rain', intensity: 2, label: 'Rain', symbol: 'cloud.rain.fill' };
  if (code === 65 || code === 82 || code === 67) return { kind: 'rain', intensity: 3, label: 'Heavy rain', symbol: 'cloud.heavyrain.fill' };
  if (code === 71 || code === 85 || code === 77) return { kind: 'snow', intensity: 1, label: 'Light snow', symbol: 'cloud.snow.fill' };
  if (code === 73) return { kind: 'snow', intensity: 2, label: 'Snow', symbol: 'cloud.snow.fill' };
  if (code === 75 || code === 86) return { kind: 'snow', intensity: 3, label: 'Heavy snow', symbol: 'snowflake' };
  if (code === 95) return { kind: 'storm', intensity: 2, label: 'Thunderstorm', symbol: 'cloud.bolt.rain.fill' };
  if (code === 96 || code === 99) return { kind: 'storm', intensity: 3, label: 'Thunderstorm with hail', symbol: 'cloud.bolt.rain.fill' };
  return { kind: 'cloudy', intensity: 0, label: 'Cloudy', symbol: 'cloud.fill' };
}

/** Which falling animation to show, if any. Storms rain; fog and clouds show nothing. */
export function precipitationFor(w: Pick<WeatherNow, 'kind' | 'intensity'> | undefined): { type: 'rain' | 'snow'; intensity: 1 | 2 | 3 } | undefined {
  if (!w || w.intensity === 0) return undefined;
  if (w.kind === 'snow') return { type: 'snow', intensity: w.intensity };
  if (w.kind === 'rain' || w.kind === 'drizzle' || w.kind === 'storm') return { type: 'rain', intensity: w.intensity };
  return undefined;
}

export function openMeteoUrl(lat: number, lng: number): string {
  const p = new URLSearchParams({
    latitude: lat.toFixed(3),
    longitude: lng.toFixed(3),
    current: 'temperature_2m,weather_code,is_day',
    temperature_unit: 'fahrenheit',
    timezone: 'auto',
  });
  return `https://api.open-meteo.com/v1/forecast?${p.toString()}`;
}

/** Reads Open-Meteo's answer. Returns undefined if it looks wrong, so the map just shows no weather. */
export function parseOpenMeteo(json: unknown): WeatherNow | undefined {
  const current = (json as { current?: { temperature_2m?: unknown; weather_code?: unknown; is_day?: unknown } } | null)?.current;
  if (!current || typeof current.weather_code !== 'number' || typeof current.temperature_2m !== 'number') return undefined;
  const isDay = current.is_day !== 0;
  return { ...describeWeatherCode(current.weather_code, isDay), tempF: Math.round(current.temperature_2m), isDay };
}

export async function fetchWeatherNow(lat: number, lng: number, signal?: AbortSignal): Promise<WeatherNow | undefined> {
  const res = await fetch(openMeteoUrl(lat, lng), { signal });
  if (!res.ok) return undefined;
  return parseOpenMeteo(await res.json());
}

export const RAINVIEWER_INDEX = 'https://api.rainviewer.com/public/weather-maps.json';
/** RainViewer's free tiles stop at zoom 7. Past that, the map stretches the zoom 7 picture. */
export const RADAR_MAX_ZOOM = 7;

/**
 * Builds the radar tile address from RainViewer's index file.
 * Uses the newest past frame, the "Universal Blue" colors (the only free
 * scheme since 2026), smoothing on, and snow shown in its own colors.
 */
export function radarTileTemplate(json: unknown): string | undefined {
  const j = json as { host?: unknown; radar?: { past?: { path?: unknown }[] } } | null;
  const past = j?.radar?.past;
  if (typeof j?.host !== 'string' || !Array.isArray(past) || past.length === 0) return undefined;
  const latest = past[past.length - 1];
  if (typeof latest?.path !== 'string') return undefined;
  return `${j.host}${latest.path}/256/{z}/{x}/{y}/2/1_1.png`;
}

export async function fetchRadarTemplate(signal?: AbortSignal): Promise<string | undefined> {
  const res = await fetch(RAINVIEWER_INDEX, { signal });
  if (!res.ok) return undefined;
  return radarTileTemplate(await res.json());
}

/** The middle of all pinned places, which is where we check the weather. */
export function centerOf(points: { lat?: number; lng?: number }[]): { lat: number; lng: number } | undefined {
  const pinned = points.filter((p): p is { lat: number; lng: number } => typeof p.lat === 'number' && typeof p.lng === 'number');
  if (pinned.length === 0) return undefined;
  const lat = pinned.reduce((s, p) => s + p.lat, 0) / pinned.length;
  const lng = pinned.reduce((s, p) => s + p.lng, 0) / pinned.length;
  return { lat, lng };
}
