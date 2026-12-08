import hashlib
import re
from functools import lru_cache
from typing import List

try:
    import nltk  # type: ignore
except ImportError:  # pragma: no cover - lightweight serverless fallback
    nltk = None

try:
    import spacy  # type: ignore
except ImportError:  # pragma: no cover - lightweight serverless fallback
    spacy = None


def make_id(prefix: str, seed: str) -> str:
    digest = hashlib.sha1(seed.encode("utf-8")).hexdigest()[:8]
    return f"{prefix}_{digest}"


def normalize_whitespace(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


@lru_cache(maxsize=1)
def get_nlp():
    """Load spaCy pipeline with graceful fallback to blank English sentencizer or None."""
    if spacy is None:
        return None
    try:
        nlp = spacy.load("en_core_web_sm")
        return nlp
    except Exception:
        nlp = spacy.blank("en")
        if "sentencizer" not in nlp.pipe_names:
            nlp.add_pipe("sentencizer")
        return nlp


@lru_cache(maxsize=1)
def ensure_nltk():
    """Ensure NLTK punkt tokenizer is available, without failing if offline or absent."""
    if nltk is None:
        return False
    for resource in ("tokenizers/punkt", "tokenizers/punkt_tab"):
        try:
            nltk.data.find(resource)
            return True
        except LookupError:
            pass
    return False


def _regex_split_sentences(text: str) -> List[str]:
    parts = re.split(r"(?<=[.!?])\s+", text)
    return [p.strip() for p in parts if p.strip()]


def split_sentences(text: str) -> List[str]:
    cleaned = text.replace("\r\n", "\n").strip()
    if not cleaned:
        return []

    raw_chunks = [chunk.strip() for chunk in re.split(r"\n+", cleaned) if chunk.strip()]
    sentences: List[str] = []

    nlp = get_nlp()
    use_nltk = ensure_nltk()

    for chunk in raw_chunks:
        line = re.sub(r"^[\-\*\u2022\d\.\)\s]+", "", chunk).strip() if re.match(r"^[\-\*\u2022]", chunk) else chunk
        if use_nltk and nltk is not None:
            try:
                sents = nltk.sent_tokenize(line)
            except Exception:
                sents = [s.text.strip() for s in nlp(line).sents] if nlp is not None else _regex_split_sentences(line)
        elif nlp is not None:
            sents = [s.text.strip() for s in nlp(line).sents]
        else:
            sents = _regex_split_sentences(line)

        for s in sents:
            s_norm = normalize_whitespace(s)
            if s_norm:
                sentences.append(s_norm)

    return sentences


def find_best_evidence(phrase: str, sentences: List[str], full_text: str) -> str:
    """Return exact substring or sentence from the original text supporting a phrase."""
    if not phrase:
        return ""
    lower_phrase = phrase.lower().strip()
    for sent in sentences:
        if lower_phrase in sent.lower():
            return sent
    tokens = [t for t in re.findall(r"[a-zA-Z0-9]+", lower_phrase) if len(t) > 2]
    best_sent = ""
    best_score = 0
    for sent in sentences:
        sent_l = sent.lower()
        score = sum(1 for tok in tokens if tok in sent_l)
        if score > best_score:
            best_score = score
            best_sent = sent
    if best_score > 0:
        return best_sent
    return sentences[0] if sentences else full_text[:160]
