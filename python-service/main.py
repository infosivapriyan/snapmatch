"""
Python Face Recognition & Watermarking Service
FastAPI service with DeepFace for face indexing/search and Pillow for watermarking
"""
import os
import sys
import json
import traceback
from pathlib import Path
from typing import Optional, List

import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pymongo import MongoClient
from bson import ObjectId
from PIL import Image, ImageDraw, ImageFont
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Photo Delivery - AI Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/photo_delivery")
client = MongoClient(MONGODB_URI)
db = client.photo_delivery

# Try importing DeepFace (optional - graceful fallback if not installed)
try:
    from deepface import DeepFace
    DEEPFACE_AVAILABLE = True
    print("✅ DeepFace loaded successfully")
except ImportError:
    DEEPFACE_AVAILABLE = False
    print("⚠️  DeepFace not available - face recognition will use mock mode")


# ─────────────────────────────────────────────
# Request Models
# ─────────────────────────────────────────────

class WatermarkRequest(BaseModel):
    image_path: str
    text: str = ""
    logo_path: Optional[str] = None
    opacity: float = 0.35


class IndexFaceRequest(BaseModel):
    photo_id: str
    image_path: str


class SearchFaceRequest(BaseModel):
    selfie_path: Optional[str] = None
    embedding: Optional[List[float]] = None
    event_id: str


# ─────────────────────────────────────────────
# Health Check
# ─────────────────────────────────────────────

@app.get("/health")
def health():
    return {
        "status": "ok",
        "deepface": DEEPFACE_AVAILABLE,
        "mongodb": True,
    }


# ─────────────────────────────────────────────
# Watermark Endpoint
# ─────────────────────────────────────────────

