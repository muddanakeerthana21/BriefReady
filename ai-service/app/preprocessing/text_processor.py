import re
from typing import Any, Dict, List

from app.utils.text_helpers import get_nlp, normalize_whitespace, split_sentences


DOMAIN_KEYWORDS: Dict[str, List[str]] = {
    "ecommerce": [
        "e-commerce", "ecommerce", "online store", "shop", "cart", "checkout",
        "product", "products", "purchase", "buy", "order", "orders", "inventory",
        "catalog", "payment", "shipping", "delivery",
    ],
    "saas": [
        "saas", "subscription", "billing", "tenant", "workspace", "dashboard",
        "analytics", "api", "plan", "pricing tier", "team members", "role",
    ],
    "booking": [
        "booking", "appointment", "calendar", "schedule", "reservation",
        "slot", "availability", "reminder", "cancel",
    ],
    "marketplace": [
        "marketplace", "buyer", "seller", "vendor", "commission", "payout",
        "listing", "escrow",
    ],
    "portfolio_cms": [
        "portfolio", "blog", "cms", "article", "landing page", "brochure",
        "contact form", "gallery",
    ],
    "mobile_app": [
        "mobile app", "ios", "android", "push notification", "react native", "flutter",
    ],
}


def detect_domain(text: str) -> str:
    text_l = text.lower()
    scores: Dict[str, int] = {}
    for domain, kws in DOMAIN_KEYWORDS.items():
        scores[domain] = sum(1 for kw in kws if re.search(rf"\b{re.escape(kw)}\b", text_l))
    best_domain = max(scores, key=lambda d: scores[d])
    return best_domain if scores[best_domain] > 0 else "general_web"


def preprocess_text(text: str) -> Dict[str, Any]:
    cleaned = normalize_whitespace(text)
    sentences = split_sentences(text)
    nlp = get_nlp()

    clauses: List[Dict[str, Any]] = []
    noun_phrases: List[str] = []

    if nlp is not None:
        doc = nlp(cleaned)
        for sent in sentences:
            sent_doc = nlp(sent)
            pos_tags = [(tok.text, tok.pos_) for tok in sent_doc]
            clauses.append(
                {
                    "sentence": sent,
                    "lower": sent.lower(),
                    "tokens": [tok.text for tok in sent_doc],
                    "lemmas": [tok.lemma_.lower() if tok.lemma_ else tok.text.lower() for tok in sent_doc],
                    "pos": pos_tags,
                }
            )
        if doc.has_annotation("DEP"):
            noun_phrases = [chunk.text.strip() for chunk in doc.noun_chunks if len(chunk.text.strip()) > 2]
    else:
        for sent in sentences:
            tokens = re.findall(r"\w+|[^\w\s]", sent)
            clauses.append(
                {
                    "sentence": sent,
                    "lower": sent.lower(),
                    "tokens": tokens,
                    "lemmas": [t.lower() for t in tokens],
                    "pos": [(t, "") for t in tokens],
                }
            )

    return {
        "cleaned": cleaned,
        "sentences": sentences,
        "clauses": clauses,
        "noun_phrases": noun_phrases,
        "domain": detect_domain(cleaned),
    }
