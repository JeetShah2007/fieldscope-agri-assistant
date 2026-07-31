const axios = require("axios");

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";

function hasApiKey() {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

async function callClaude(messages, system) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY is not set in the environment");
  }

  const response = await axios.post(
    ANTHROPIC_API_URL,
    {
      model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6",
      max_tokens: 800,
      system,
      messages,
    },
    {
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      timeout: 30000,
    }
  );

  const textBlock = response.data.content.find((b) => b.type === "text");
  return textBlock ? textBlock.text : "";
}

// ---------------------------------------------------------------------------
// Offline fallback engine
//
// FieldScope should stay fully usable even if nobody has paid for an
// Anthropic API key. These functions produce grounded, farmer-friendly
// answers directly from the CNN prediction / diagnosis record on file,
// with no external API call at all. If ANTHROPIC_API_KEY *is* set, we
// prefer the real Claude call and only drop down to this engine if that
// call fails for some reason (network issue, rate limit, etc).
// ---------------------------------------------------------------------------

const CROP_FAMILY = {
  Tomato: "nightshade (Solanaceae) family",
  Potato: "nightshade (Solanaceae) family",
  "Corn (maize)": "grass/cereal family",
  Apple: "pome fruit (Rosaceae) family",
};

function formatFallbackExplanation(prediction) {
  const confPct = (prediction.confidence * 100).toFixed(1);
  const healthy = prediction.disease_type === "none" || /healthy/i.test(prediction.disease || "");

  const diagnosisLine = healthy
    ? `Good news — this ${prediction.crop} leaf looks healthy. The model is ${confPct}% confident.`
    : `This ${prediction.crop} leaf shows signs of ${prediction.disease} (${prediction.disease_type}). The model is ${confPct}% confident.`;

  const sections = [`Diagnosis: ${diagnosisLine}`];
  if (prediction.symptoms) {
    sections.push(`Symptoms: ${prediction.symptoms}`);
  }
  sections.push(
    `Medicine: ${prediction.medicine}`,
    `Fertilizer: ${prediction.fertilizer}`,
    `Prevention: ${prediction.prevention}`
  );
  return sections.join("\n\n");
}

function ruleBasedChatReply(history, diagnosisContext) {
  const lastUser = [...history].reverse().find((m) => m.role === "user");
  const text = (lastUser?.content || "").toLowerCase();
  // Plain substring match, except for very short greeting words (<=3 chars)
  // which get word-boundary matching so e.g. "hi" doesn't false-hit inside
  // "this". Longer stems (e.g. "fertiliz") intentionally stay as substrings
  // so they still match "fertilizer", "fertilizing", etc.
  const has = (...words) =>
    words.some((w) => (w.length <= 3 ? new RegExp(`\\b${w}\\b`).test(text) : text.includes(w)));

  const crop = diagnosisContext?.crop || "your crop";
  const disease = diagnosisContext?.disease || null;
  const isHealthy = disease && disease.toLowerCase() === "healthy";

  if (has("hi", "hello", "hey", "namaste")) {
    return diagnosisContext
      ? `Hi! I'm running in offline mode (no AI key configured), but I can still help using your last diagnosis: ${crop} — ${disease}. Ask me about watering, fertilizer, treatment, prevention, or what to plant next season.`
      : `Hi! I'm running in offline mode right now. Upload a leaf photo and I can ground my answers in the diagnosis, or ask a general growing question.`;
  }

  if (has("water", "irrigat")) {
    return !isHealthy && diagnosisContext
      ? `Water ${crop} at the base rather than overhead — wet leaves help ${disease} spread. Aim for 2.5-5cm per week, in the early morning, and let the topsoil dry slightly between waterings so the canopy isn't constantly humid.`
      : `Most crops like ${crop} do best with 2.5-5cm of water per week, delivered at the base of the plant in the early morning. Avoid wetting the foliage, since damp leaves invite fungal disease.`;
  }

  if (has("fertiliz", "nutrient", "npk")) {
    return diagnosisContext?.fertilizer
      ? `Based on your diagnosis: ${diagnosisContext.fertilizer}`
      : `A balanced NPK (10-10-10) is a safe base for most crops. Upload a leaf photo first for a fertilizer recommendation tailored to any disease detected.`;
  }

  if (has("medicine", "treat", "spray", "fungicide", "cure", "pesticide", "chemical")) {
    return diagnosisContext?.medicine
      ? `Recommended treatment: ${diagnosisContext.medicine}`
      : `I don't have a specific treatment on file yet — upload a leaf photo so I can identify the disease first and suggest the right product.`;
  }

  if (has("prevent", "avoid", "stop", "spread", "recur", "again")) {
    return diagnosisContext?.prevention
      ? `To prevent this going forward: ${diagnosisContext.prevention}`
      : `General prevention: rotate crops each season, water at the base rather than overhead, space plants for airflow, and remove infected plant debris promptly.`;
  }

  if (has("next season", "rotate", "rotation", "plant next", "what should i plant", "what to plant")) {
    const family = CROP_FAMILY[crop] || "the same plant family";
    return `To break the disease cycle, avoid replanting ${crop} or others from the ${family} in the same spot next season. A solid rotation is a legume (beans, peas) to rebuild soil nitrogen, then a different family the season after that.`;
  }

  if (has("weather", "rain", "humid", "temperature", "forecast")) {
    return `Check the Field Weather panel on your dashboard — rain and warm, humid days raise fungal disease risk. If several high-risk days are forecast in a row, it's worth applying a preventive fungicide spray before the wet spell arrives.`;
  }

  if (has("yield", "harvest", "how much")) {
    return `For a numeric estimate, try the Yield Prediction page — it factors in this diagnosis and, if you add a location, the local weather risk too.`;
  }

  if (diagnosisContext) {
    return `I'm running in offline mode (no AI key configured), so I answer using your diagnosis data for ${crop}${disease ? ` — ${disease}` : ""}. Try asking about watering, fertilizer, treatment, prevention, or crop rotation. For open-ended AI answers, add an ANTHROPIC_API_KEY on the backend.`;
  }

  return `I'm running in offline mode right now (no AI key configured). Upload a leaf photo so I can ground my answers in a real diagnosis, or ask about watering, fertilizer, treatment, or crop rotation for general advice.`;
}

