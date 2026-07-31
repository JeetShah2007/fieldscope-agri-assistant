import { useState } from "react";
import { weatherApi } from "../api/client";
import Glossify from "./Glossary";

const RISK_STYLES = {
  high: "bg-clay-100 text-clay-700",
  moderate: "bg-wheat-100 text-wheat-700",
  low: "bg-moss-50 text-moss-700",
};

const RISK_EXPLAINER = {
  high: "Warm + wet conditions - fungal spores spread fast. Consider a preventive spray before this day.",
  moderate: "Some rain or humidity - keep an eye on your crop, especially any leaves already showing spots.",
  low: "Drier or cooler conditions - lower chance of new fungal infection starting.",
};

export default function WeatherWidget() {
  const [place, setPlace] = useState("Surat");
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [openDay, setOpenDay] = useState(null);

  async function fetchWeather(e) {
    e?.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await weatherApi.get(place);
      setForecast(data);
    } catch (err) {
      setError(err.response?.data?.error || "Could not fetch weather for that location.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white/60 border border-soil-300/40 rounded-card p-4">
      <h3 className="font-display font-semibold text-moss-900 mb-1">Field weather</h3>
      <p className="text-xs text-soil-500 mb-3 leading-relaxed">
        <Glossify text="Why check this: most leaf diseases here are fungal infections that spread fastest in warm, humid, rainy conditions. Checking the 5-day risk ahead lets you spray a fungicide before an outbreak starts, not after." />
      </p>
      <form onSubmit={fetchWeather} className="flex gap-2 mb-3">
        <input
          value={place}
          onChange={(e) => setPlace(e.target.value)}
          placeholder="Enter a location"
          className="flex-1 rounded-card border border-soil-300 bg-white px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-rain-400"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-3 py-1.5 rounded-card bg-rain-600 text-white text-sm font-medium hover:bg-rain-600/90 disabled:opacity-60"
        >
          {loading ? "..." : "Check"}
        </button>
      </form>

      {error && <p className="text-sm text-clay-700">{error}</p>}

      {forecast && (
        <div>
          <p className="text-sm text-soil-500 mb-2">{forecast.location}</p>
          <div className="flex items-baseline gap-2 mb-3">
            <span className="font-data text-3xl text-rain-600">
              {Math.round(forecast.current.temperature)}°C
            </span>
            <span className="text-sm text-soil-500">{forecast.current.humidity}% humidity</span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {forecast.daily.map((d) => (
              <button
                key={d.date}
                type="button"
                onClick={() => setOpenDay(openDay === d.date ? null : d.date)}
                className="text-center"
              >
                <div className="text-[11px] text-soil-500">
                  {new Date(d.date).toLocaleDateString(undefined, { weekday: "short" })}
                </div>
                <div className="font-data text-xs my-1">{Math.round(d.tempMax)}°</div>
                <div className={`text-[10px] rounded px-1 py-0.5 ${RISK_STYLES[d.fungalRisk]}`}>
                  {d.fungalRisk}
                </div>
              </button>
            ))}
          </div>
          {openDay && (
            <p className="text-[11px] text-soil-600 bg-soil-100/50 rounded-card px-3 py-2 mt-2 leading-relaxed">
              {RISK_EXPLAINER[forecast.daily.find((d) => d.date === openDay)?.fungalRisk]}
            </p>
          )}
          <p className="text-[11px] text-soil-500 mt-2">
            Risk reflects fungal disease spread likelihood based on rain and warmth. Tap a day above for details.
          </p>
        </div>
      )}
    </div>
  );
}