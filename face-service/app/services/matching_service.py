import os
import logging
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from .embedding_service import cosine_similarity, extract_embedding

logger = logging.getLogger(__name__)

MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/nestguard")
MATCH_THRESHOLD = float(os.getenv("MATCH_THRESHOLD", "0.68"))

_client = None
_db = None


def get_db():
    global _client, _db
    if _db is None:
        _client = AsyncIOMotorClient(MONGODB_URI)
        _db = _client["nestguard"]
    return _db


async def find_matching_parent(probe_embedding: list, school_id: str) -> dict:
    """
    Compare probe embedding against all registered parents in a school.
    Returns best match above threshold or None.
    """
    db = get_db()
    # Debug: check all parents in school regardless of faceRegistered
    all_parents = await db["parents"].find(
        {"schoolId": ObjectId(school_id)},
        {"_id": 1, "name": 1, "faceRegistered": 1, "faceEmbedding": 1},
    ).to_list(length=None)
    logger.info(f"Total parents in school {school_id}: {len(all_parents)}")
    for p in all_parents:
        logger.info(f"  Parent '{p.get('name')}': faceRegistered={p.get('faceRegistered')}, hasEmbedding={bool(p.get('faceEmbedding'))}")

    parents = [p for p in all_parents if p.get("faceRegistered") is True and p.get("faceEmbedding")]
    logger.info(f"Parents eligible for matching: {len(parents)}")

    best_match = None
    best_score = 0.0

    for parent in parents:
        stored_embedding = parent.get("faceEmbedding")
        if not stored_embedding:
            continue
        score = cosine_similarity(probe_embedding, stored_embedding)
        if score > best_score:
            best_score = score
            best_match = parent

    confidence = round(best_score * 100, 2)

    if best_score >= MATCH_THRESHOLD and best_match:
        return {
            "matched": True,
            "parent_id": str(best_match["_id"]),
            "confidence": confidence,
        }

    return {
        "matched": False,
        "parent_id": None,
        "confidence": confidence,
    }
