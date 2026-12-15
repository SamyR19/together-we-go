import { centerOf, describeWeatherCode, openMeteoUrl, parseOpenMeteo, precipitationFor, radarTileTemplate , dailyForecastUrl, forecastWindow, isWetDay, parseDailyForecast } from '../weather';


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

describe('weather in the plan', () => {
  it('asks only for trip days within the 16-day forecast', () => {
    expect(forecastWindow('2026-12-20', '2026-12-23', '2026-12-15')).toEqual({ start: '2026-12-20', end: '2026-12-23' });
    expect(forecastWindow('2026-12-10', '2026-12-17', '2026-12-15')).toEqual({ start: '2026-12-15', end: '2026-12-17' });
    expect(forecastWindow('2026-12-25', '2027-01-10', '2026-12-15')).toEqual({ start: '2026-12-25', end: '2026-12-30' });
    expect(forecastWindow('2027-03-12', '2027-03-14', '2026-12-15')).toBeUndefined();
    expect(forecastWindow('2026-12-01', '2026-12-03', '2026-12-15')).toBeUndefined();
    expect(forecastWindow('', '', '2026-12-15')).toBeUndefined();
  });

  it('builds a daily forecast link', () => {
    const url = dailyForecastUrl(41.88, -87.63, '2026-12-20', '2026-12-21');
    expect(url).toContain('daily=weather_code');
    expect(url).toContain('start_date=2026-12-20');
    expect(url).toContain('temperature_unit=fahrenheit');
  });

  it('reads each day and flags wet ones', () => {
    const days = parseDailyForecast({
      daily: {
        time: ['2026-12-20', '2026-12-21', 'bad'],
        weather_code: [63, 0, null],
        temperature_2m_max: [45.4, 50.6, 1],
        temperature_2m_min: [38.2, 40, 1],
        precipitation_probability_max: [80, 5, 1],
      },
    });
    expect(Object.keys(days)).toEqual(['2026-12-20', '2026-12-21']);
    expect(days['2026-12-20']).toMatchObject({ kind: 'rain', highF: 45, lowF: 38, wetChance: 80 });
    expect(isWetDay(days['2026-12-20'])).toBe(true);
    expect(isWetDay(days['2026-12-21'])).toBe(false);
    expect(parseDailyForecast(null)).toEqual({});
  });
});
