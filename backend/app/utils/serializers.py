from bson import ObjectId

def serialize_doc(doc):
    if not doc: return None
    if isinstance(doc, dict):
        return {
            k: str(v) if isinstance(v, ObjectId) else v
            for k, v in doc.items()
        }
    return doc
