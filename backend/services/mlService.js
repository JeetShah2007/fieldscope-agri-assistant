const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://localhost:8000";

// Sends an uploaded leaf image file to the Python FastAPI CNN service
// and returns the disease prediction plus agronomic metadata.
async function classifyLeaf(filePath, originalName) {
  const form = new FormData();
  form.append("file", fs.createReadStream(filePath), originalName || "leaf.jpg");

  const response = await axios.post(`${ML_SERVICE_URL}/predict`, form, {
    headers: form.getHeaders(),
    timeout: 30000,
  });

  return response.data;
}

module.exports = { classifyLeaf };
