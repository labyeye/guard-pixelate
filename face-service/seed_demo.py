"""
Demo seed script for NestGuard face verification flow.
Run ONCE to insert a demo school + parent into MongoDB.
Then use the printed IDs to register & verify a face.
"""
import asyncio
import os
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from datetime import datetime

load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/nestguard")


async def seed():
    client = AsyncIOMotorClient(MONGODB_URI)
    db = client["nestguard"]

    # Clean up previous demo data
    await db["schools"].delete_many({"name": "Demo School"})
    await db["parents"].delete_many({"email": "demo.parent@nestguard.com"})

    # Insert demo school
    school_result = await db["schools"].insert_one({
        "_id": ObjectId(),
        "name": "Demo School",
        "address": "123 Main St",
        "status": "active",
        "createdAt": datetime.utcnow(),
    })
    school_id = school_result.inserted_id

    # Insert demo parent (no face yet — register step adds it)
    parent_result = await db["parents"].insert_one({
        "_id": ObjectId(),
        "name": "Demo Parent",
        "email": "demo.parent@nestguard.com",
        "phone": "+1234567890",
        "schoolId": school_id,
        "faceRegistered": False,
        "faceEmbedding": None,
        "status": "active",
        "createdAt": datetime.utcnow(),
    })
    parent_id = parent_result.inserted_id

    print("\n✅ Demo data seeded successfully!")
    print(f"   School ID : {school_id}")
    print(f"   Parent ID : {parent_id}")
    print("\n--- STEP 1: Register face ---")
    print(f'curl -X POST http://localhost:8000/face/register \\')
    print(f'  -F "parent_id={parent_id}" \\')
    print(f'  -F "file=@/path/to/your/photo.jpg"')
    print("\n--- STEP 2: Save the embedding from the response, then update parent ---")
    print("(The app does this automatically — or run update_embedding.py with the embedding)")
    print("\n--- STEP 3: Verify face ---")
    print(f'curl -X POST http://localhost:8000/face/verify \\')
    print(f'  -F "school_id={school_id}" \\')
    print(f'  -F "file=@/path/to/your/photo.jpg"')

    client.close()


if __name__ == "__main__":
    asyncio.run(seed())
