import { useMemo } from 'react';
import { WeatherData, CalendarEvent } from '../types/calendar';
import { formatDateKey } from '../utils/timeUtils';

// ── deterministic pseudo-random weather ──────────────────────────────────────
// Using a simple hash so any week gets consistent but varied conditions.
type Condition = WeatherData['condition'];

interface WeatherTemplate {
  condition: Condition;
  description: string;
  emoji: string;
  rainProbability: number;
}

const PATTERNS: WeatherTemplate[] = [
  { condition: 'sunny',        description: 'Clear sky',       emoji: '☀️',  rainProbability: 5  },
  { condition: 'sunny',        description: 'Sunny',           emoji: '☀️',  rainProbability: 8  },
  { condition: 'partly-cloudy',description: 'Partly cloudy',   emoji: '⛅',  rainProbability: 18 },
  { condition: 'partly-cloudy',description: 'Partly cloudy',   emoji: '⛅',  rainProbability: 22 },
  { condition: 'cloudy',       description: 'Overcast',        emoji: '🌥️', rainProbability: 35 },
  { condition: 'cloudy',       description: 'Mostly cloudy',   emoji: '🌥️', rainProbability: 40 },
  { condition: 'rainy',        description: 'Light rain',      emoji: '🌦️', rainProbability: 65 },
  { condition: 'rainy',        description: 'Heavy rain',      emoji: '🌧️', rainProbability: 85 },
  { condition: 'stormy',       description: 'Thunderstorms',   emoji: '⛈️', rainProbability: 95 },
];

// Weighted distribution: sunny×3, partly-cloudy×2, cloudy×2, rainy×2, stormy×1
const WEIGHTS = [3, 3, 2, 2, 2, 2, 2, 2, 1]; // length must equal PATTERNS length
const TOTAL_WEIGHT = WEIGHTS.reduce((a, b) => a + b, 0);

function dateHash(dateStr: string): number {
  const [year, month, day] = dateStr.split('-').map(Number);
  // Cheap mix so adjacent dates don't look the same
  return Math.abs((year * 827 + month * 167 + day * 53 + day * month) % TOTAL_WEIGHT);
}

function generateWeather(dateStr: string): WeatherData {
  let h = dateHash(dateStr);
  let idx = 0;
  for (let i = 0; i < WEIGHTS.length; i++) {
    if (h < WEIGHTS[i]) { idx = i; break; }
    h -= WEIGHTS[i];
  }
  const tpl = PATTERNS[idx];
  return { date: dateStr, ...tpl };
}

// ── Fixed overrides for the demo week (Apr 5-11, 2026) ──────────────────────
// Friday is rainy to trigger the outdoor Zoo Visit alert.
const DEMO_OVERRIDES: WeatherData[] = [
  { date: '2026-04-05', condition: 'sunny',         description: 'Clear sky',      emoji: '☀️',  rainProbability: 5  },
  { date: '2026-04-06', condition: 'partly-cloudy', description: 'Partly cloudy',  emoji: '⛅',  rainProbability: 15 },
  { date: '2026-04-07', condition: 'sunny',         description: 'Sunny',          emoji: '☀️',  rainProbability: 5  },
  { date: '2026-04-08', condition: 'cloudy',        description: 'Overcast',       emoji: '🌥️', rainProbability: 30 },
  { date: '2026-04-09', condition: 'partly-cloudy', description: 'Partly cloudy',  emoji: '⛅',  rainProbability: 20 },
  { date: '2026-04-10', condition: 'rainy',         description: 'Heavy rain',     emoji: '🌧️', rainProbability: 85 },
  { date: '2026-04-11', condition: 'sunny',         description: 'Clear sky',      emoji: '☀️',  rainProbability: 10 },
];

const OVERRIDE_MAP: Record<string, WeatherData> = {};
DEMO_OVERRIDES.forEach((w) => { OVERRIDE_MAP[w.date] = w; });

export function getWeatherForDate(dateStr: string): WeatherData {
  return OVERRIDE_MAP[dateStr] ?? generateWeather(dateStr);
}

// ── Exported types / hook ────────────────────────────────────────────────────
export interface WeatherAlert {
  date: string;
  event: CalendarEvent;
  weather: WeatherData;
}

export function useWeather(
  weekDays: Date[],
  events: CalendarEvent[]
): {
  weatherByDate: Record<string, WeatherData>;
  weatherAlerts: WeatherAlert[];
} {
  return useMemo(() => {
    const weatherByDate: Record<string, WeatherData> = {};
    weekDays.forEach((day) => {
      const key = formatDateKey(day);
      weatherByDate[key] = getWeatherForDate(key);
    });

    const weatherAlerts: WeatherAlert[] = [];
    events.forEach((e) => {
      if (!e.isOutdoor) return;
      const weather = weatherByDate[e.date];
      if (weather && weather.rainProbability >= 60) {
        weatherAlerts.push({ date: e.date, event: e, weather });
      }
    });

    return { weatherByDate, weatherAlerts };
  }, [weekDays, events]);
}
