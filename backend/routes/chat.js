const express = require("express");
const { authenticate } = require("../middleware/auth");
const { readData } = require("../utils/jsonDb");
const { chatReply } = require("../services/llm");

const router = express.Router();

// POST /api/chat  { messages: [{role, content}], diagnosisId?: string }
router.post("/", authenticate, async (req, res) => {
  const { messages, diagnosisId } = req.body;
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "messages array is required" });
  }

  let diagnosisContext = null;
  const diagnoses = readData("diagnoses.json");
  if (diagnosisId) {
    diagnosisContext = diagnoses.find((d) => d.id === diagnosisId && d.userId === req.user.id) || null;
  } else {
    const mine = diagnoses
      .filter((d) => d.userId === req.user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    diagnosisContext = mine[0] || null;
  }

  try {
    const { reply, source } = await chatReply(messages, diagnosisContext);
    res.json({ reply, source });
  } catch (err) {
    // chatReply already falls back to an offline responder internally, so
    // reaching this block means something more fundamental broke (bad input,
    // etc), not a missing API key.
    console.error("Chat error:", err.message);
    res.status(502).json({ error: "Chat failed unexpectedly.", detail: err.message });
  }
});

module.exports = router;
