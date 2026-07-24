const express = require("express");
const { authenticate } = require("../middleware/auth");
const { readData } = require("../utils/jsonDb");
const { predictYield } = require("../services/yieldService");
const { getForecast, assessDiseaseRisk } = require("../services/weatherService");

const router = express.Router();

// POST /api/yield  { diagnosisId?, crop?, areaHectares, place? }
// Uses the most recent diagnosis (or a specified one) plus optional live
// weather for the given place to produce a yield estimate.
router.post("/", authenticate, async (req, res) => {
  const { diagnosisId, crop, areaHectares, place } = req.body;

  let diagnosis = null;
  const diagnoses = readData("diagnoses.json");
  if (diagnosisId) {
    diagnosis = diagnoses.find((d) => d.id === diagnosisId && d.userId === req.user.id);
  } else {
    const mine = diagnoses
      .filter((d) => d.userId === req.user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    diagnosis = mine[0] || null;
  }

  let weatherDailyWithRisk = null;
  if (place) {
    try {
      const forecast = await getForecast(place);
      weatherDailyWithRisk = assessDiseaseRisk(forecast);
    } catch (err) {
      // Weather is optional for yield estimation; continue without it.
      console.warn("Yield route: weather lookup failed:", err.message);
    }
  }

  const result = predictYield({
    crop: crop || (diagnosis ? diagnosis.crop : "Tomato"),
    diseaseType: diagnosis ? diagnosis.diseaseType : "none",
    confidence: diagnosis ? diagnosis.confidence : 0,
    areaHectares,
    weatherDailyWithRisk,
  });

  res.json({
    ...result,
    basedOnDiagnosisId: diagnosis ? diagnosis.id : null,
    weatherConsidered: Boolean(weatherDailyWithRisk),
  });
});

module.exports = router;
