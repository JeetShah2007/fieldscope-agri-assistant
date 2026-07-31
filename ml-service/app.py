"""
FastAPI service that serves the trained leaf-disease CNN.
Run: uvicorn app:app --host 0.0.0.0 --port 8000
"""
import json
from pathlib import Path

import torch
import torch.nn.functional as F
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from torchvision import transforms

from model import LeafCNN

BASE_DIR = Path(__file__).parent
IMG_SIZE = 64

with open(BASE_DIR / "classes.json") as f:
    CLASSES = json.load(f)

with open(BASE_DIR / "disease_info.json") as f:
    DISEASE_INFO = json.load(f)

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = LeafCNN(len(CLASSES))
model.load_state_dict(torch.load(BASE_DIR / "model.pth", map_location=DEVICE))
model.to(DEVICE)
model.eval()

transform = transforms.Compose([
    transforms.Resize((IMG_SIZE, IMG_SIZE)),
    transforms.ToTensor(),
])

app = FastAPI(title="Leaf Disease Detection Service")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok", "classes": len(CLASSES), "device": str(DEVICE)}


@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    try:
        img_bytes = await file.read()
        image = Image.open(__import__("io").BytesIO(img_bytes)).convert("RGB")
    except Exception:
        raise HTTPException(status_code=400, detail="Could not read image file")

    tensor = transform(image).unsqueeze(0).to(DEVICE)
    with torch.no_grad():
        logits = model(tensor)
        probs = F.softmax(logits, dim=1)[0]

    top5_idx = torch.argsort(probs, descending=True)[:5]
    top5 = [
        {"label": CLASSES[i], "confidence": round(float(probs[i]), 4)}
        for i in top5_idx
    ]

    predicted_label = CLASSES[int(top5_idx[0])]
    info = DISEASE_INFO.get(predicted_label, {})

    return {
        "predicted_label": predicted_label,
        "confidence": top5[0]["confidence"],
        "crop": info.get("crop", "Unknown"),
        "disease": info.get("disease", predicted_label),
        "disease_type": info.get("type", "unknown"),
        "symptoms": info.get("symptoms", ""),
        "medicine": info.get("medicine", ""),
        "fertilizer": info.get("fertilizer", ""),
        "prevention": info.get("prevention", ""),
        "products": info.get("products", []),
        "top5": top5,
        "supported_crops": sorted({v["crop"] for v in DISEASE_INFO.values()}),
    }