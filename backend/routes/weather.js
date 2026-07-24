const express = require("express");
const { authenticate } = require("../middleware/auth");
const { getForecast, assessDiseaseRisk } = require("../services/weatherService");

const router = express.Router();

// GET /api/weather?place=Surat
router.get("/", authenticate, async (req, res) => {
  const { place } = req.query;
  if (!place) {
    return res.status(400).json({ error: "place query param is required, e.g. ?place=Surat" });
  }

  try {
    const forecast = await getForecast(place);
    const dailyWithRisk = assessDiseaseRisk(forecast);
    res.json({ ...forecast, daily: dailyWithRisk });
  } catch (err) {
    console.error("Weather error:", err.message);
    res.status(502).json({ error: "Could not fetch weather", detail: err.message });
  }
});

module.exports = router;
