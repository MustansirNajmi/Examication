from fastapi import APIRouter, Query
from app.db.client import db_client

router = APIRouter(prefix="/search", tags=["search"])


@router.get("/topics")
async def search_topics(q: str = Query(..., min_length=2)):

    regex = {"$regex": q, "$options": "i"}

    # topics are embedded inside subjects.units.topics
    subjects = await db_client.db.subjects.find(
        {"is_deleted": {"$ne": True},
         "units.topics.name": regex},
        {"subject_name": 1, "units": 1}
    ).to_list(length=50)

    results = []

    for subj in subjects:
        for unit in subj.get("units", []):
            for topic in unit.get("topics", []):
                if q.lower() in topic["name"].lower():
                    results.append({
                        "subject_id": str(subj["_id"]),
                        "subject_name": subj["subject_name"],
                        "topic_id": str(topic["_id"]),
                        "topic_name": topic["name"],
                        "unit_number": unit["unit_number"]
                    })

    return results
