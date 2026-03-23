import logging
from .client import db_client
from pymongo import ASCENDING, TEXT


async def create_indexes():
    """
    Creates necessary indexes for performance and data integrity.
    """
    try:
        # USERS
        await db_client.db.users.create_index(
            [("email", ASCENDING)],
            unique=True,
            background=True  # prevents blocking
        )

        # SUBJECTS
        await db_client.db.subjects.create_index(
            [("course_code", ASCENDING)],
            unique=True,
            background=True,
            sparse=True
        )

        await db_client.db.subjects.create_index(
            [("subject_name", ASCENDING)],
            background=True
        )

        # UNITS
        await db_client.db.units.create_index(
            [("subject_id", ASCENDING)],
            background=True
        )

        # TOPICS
        await db_client.db.topics.create_index(
            [("unit_id", ASCENDING)],
            background=True
        )

        # QUESTIONS
        await db_client.db.questions.create_index(
            [("subject_id", ASCENDING)],
            background=True
        )

        await db_client.db.questions.create_index(
            [("topic_ids", ASCENDING)],
            background=True
        )

        await db_client.db.questions.create_index(
            [("unit_number", ASCENDING)],
            background=True
        )

        # Full-text search
        await db_client.db.questions.create_index(
            [("question_text", TEXT)],
            background=True
        )

        logging.info("Database indexes created/verified successfully.")

    except Exception as e:
        logging.error(f"Error creating indexes: {e}")
