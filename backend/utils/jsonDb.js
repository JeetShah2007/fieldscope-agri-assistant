const fs = require("fs");
const path = require("path");

function dataPath(fileName) {
  return path.join(__dirname, "..", "data", fileName);
}

function readData(fileName) {
  const filePath = dataPath(fileName);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, "[]");
  }
  const raw = fs.readFileSync(filePath, "utf-8");
  return raw.trim() ? JSON.parse(raw) : [];
}

function writeData(fileName, data) {
  const filePath = dataPath(fileName);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

module.exports = { readData, writeData };
