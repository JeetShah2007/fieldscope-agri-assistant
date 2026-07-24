require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const authRoutes = require("./routes/auth");
const diagnoseRoutes = require("./routes/diagnose");
const chatRoutes = require("./routes/chat");
const weatherRoutes = require("./routes/weather");
const yieldRoutes = require("./routes/yield");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "agri-assistant-backend" });
});

app.use("/api/auth", authRoutes);
app.use("/api/diagnose", diagnoseRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/yield", yieldRoutes);

// Centralized error handler (e.g. multer file-size/type errors)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Agri Assistant backend running on http://localhost:${PORT}`);
});
