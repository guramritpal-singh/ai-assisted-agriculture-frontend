export type Condition = 'clear' | 'partly_cloudy' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'thunderstorm'
  | 'hail' | 'unknown';

export type CurrentWeather = {
  tempC: number | null; humidity: number | null; rainMm: number | null; windKmh: number | null; condition: Condition;
};

/** date is a calendar date in Punjab (yyyy-mm-dd). */
export type ForecastDay = {
  date: string; condition: Condition; minTempC: number | null; maxTempC: number | null; rainMm: number | null;
  rainChance: number | null; windKmh: number | null; gustKmh: number | null; humidityMin: number | null;
  humidityMax: number | null;
};

/** One district the farmer has fields in. available=false: no forecast, so days is empty and current is null. */
export type ForecastPlace = {
  district: string; fieldNames: string[]; available: boolean; stale: boolean; updatedAt: string | null;
  current: CurrentWeather | null; days: ForecastDay[];
};

export type Forecast = { source: string; places: ForecastPlace[] };
