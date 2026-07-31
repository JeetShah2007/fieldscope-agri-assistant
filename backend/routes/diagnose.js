const express = require("express");
const multer = require("multer");
const path = require("path");
const { randomUUID } = require("crypto");
const { authenticate } = require("../middleware/auth");
const { readData, writeData } = require("../utils/jsonDb");
const { classifyLeaf } = require("../services/mlService");
const { explainDiagnosis } = require("../services/llm");

const router = express.Router();

const upload = multer({
  dest: path.join(__dirname, "..", "uploads"),
  limits: { fileSize: 8 * 1024 * 1024 }, // 8MB
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files are allowed"));
    }
    cb(null, true);
  },
});

// POST /api/diagnose  (multipart form field: "image")
router.post("/", authenticate, upload.single("image"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No image file uploaded (field name must be 'image')" });
  }

  try {
    const prediction = await classifyLeaf(req.file.path, req.file.originalname);

    let explanation = "";
    try {
      explanation = await explainDiagnosis(prediction);
    } catch (llmErr) {
      // If the LLM call fails (e.g. missing API key), still return the raw
      // CV prediction so the app remains usable.
      explanation = `${prediction.disease} detected on ${prediction.crop} (${(prediction.confidence * 100).toFixed(1)}% confidence). Medicine: ${prediction.medicine} Fertilizer: ${prediction.fertilizer} Prevention: ${prediction.prevention}`;
    }

    const record = {
      id: randomUUID(),
      userId: req.user.id,
      crop: prediction.crop,
      disease: prediction.disease,
      diseaseType: prediction.disease_type,
      confidence: prediction.confidence,
      symptoms: prediction.symptoms,
      medicine: prediction.medicine,
      fertilizer: prediction.fertilizer,
      prevention: prediction.prevention,
      products: prediction.products || [],
      explanation,
      top5: prediction.top5,
      createdAt: new Date().toISOString(),
    };

    const diagnoses = readData("diagnoses.json");
    diagnoses.push(record);
    writeData("diagnoses.json", diagnoses);

    res.status(201).json(record);
  } catch (err) {
    console.error("Diagnosis error:", err.message);
    res.status(502).json({ error: "Diagnosis failed. Is the ML service running?", detail: err.message });
  }
});

// GET /api/diagnose/history
router.get("/history", authenticate, (req, res) => {
  const diagnoses = readData("diagnoses.json");
  const mine = diagnoses
    .filter((d) => d.userId === req.user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(mine);
});

// DELETE /api/diagnose/history - clears only the current user's own records
router.delete("/history", authenticate, (req, res) => {
  const diagnoses = readData("diagnoses.json");
  const remaining = diagnoses.filter((d) => d.userId !== req.user.id);
  writeData("diagnoses.json", remaining);
  res.json({ cleared: diagnoses.length - remaining.length });
});

module.exports = router;