from typing import Any, Dict

from app.extraction.constraint_extractor import extract_constraints
from app.extraction.deadline_extractor import extract_deadlines
from app.extraction.feature_extractor import extract_features
from app.extraction.responsibility_extractor import extract_responsibilities


def extract_all_signals(preprocessed: Dict[str, Any]) -> Dict[str, Any]:
    text = preprocessed["cleaned"]
    sentences = preprocessed["sentences"]

    features = extract_features(text, sentences)
    deadlines = extract_deadlines(text, sentences)
    constraints = extract_constraints(text, sentences)
    responsibilities = extract_responsibilities(text, sentences)

    return {
        "domain": preprocessed["domain"],
        "sentences": sentences,
        "features": features,
        "deadlines": deadlines,
        "constraints": constraints,
        "responsibilities": responsibilities,
    }
