import { useEffect, useState } from "react";
import { diagnoseApi } from "../api/client";

export default function History() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    diagnoseApi
      .history()
      .then(setRecords)
      .catch(() => setError("Could not load history."))
      .finally(() => setLoading(false));
  }, []);

  async function handleClearHistory() {
    const confirmed = window.confirm(
      "This will permanently delete all your past diagnoses. This can't be undone. Continue?"
    );
    if (!confirmed) return;

    setClearing(true);
    setError("");
    try {
      await diagnoseApi.clearHistory();
      setRecords([]);
    } catch (err) {
      setError("Could not clear history. Please try again.");
    } finally {
      setClearing(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-semibold text-moss-900">Diagnosis history</h1>
        {records.length > 0 && (
          <button
            onClick={handleClearHistory}
            disabled={clearing}
            className="text-sm px-3 py-1.5 rounded-card border border-clay-500/40 text-clay-700 hover:bg-clay-100 transition-colors disabled:opacity-60"
          >
            {clearing ? "Clearing..." : "Clear history"}
          </button>
        )}
      </div>

      {loading && <p className="text-soil-500 text-sm">Loading...</p>}
      {error && <p className="text-clay-700 text-sm mb-4">{error}</p>}
      {!loading && records.length === 0 && (
        <p className="text-soil-500 text-sm">No diagnoses yet. Upload a leaf photo to get started.</p>
      )}

      <div className="space-y-3">
        {records.map((r) => (
          <div
            key={r.id}
            className="bg-white/60 border border-soil-300/40 rounded-card p-4 flex items-center justify-between"
          >
            <div>
              <p className="text-xs uppercase tracking-wide text-soil-500">{r.crop}</p>
              <p className="font-display font-semibold text-moss-900">{r.disease}</p>
              <p className="text-xs text-soil-500 mt-1">
                {new Date(r.createdAt).toLocaleString()}
              </p>
            </div>
            <div className="font-data text-lg text-soil-700">
              {Math.round(r.confidence * 100)}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}