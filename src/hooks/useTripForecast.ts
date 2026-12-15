import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import type { Trip } from '@/domain/types';
import { todayIso } from '@/services/tripProgress';
import { centerOf, dailyForecastUrl, forecastWindow, geocodePlace, parseDailyForecast, type DayWeather } from '@/services/weather';

const KEEP_HOURS = 3;
const cacheKey = (tripId: string) => `twg.forecast.v1.${tripId}`;

/**
 * The weather forecast for each day of a trip (only days within the next
 * 16 days). We check where the trip's pinned places are; if none are pinned
 * yet, we look up the destination's city. Saved on the phone for 3 hours,
 * and the saved copy still shows when you're offline.
 */
export function useTripForecast(trip: Pick<Trip, 'id' | 'destination' | 'startDate' | 'endDate' | 'places'> | undefined): Record<string, DayWeather> {
  const [days, setDays] = useState<Record<string, DayWeather>>({});
  const id = trip?.id;
  const where = trip ? centerOf(trip.places) : undefined;
  const lat = where?.lat;
  const lng = where?.lng;
  const destination = trip?.destination ?? '';
  const startDate = trip?.startDate ?? '';
  const endDate = trip?.endDate ?? '';

  useEffect(() => {
    if (!id) return;
    const window = forecastWindow(startDate, endDate, todayIso());
    if (!window) return;
    const control = new AbortController();
    const sig = `${window.start}|${window.end}|${lat?.toFixed(2)}|${lng?.toFixed(2)}|${destination}`;
    let alive = true;
    (async () => {
      let saved: { sig: string; at: number; days: Record<string, DayWeather> } | undefined;
      try {
        const raw = await AsyncStorage.getItem(cacheKey(id));
        saved = raw ? JSON.parse(raw) : undefined;
      } catch {
        saved = undefined;
      }
      if (saved?.sig === sig && alive) setDays(saved.days);
      if (saved?.sig === sig && Date.now() - saved.at < KEEP_HOURS * 3600000) return;
      try {
        const point = lat !== undefined && lng !== undefined ? { lat, lng } : await geocodePlace(destination, control.signal);
        if (!point) return;
        const res = await fetch(dailyForecastUrl(point.lat, point.lng, window.start, window.end), { signal: control.signal });
        if (!res.ok) return;
        const fresh = parseDailyForecast(await res.json());
        if (Object.keys(fresh).length === 0) return;
        if (alive) setDays(fresh);
        await AsyncStorage.setItem(cacheKey(id), JSON.stringify({ sig, at: Date.now(), days: fresh })).catch(() => {});
      } catch {
        // Offline or the service is down: keep whatever we had.
      }
    })();
    return () => {
      alive = false;
      control.abort();
    };
  }, [id, lat, lng, destination, startDate, endDate]);

  return days;
}
