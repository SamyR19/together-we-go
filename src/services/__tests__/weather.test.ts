import { centerOf, describeWeatherCode, openMeteoUrl, parseOpenMeteo, precipitationFor, radarTileTemplate } from '../weather';

describe('describeWeatherCode', () => {
  it('maps clear, rain, snow and storms', () => {
    expect(describeWeatherCode(0).kind).toBe('clear');
    expect(describeWeatherCode(0, false).symbol).toBe('moon.stars.fill');
    expect(describeWeatherCode(61)).toMatchObject({ kind: 'rain', intensity: 1, label: 'Light rain' });
    expect(describeWeatherCode(65).intensity).toBe(3);
    expect(describeWeatherCode(73)).toMatchObject({ kind: 'snow', intensity: 2 });
    expect(describeWeatherCode(95).kind).toBe('storm');
  });

  it('falls back to cloudy for codes it does not know', () => {
    expect(describeWeatherCode(12345)).toMatchObject({ kind: 'cloudy', intensity: 0 });
  });
});

describe('precipitationFor', () => {
  it('shows rain for rain, drizzle and storms, snow for snow, nothing otherwise', () => {
    expect(precipitationFor({ kind: 'rain', intensity: 2 })).toEqual({ type: 'rain', intensity: 2 });
    expect(precipitationFor({ kind: 'storm', intensity: 3 })).toEqual({ type: 'rain', intensity: 3 });
    expect(precipitationFor({ kind: 'snow', intensity: 1 })).toEqual({ type: 'snow', intensity: 1 });
    expect(precipitationFor({ kind: 'cloudy', intensity: 0 })).toBeUndefined();
    expect(precipitationFor({ kind: 'fog', intensity: 0 })).toBeUndefined();
    expect(precipitationFor(undefined)).toBeUndefined();
  });
});

describe('Open-Meteo', () => {
  it('asks for Fahrenheit at the right spot', () => {
    const url = openMeteoUrl(41.8781, -87.6298);
    expect(url).toContain('latitude=41.878');
    expect(url).toContain('longitude=-87.630');
    expect(url).toContain('temperature_unit=fahrenheit');
  });

  it('reads a good answer', () => {
    expect(parseOpenMeteo({ current: { temperature_2m: 33.6, weather_code: 71, is_day: 1 } })).toMatchObject({ kind: 'snow', tempF: 34, isDay: true, label: 'Light snow' });
  });

  it('ignores a broken answer', () => {
    expect(parseOpenMeteo(null)).toBeUndefined();
    expect(parseOpenMeteo({ current: { temperature_2m: 'warm' } })).toBeUndefined();
  });
});

describe('radarTileTemplate', () => {
  it('uses the newest past frame', () => {
    const json = { host: 'https://tilecache.rainviewer.com', radar: { past: [{ path: '/v2/radar/1' }, { path: '/v2/radar/2' }] } };
    expect(radarTileTemplate(json)).toBe('https://tilecache.rainviewer.com/v2/radar/2/256/{z}/{x}/{y}/2/1_1.png');
  });

  it('returns nothing when there are no frames', () => {
    expect(radarTileTemplate({ host: 'x', radar: { past: [] } })).toBeUndefined();
    expect(radarTileTemplate(undefined)).toBeUndefined();
  });
});

describe('centerOf', () => {
  it('averages pinned places and skips ones with no spot', () => {
    expect(centerOf([{ lat: 40, lng: -80 }, { lat: 42, lng: -82 }, {}])).toEqual({ lat: 41, lng: -81 });
    expect(centerOf([{}])).toBeUndefined();
  });
});
