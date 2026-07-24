// Heuristic yield prediction. A full ML yield model needs multi-season
// historical farm data, which isn't available in a hackathon setting, so
// this uses published baseline yields per crop and adjusts them based on
// disease severity (from the CNN diagnosis) and near-term weather risk
// (from the weather service). This keeps the estimate transparent and
// explainable rather than a black box.

const BASELINE_YIELD_TON_PER_HECTARE = {
  Tomato: 35,
  Potato: 22,
  Corn: 6,
  "Corn (maize)": 6,
  Apple: 18,
};

function diseaseImpactFactor(diseaseType, confidence) {
  if (!diseaseType || diseaseType === "none") return 1.0;
  // Fungal/bacterial infections reduce yield proportional to how confident
  // the model is that the plant is actually infected.
  const severityByType = {
    fungal: 0.28,
    "fungal (oomycete)": 0.35, // late blight-type diseases are more destructive
    bacterial: 0.22,
  };
  const maxImpact = severityByType[diseaseType] ?? 0.2;
  return 1 - maxImpact * Math.min(confidence, 1);
}

function weatherRiskFactor(dailyWithRisk) {
  if (!dailyWithRisk || dailyWithRisk.length === 0) return 1.0;
  const highRiskDays = dailyWithRisk.filter((d) => d.fungalRisk === "high").length;
  // Each high-risk day ahead trims a small amount off the estimate to
  // reflect elevated disease-spread probability if untreated.
  return 1 - Math.min(highRiskDays * 0.03, 0.15);
}

function predictYield({ crop, diseaseType, confidence, areaHectares, weatherDailyWithRisk }) {
  const baseline = BASELINE_YIELD_TON_PER_HECTARE[crop] ?? 10;
  const dFactor = diseaseImpactFactor(diseaseType, confidence ?? 0);
  const wFactor = weatherRiskFactor(weatherDailyWithRisk);
  const perHectare = baseline * dFactor * wFactor;
  const area = areaHectares && areaHectares > 0 ? areaHectares : 1;

  return {
    crop,
    areaHectares: area,
    baselineYieldTonPerHectare: baseline,
    diseaseImpactFactor: Number(dFactor.toFixed(3)),
    weatherRiskFactor: Number(wFactor.toFixed(3)),
    estimatedYieldTonPerHectare: Number(perHectare.toFixed(2)),
    estimatedTotalYieldTon: Number((perHectare * area).toFixed(2)),
    notes:
      dFactor < 1
        ? "Estimate reduced due to detected disease. Treating promptly per the recommended medicine can recover some of this loss."
        : "No disease-related yield loss detected in the current diagnosis.",
  };
}

module.exports = { predictYield, BASELINE_YIELD_TON_PER_HECTARE };