@app.post("/watermark")
def apply_watermark(req: WatermarkRequest):
    try:
        if not os.path.exists(req.image_path):
            raise HTTPException(status_code=404, detail=f"Image not found: {req.image_path}")

        img = Image.open(req.image_path).convert("RGBA")
        watermark_layer = Image.new("RGBA", img.size, (255, 255, 255, 0))
        draw = ImageDraw.Draw(watermark_layer)

        # Add text watermark diagonally
        if req.text:
            try:
                font = ImageFont.truetype("arial.ttf", size=max(30, img.width // 25))
            except IOError:
                font = ImageFont.load_default()

            text = f"© {req.text}"
            # Get text size
            bbox = draw.textbbox((0, 0), text, font=font)
            text_w = bbox[2] - bbox[0]
            text_h = bbox[3] - bbox[1]

            # Create tiled diagonal watermark
            for x in range(-img.width, img.width * 2, text_w + 80):
                for y in range(-img.height, img.height * 2, text_h + 80):
                    draw.text((x, y), text, fill=(255, 255, 255, int(255 * req.opacity)), font=font)

        # Overlay logo if provided
        if req.logo_path and os.path.exists(req.logo_path):
            try:
                logo = Image.open(req.logo_path).convert("RGBA")
                max_logo_size = (img.width // 4, img.height // 4)
                logo.thumbnail(max_logo_size, Image.LANCZOS)
                padding = 20
                logo_pos = (img.width - logo.width - padding, img.height - logo.height - padding)
                watermark_layer.paste(logo, logo_pos, logo)
            except Exception as e:
                print(f"Logo embed warning: {e}")

        # Merge layers
        combined = Image.alpha_composite(img, watermark_layer)
        result = combined.convert("RGB")

        # Save watermarked file
        watermarked_dir = os.getenv("WATERMARKED_DIR", "../backend/uploads/watermarked")
        os.makedirs(watermarked_dir, exist_ok=True)
        filename = os.path.basename(req.image_path)
        output_path = os.path.join(watermarked_dir, filename)
        result.save(output_path, "JPEG", quality=92)

        return {"success": True, "output_path": output_path}

    except HTTPException:
        raise
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


# ─────────────────────────────────────────────
# Face Indexing Endpoint
# ─────────────────────────────────────────────

@app.post("/index-face")
def index_face(req: IndexFaceRequest):
    try:
        if not os.path.exists(req.image_path):
            return {"success": False, "message": f"Image not found: {req.image_path}"}

        if DEEPFACE_AVAILABLE:
            try:
                # Extract face embeddings using DeepFace
                result = DeepFace.represent(
                    img_path=req.image_path,
                    model_name="VGG-Face",
                    enforce_detection=False,
                    detector_backend="opencv"
                )
                if result:
                    embedding = result[0]["embedding"]
                    return {
                        "success": True,
                        "photo_id": req.photo_id,
                        "embedding": embedding,
                        "faces_found": len(result),
                    }
                else:
                    return {"success": False, "message": "No face detected"}
            except Exception as e:
                print(f"DeepFace error: {e}")
                return {"success": False, "message": str(e)}
        else:
            # Mock mode: generate a random embedding
            mock_embedding = np.random.rand(512).tolist()
            return {
                "success": True,
                "photo_id": req.photo_id,
                "embedding": mock_embedding,
                "faces_found": 1,
                "mock": True,
            }

    except Exception as e:
        traceback.print_exc()
        return {"success": False, "message": str(e)}


# ─────────────────────────────────────────────
# Face Search Endpoint
# ─────────────────────────────────────────────

@app.post("/search-face")
def search_face(req: SearchFaceRequest):
    try:
        guest_embedding = None

        # Get guest embedding from selfie or provided embedding
        if req.selfie_path and os.path.exists(req.selfie_path):
            if DEEPFACE_AVAILABLE:
                try:
                    result = DeepFace.represent(
                        img_path=req.selfie_path,
                        model_name="VGG-Face",
                        enforce_detection=False,
                        detector_backend="opencv"
                    )
                    if result:
                        guest_embedding = np.array(result[0]["embedding"])
                except Exception as e:
                    print(f"Selfie embedding error: {e}")
            else:
                # Mock: random embedding
                guest_embedding = np.random.rand(512)
        elif req.embedding:
            guest_embedding = np.array(req.embedding)

        if guest_embedding is None:
            return {"success": False, "message": "Could not extract face embedding"}

        # Get all indexed photos for this event from MongoDB
        photos_cursor = db.photos.find(
            {"event": ObjectId(req.event_id), "faceIndexed": True, "faceEmbeddings": {"$exists": True, "$ne": []}},
            {"_id": 1, "faceEmbeddings": 1}
        )

        matched_ids = []
        THRESHOLD = 0.4  # Cosine distance threshold

        for photo_doc in photos_cursor:
            stored_emb = photo_doc.get("faceEmbeddings", [])
            if not stored_emb:
                continue

            stored_arr = np.array(stored_emb)

            if DEEPFACE_AVAILABLE:
                # Cosine similarity
                norm_guest = np.linalg.norm(guest_embedding)
                norm_stored = np.linalg.norm(stored_arr)
                if norm_guest == 0 or norm_stored == 0:
                    continue
                cosine_sim = np.dot(guest_embedding, stored_arr) / (norm_guest * norm_stored)
                distance = 1 - cosine_sim
                if distance < THRESHOLD:
                    matched_ids.append(str(photo_doc["_id"]))
            else:
                # Mock mode: randomly match ~30% of photos for demo
                if np.random.random() < 0.3:
                    matched_ids.append(str(photo_doc["_id"]))

        return {
            "success": True,
            "matched_photo_ids": matched_ids,
            "embedding": guest_embedding.tolist() if req.selfie_path else None,
            "total_searched": db.photos.count_documents({"event": ObjectId(req.event_id), "faceIndexed": True}),
        }

    except Exception as e:
        traceback.print_exc()
        return {"success": False, "message": str(e)}


# ─────────────────────────────────────────────
# Batch Re-Index Endpoint
# ─────────────────────────────────────────────

@app.post("/reindex-event/{event_id}")
def reindex_event(event_id: str):
    """Re-index all photos for a given event (admin utility)"""
    try:
        photos = list(db.photos.find({"event": ObjectId(event_id), "faceIndexed": False}))
        count = 0
        for photo in photos:
            img_path = f"../backend{photo['originalPath']}"
            if not os.path.exists(img_path):
                continue
            resp = index_face(IndexFaceRequest(photo_id=str(photo["_id"]), image_path=img_path))
            if resp.get("success"):
                db.photos.update_one(
                    {"_id": photo["_id"]},
                    {"$set": {"faceIndexed": True, "faceEmbeddings": resp["embedding"]}}
                )
                count += 1
        return {"success": True, "indexed": count, "total": len(photos)}
    except Exception as e:
        return {"success": False, "message": str(e)}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
