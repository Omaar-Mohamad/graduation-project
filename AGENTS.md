import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");

  if (!lat || !lon) {
    return NextResponse.json({ error: "lat and lon required" }, { status: 400 });
  }

  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=7`,
      { next: { revalidate: 1800 } }
    );

    if (!res.ok) {
      throw new Error("Weather API error");
    }

    const data = await res.json();

    const weatherCodeToDescription = (code: number): string => {
      if (code === 0) return "Clear sky";
      if (code <= 3) return "Partly cloudy";
      if (code <= 48) return "Foggy";
      if (code <= 57) return "Drizzle";
      if (code <= 67) return "Rainy";
      if (code <= 77) return "Snow";
      if (code <= 82) return "Showers";
      if (code <= 99) return "Thunderstorm";
      return "Unknown";
    };

    const current = data.current;
    const daily = data.daily;

    return NextResponse.json({
      temperature: Math.round(current.temperature_2m),
      description: weatherCodeToDescription(current.weather_code),
      humidity: current.relative_humidity_2m,
      windSpeed: Math.round(current.wind_speed_10m),
      forecast: daily.time.map((date: string, i: number) => ({
        date,
        tempMax: Math.round(daily.temperature_2m_max[i]),
        tempMin: Math.round(daily.temperature_2m_min[i]),
        description: weatherCodeToDescription(daily.weather_code[i]),
      })),
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch weather" }, { status: 500 });
  }
}