// Turns a raw CNN prediction into a farmer-friendly explanation.
async function explainDiagnosis(prediction) {
  if (!hasApiKey()) {
    return formatFallbackExplanation(prediction);
  }

  const system = `You are an agricultural assistant helping farmers understand a leaf disease
diagnosis from a computer vision model. Be clear, practical, and encouraging. Use plain
language, avoid jargon where possible, and keep the response focused and actionable.
Structure your answer with short sections: Diagnosis, Symptoms, Medicine, Fertilizer, Prevention.
Ground your answer in the data provided; do not invent chemical names or doses beyond
what's given, but you may explain them in friendlier terms.`;

  const userMessage = `Crop: ${prediction.crop}
Detected condition: ${prediction.disease} (${prediction.disease_type})
Model confidence: ${(prediction.confidence * 100).toFixed(1)}%
Observed symptoms: ${prediction.symptoms || "not provided"}
Suggested medicine: ${prediction.medicine}
Suggested fertilizer: ${prediction.fertilizer}
Suggested prevention: ${prediction.prevention}

Write a short, farmer-friendly explanation of this diagnosis using the sections
Diagnosis, Symptoms, Medicine, Fertilizer, and Prevention.`;

  try {
    return await callClaude([{ role: "user", content: userMessage }], system);
  } catch (err) {
    console.warn("Claude explainDiagnosis failed, using offline fallback:", err.message);
    return formatFallbackExplanation(prediction);
  }
}

// Handles free-form farmer chat questions, grounded in their diagnosis history.
// Returns { reply, source } where source is "ai" or "offline" so the UI can
// show which mode answered the question.
async function chatReply(history, diagnosisContext) {
  if (!hasApiKey()) {
    return { reply: ruleBasedChatReply(history, diagnosisContext), source: "offline" };
  }

  const system = `You are an agricultural assistant chatting with a farmer. You have access to
their most recent leaf diagnosis (if any) as context. Answer their questions clearly and
practically, covering things like watering, fertilizer, weather-related risk, and next
season's crop planning when relevant. Keep answers concise and farmer-friendly.

${diagnosisContext ? `Most recent diagnosis on file:\n${JSON.stringify(diagnosisContext, null, 2)}` : "No diagnosis on file yet for this farmer."}`;

  try {
    const reply = await callClaude(history, system);
    return { reply, source: "ai" };
  } catch (err) {
    console.warn("Claude chatReply failed, using offline fallback:", err.message);
    return { reply: ruleBasedChatReply(history, diagnosisContext), source: "offline" };
  }
}

module.exports = { explainDiagnosis, chatReply, hasApiKey };