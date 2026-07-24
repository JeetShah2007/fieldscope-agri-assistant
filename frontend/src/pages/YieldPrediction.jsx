import { useState } from "react";
import { yieldApi } from "../api/client";

const CROPS = ["Tomato", "Potato", "Corn (maize)", "Apple"];

export default function YieldPrediction() {
  const [crop, setCrop] = useState("Tomato");
  const [areaHectares, setAreaHectares] = useState(1);
  const [place, setPlace] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await yieldApi.predict({ crop, areaHectares: Number(areaHectares), place: place || undefined });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.error || "Could not generate a yield estimate.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="font-display text-2xl font-semibold text-moss-900 mb-1">Yield prediction</h1>
      <p className="text-soil-500 text-sm mb-6">
        Estimates use your most recent diagnosis and, optionally, the weather outlook for your area.
      </p>

      <form onSubmit={handleSubmit} className="bg-white/60 border border-soil-300/40 rounded-card p-6 space-y-4 mb-6">
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-soil-700 mb-1">Crop</label>
            <select
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              className="w-full rounded-card border border-soil-300 bg-white px-3 py-2 text-sm"
            >
              {CROPS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-soil-700 mb-1">Area (hectares)</label>
            <input
              type="number"
              min="0.1"
              step="0.1"
              value={areaHectares}
              onChange={(e) => setAreaHectares(e.target.value)}
              className="w-full rounded-card border border-soil-300 bg-white px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-soil-700 mb-1">Location (optional)</label>
            <input
              value={place}
              onChange={(e) => setPlace(e.target.value)}
              placeholder="For weather risk"
              className="w-full rounded-card border border-soil-300 bg-white px-3 py-2 text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-wheat-500 text-soil-900 font-medium px-5 py-2.5 rounded-card hover:bg-wheat-300 transition-colors disabled:opacity-60"
        >
          {loading ? "Calculating..." : "Estimate yield"}
        </button>
      </form>

      {error && <p className="text-clay-700 text-sm mb-4">{error}</p>}

      {result && (
        <div className="bg-white/60 border border-soil-300/40 rounded-card p-6">
          <p className="text-xs uppercase tracking-wide text-soil-500">{result.crop}</p>
          <p className="font-data text-4xl text-moss-900 my-2">
            {result.estimatedTotalYieldTon} <span className="text-lg text-soil-500">tons total</span>
          </p>
          <p className="text-sm text-soil-700 mb-4">
            {result.estimatedYieldTonPerHectare} tons/hectare across {result.areaHectares} hectares
            (baseline {result.baselineYieldTonPerHectare} t/ha)
          </p>
          <div className="grid sm:grid-cols-2 gap-3 mb-4 text-sm">
            <div className="rounded-card bg-moss-50 border border-moss-500/20 px-3 py-2">
              Disease impact factor: <span className="font-data">{result.diseaseImpactFactor}</span>
            </div>
            <div className="rounded-card bg-rain-100 border border-rain-400/30 px-3 py-2">
              Weather risk factor: <span className="font-data">{result.weatherRiskFactor}</span>
              {!result.weatherConsidered && " (no location given)"}
            </div>
          </div>
          <p className="text-sm text-soil-700 border-t border-soil-300/40 pt-3">{result.notes}</p>
        </div>
      )}
    </div>
  );
}
