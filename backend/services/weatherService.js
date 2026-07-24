const axios = require("axios");

// Open-Meteo is free and requires no API key, which keeps this easy to run
// for a hackathon demo. Geocoding resolves a place name to coordinates,
// then the forecast endpoint returns current + 5-day conditions.

async function geocode(place) {
  const res = await axios.get("https://geocoding-api.open-meteo.com/v1/search", {
    params: { name: place, count: 1 },
    timeout: 10000,
  });
  const result = res.data.results && res.data.results[0];
  if (!result) {
    throw new Error(`Could not find location: ${place}`);
  }
  return { latitude: result.latitude, longitude: result.longitude, name: result.name, country: result.country };
}

async function getForecast(place) {
  const location = await geocode(place);

  const res = await axios.get("https://api.open-meteo.com/v1/forecast", {
    params: {
      latitude: location.latitude,
      longitude: location.longitude,
      current: "temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m",
      daily: "temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max",
      timezone: "auto",
      forecast_days: 5,
    },
    timeout: 10000,
  });

  const data = res.data;
  const daily = data.daily.time.map((date, i) => ({
    date,
    tempMax: data.daily.temperature_2m_max[i],
    tempMin: data.daily.temperature_2m_min[i],
    precipitationMm: data.daily.precipitation_sum[i],
    precipitationChance: data.daily.precipitation_probability_max[i],
  }));

  return {
    location: `${location.name}, ${location.country}`,
    current: {
      temperature: data.current.temperature_2m,
      humidity: data.current.relative_humidity_2m,
      precipitation: data.current.precipitation,
      windSpeed: data.current.wind_speed_10m,
    },
    daily,
  };
}

// Simple disease-risk flag: fungal diseases spread fastest in warm, humid,
// wet conditions, so flag upcoming days that combine rain with mild heat.
function assessDiseaseRisk(forecast) {
  return forecast.daily.map((day) => {
    const highRisk = day.precipitationChance >= 60 && day.tempMax >= 18 && day.tempMax <= 30;
    return { ...day, fungalRisk: highRisk ? "high" : day.precipitationChance >= 30 ? "moderate" : "low" };
  });
}

module.exports = { getForecast, assessDiseaseRisk };
