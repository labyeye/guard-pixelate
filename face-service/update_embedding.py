"""
After calling /face/register, paste the returned embedding here
to save it back to MongoDB so /face/verify can find the parent.

Usage:
  python update_embedding.py <parent_id> <embedding_json_file>

Or edit PARENT_ID and EMBEDDING below and run directly.
"""
import asyncio
import sys
import json
import os
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId

load_dotenv()
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/nestguard")


async def update(parent_id: str, embedding: list):
    client = AsyncIOMotorClient(MONGODB_URI)
    db = client["nestguard"]
    result = await db["parents"].update_one(
        {"_id": ObjectId(parent_id)},
        {"$set": {"faceEmbedding": embedding, "faceRegistered": True}},
    )
    if result.modified_count:
        print(f"✅ Embedding saved for parent {parent_id}")
    else:
        print(f"❌ Parent {parent_id} not found")
    client.close()


if __name__ == "__main__":
    if len(sys.argv) == 3:
        pid = sys.argv[1]
        with open(sys.argv[2]) as f:
            data = json.load(f)
        embedding = data.get("embedding") or data
    else:
        # ── Edit these manually ──────────────────────────────────────────
        pid = "PASTE_PARENT_ID_HERE"
        embedding = []  # paste the embedding list from /face/register response
        # ────────────────────────────────────────────────────────────────
        if not embedding:
            print("Edit PARENT_ID and EMBEDDING in this file, or pass args:")
            print("  python update_embedding.py <parent_id> <embedding.json>")
            raise SystemExit(1)

    asyncio.run(update(pid, embedding))
