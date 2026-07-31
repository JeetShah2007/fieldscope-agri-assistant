import { useState, useRef } from "react";
import { diagnoseApi } from "../api/client";
import { useDiagnosis } from "../context/DiagnosisContext";
import ConfidenceGauge from "../components/ConfidenceGauge";
import ChatPanel from "../components/ChatPanel";
import WeatherWidget from "../components/WeatherWidget";
import StatsOverview from "../components/StatsOverview";
import TipsCard from "../components/TipsCard";
import Glossify from "../components/Glossary";
import ProductList from "../components/ProductCard";

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function Dashboard() {
  const { preview, result, setDiagnosis, clear } = useDiagnosis();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  async function handleFile(file) {
    if (!file) return;
    setError("");
    const dataUrl = await fileToDataUrl(file);
    setDiagnosis(dataUrl, null);
    setLoading(true);
    try {
      const data = await diagnoseApi.upload(file);
      setDiagnosis(dataUrl, data);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Diagnosis failed. Make sure the ML service and backend are both running."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    handleFile(e.dataTransfer.files?.[0]);
  }

  function handleClear() {
    clear();
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  const isHealthy = result?.disease?.toLowerCase() === "healthy";

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-moss-900">Diagnose a leaf</h1>
          <p className="text-soil-500 text-sm mt-1">
            Upload a photo of a leaf and FieldScope will identify the disease, suggest treatment,
            and let you ask follow-up questions. Your result stays here until you clear it, even
            if you switch tabs.
          </p>
        </div>
        {(preview || result) && (
          <button
            onClick={handleClear}
            className="shrink-0 text-sm px-3 py-1.5 rounded-card border border-soil-300 text-soil-700 hover:bg-soil-300/20 transition-colors"
          >
            Clear
          </button>
        )}
      </div>

      <StatsOverview />

      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-soil-300 rounded-card bg-white/40 p-8 text-center cursor-pointer hover:border-moss-500 hover:bg-moss-50/40 transition-colors"
          >
            {preview ? (
              <img src={preview} alt="Leaf preview" className="mx-auto max-h-64 rounded-card object-contain" />
            ) : (
              <div className="py-8">
                <p className="text-soil-700 font-medium">Drop a leaf photo here, or click to browse</p>
                <p className="text-soil-500 text-sm mt-1">JPG or PNG, up to 8MB</p>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </div>

          {loading && (
            <div className="flex items-center justify-center gap-2 py-6 text-soil-500 text-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-moss-700 animate-bounce [animation-delay:-0.3s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-moss-700 animate-bounce [animation-delay:-0.15s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-moss-700 animate-bounce" />
              <span className="ml-2">Analyzing leaf image...</span>
            </div>
          )}

          {error && (
            <p className="text-clay-700 text-sm bg-clay-100 border border-clay-500/30 rounded-card px-4 py-3">
              {error}
            </p>
          )}

          {result && (
            <div className="bg-white/60 border border-soil-300/40 rounded-card p-6">
              <div className="flex items-start justify-between gap-6 mb-4">
                <div>
                  <p className="text-xs uppercase tracking-wide text-soil-500">{result.crop}</p>
                  <h2 className="font-display text-xl font-semibold text-moss-900">
                    {result.disease}
                  </h2>
                </div>
                <ConfidenceGauge confidence={result.confidence} healthy={isHealthy} />
              </div>

              {result.symptoms && (
                <p className="text-sm text-soil-700 leading-relaxed mb-4">
                  <span className="text-xs uppercase tracking-wide text-soil-500 block mb-1">
                    What to look for
                  </span>
                  <Glossify text={result.symptoms} />
                </p>
              )}

              {!isHealthy && (
                <div className="grid sm:grid-cols-3 gap-4 mb-4">
                  <InfoBlock label="Medicine" text={result.medicine} accent="clay" />
                  <InfoBlock label="Fertilizer" text={result.fertilizer} accent="wheat" />
                  <InfoBlock label="Prevention" text={result.prevention} accent="moss" />
                </div>
              )}

              <div className="border-t border-soil-300/40 pt-4">
                <p className="text-sm text-soil-700 leading-relaxed whitespace-pre-line">
                  <Glossify text={result.explanation} />
                </p>
              </div>

              <ProductList products={result.products} />
            </div>
          )}
        </div>

        <div className="space-y-6">
          <WeatherWidget />
          {result ? <ChatPanel diagnosisId={result.id} /> : <TipsCard />}
        </div>
      </div>
    </div>
  );
}

function InfoBlock({ label, text, accent }) {
  const accentClasses = {
    clay: "border-clay-500/30 bg-clay-100/60",
    wheat: "border-wheat-500/30 bg-wheat-100/60",
    moss: "border-moss-500/30 bg-moss-50",
  };
  return (
    <div className={`rounded-card border p-3 ${accentClasses[accent]}`}>
      <p className="text-xs uppercase tracking-wide text-soil-500 mb-1">{label}</p>
      <p className="text-sm text-soil-900">
        <Glossify text={text} />
      </p>
    </div>
  );
}