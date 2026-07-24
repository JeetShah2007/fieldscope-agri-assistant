"""
Trains a CNN leaf-disease classifier on a subset of the PlantVillage dataset.
Run: python3 train.py
Outputs: model.pth (weights) and classes.json (label list + crop/disease metadata)
"""
import json
import time
from pathlib import Path

import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader, random_split
from torchvision import datasets, transforms

from model import LeafCNN

DATA_DIR = Path("/home/claude/dataset_subset")
IMG_SIZE = 64
BATCH_SIZE = 32
EPOCHS = 10
VAL_SPLIT = 0.15
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

train_tf = transforms.Compose([
    transforms.Resize((IMG_SIZE, IMG_SIZE)),
    transforms.RandomHorizontalFlip(),
    transforms.RandomRotation(15),
    transforms.ColorJitter(brightness=0.2, contrast=0.2, saturation=0.2),
    transforms.ToTensor(),
])
val_tf = transforms.Compose([
    transforms.Resize((IMG_SIZE, IMG_SIZE)),
    transforms.ToTensor(),
])

full_ds = datasets.ImageFolder(str(DATA_DIR))
classes = full_ds.classes
n_val = int(len(full_ds) * VAL_SPLIT)
n_train = len(full_ds) - n_val
train_ds, val_ds = random_split(full_ds, [n_train, n_val], generator=torch.Generator().manual_seed(42))
train_ds.dataset = datasets.ImageFolder(str(DATA_DIR), transform=train_tf)
val_ds.dataset = datasets.ImageFolder(str(DATA_DIR), transform=val_tf)

train_loader = DataLoader(train_ds, batch_size=BATCH_SIZE, shuffle=True, num_workers=0)
val_loader = DataLoader(val_ds, batch_size=BATCH_SIZE, shuffle=False, num_workers=0)

print(f"Classes ({len(classes)}): {classes}")
print(f"Train: {n_train}  Val: {n_val}  Device: {DEVICE}")


model = LeafCNN(len(classes)).to(DEVICE)
criterion = nn.CrossEntropyLoss()
optimizer = optim.Adam(model.parameters(), lr=1e-3, weight_decay=1e-4)
scheduler = optim.lr_scheduler.StepLR(optimizer, step_size=6, gamma=0.5)

best_acc = 0.0
start = time.time()
for epoch in range(1, EPOCHS + 1):
    model.train()
    running_loss, correct, total = 0.0, 0, 0
    for imgs, labels in train_loader:
        imgs, labels = imgs.to(DEVICE), labels.to(DEVICE)
        optimizer.zero_grad()
        out = model(imgs)
        loss = criterion(out, labels)
        loss.backward()
        optimizer.step()
        running_loss += loss.item() * imgs.size(0)
        correct += (out.argmax(1) == labels).sum().item()
        total += imgs.size(0)
    train_loss = running_loss / total
    train_acc = correct / total

    model.eval()
    v_correct, v_total = 0, 0
    with torch.no_grad():
        for imgs, labels in val_loader:
            imgs, labels = imgs.to(DEVICE), labels.to(DEVICE)
            out = model(imgs)
            v_correct += (out.argmax(1) == labels).sum().item()
            v_total += imgs.size(0)
    val_acc = v_correct / v_total
    scheduler.step()
    elapsed = time.time() - start
    print(f"epoch {epoch:2d}/{EPOCHS}  train_loss={train_loss:.4f}  train_acc={train_acc:.3f}  val_acc={val_acc:.3f}  ({elapsed:.0f}s)")

    if val_acc > best_acc:
        best_acc = val_acc
        torch.save(model.state_dict(), "/home/claude/agri-assistant/ml-service/model.pth")

print(f"Best val accuracy: {best_acc:.3f}")

with open("/home/claude/agri-assistant/ml-service/classes.json", "w") as f:
    json.dump(classes, f, indent=2)
print("Saved model.pth and classes.json")
