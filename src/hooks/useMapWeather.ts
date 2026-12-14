import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import type { MapStyle } from '@/components/map/PlaceMap';
import { fetchRadarTemplate, fetchWeatherNow, type WeatherNow } from '@/services/weather';

const TEN_MINUTES = 10 * 60 * 1000;

/** Live weather at a spot, and the newest rain radar. Both refresh every 10 minutes. */
export function useMapWeather(center: { lat: number; lng: number } | undefined, radarOn: boolean) {
  const [weather, setWeather] = useState<WeatherNow>();
  const [radarUrl, setRadarUrl] = useState<string>();
  const lat = center?.lat;
  const lng = center?.lng;

  useEffect(() => {
    if (lat === undefined || lng === undefined) return;
    const ctrl = new AbortController();
    const load = () => fetchWeatherNow(lat, lng, ctrl.signal).then(setWeather).catch(() => {});
    load();
    const timer = setInterval(load, TEN_MINUTES);
    return () => {
      ctrl.abort();
      clearInterval(timer);
    };
  }, [lat, lng]);

  useEffect(() => {
    if (!radarOn) return;
    const ctrl = new AbortController();
    const load = () => fetchRadarTemplate(ctrl.signal).then(setRadarUrl).catch(() => {});
    load();
    const timer = setInterval(load, TEN_MINUTES);
    return () => {
      ctrl.abort();
      clearInterval(timer);
    };
  }, [radarOn]);

  return { weather: lat === undefined ? undefined : weather, radarUrl: radarOn ? radarUrl : undefined };
}

export type MapPrefs = { mapStyle: MapStyle; radar: boolean; effects: boolean };
const KEY = 'twg.mapPrefs.v1';
const DEFAULTS: MapPrefs = { mapStyle: 'standard', radar: false, effects: true };

/** Remembers your map style and weather choices on this phone. */
export function useMapPrefs(): [MapPrefs, (change: Partial<MapPrefs>) => void] {
  const [prefs, setPrefs] = useState<MapPrefs>(DEFAULTS);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && setPrefs({ ...DEFAULTS, ...(JSON.parse(raw) as Partial<MapPrefs>) }))
      .catch(() => {});
  }, []);

  const update = (change: Partial<MapPrefs>) => {
    setPrefs((old) => {
      const next = { ...old, ...change };
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };
  return [prefs, update];
}
