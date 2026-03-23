import re
from typing import List, Optional, Dict

def preprocess_text(text: str) -> set:
    """
    Normalizes text for similarity comparison.
    """
    text = text.lower()
    text = re.sub(r"[^\w\s]", "", text)

    words = text.split()
    normalized = set()

    for w in words:
        if w.endswith("s"):
            w = w[:-1]
        normalized.add(w)

    return normalized


def calculate_jaccard_similarity(text1: str, text2: str) -> float:
    words1 = preprocess_text(text1)
    words2 = preprocess_text(text2)

    if not words1 or not words2:
        return 0.0

    intersection = words1 & words2
    union = words1 | words2

    return len(intersection) / len(union)


def find_potential_duplicate(
    new_question: str,
    existing_questions: List[Dict],
    threshold: float = 0.8
) -> Optional[Dict]:
    """
    Returns the first question dict that crosses the similarity threshold.
    """
    for q in existing_questions:
        question_text = q.get("question_text")
        if not question_text:
            continue

        similarity = calculate_jaccard_similarity(new_question, question_text)
        if similarity >= threshold:
            return q

    return None
