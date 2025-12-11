
export interface ContextData {
  timeOfDay: string;
  formattedTime: string;
  date: string;
  weekday: string;
  weather?: string;
  specialEvent?: string;
}

const HOLIDAYS: Record<string, string> = {
  '01-01': "New Year's Day",
  '02-14': "Valentine's Day",
  '10-31': "Halloween",
  '12-25': "Christmas",
  '12-31': "New Year's Eve"
};

export function getTimeContext(): ContextData {
  const now = new Date();
  const hour = now.getHours();
  
  let timeOfDay = 'Day';
  if (hour >= 5 && hour < 12) timeOfDay = 'Morning';
  else if (hour >= 12 && hour < 17) timeOfDay = 'Afternoon';
  else if (hour >= 17 && hour < 21) timeOfDay = 'Evening';
  else if (hour >= 21 || hour < 0) timeOfDay = 'Night'; // 9PM - 12AM
  if (hour >= 0 && hour < 5) timeOfDay = 'Late Night'; // 12AM - 5AM

  const dateKey = `${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  
  return {
    timeOfDay,
    formattedTime: now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
    date: now.toLocaleDateString(),
    weekday: now.toLocaleDateString([], { weekday: 'long' }),
    specialEvent: HOLIDAYS[dateKey]
  };
}

export async function fetchLocalWeather(lat: number, lon: number): Promise<string | undefined> {
  // Safe environment variable access for multiple build systems
  let apiKey = '';
  try {
     // @ts-ignore
     if (typeof import.meta !== 'undefined' && import.meta.env) apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY;
     if (!apiKey && typeof process !== 'undefined' && process.env) apiKey = process.env.VITE_OPENWEATHER_API_KEY || process.env.OPENWEATHER_API_KEY || '';
  } catch (e) {}

  if (!apiKey) return undefined;

  try {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`);
    if (!res.ok) return undefined;
    
    const data = await res.json();
    const temp = Math.round(data.main.temp);
    const desc = data.weather[0].description;
    return `${desc}, ${temp}°C`;
  } catch (e) {
    console.error("Weather fetch failed", e);
    return undefined;
  }
}