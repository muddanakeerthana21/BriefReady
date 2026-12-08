import json
from typing import Any, Dict, Optional, Tuple
import httpx

from app.core.config import get_settings


SYSTEM_PROMPT = """You are a senior software requirement analyst inside BriefReady.
You are given a raw client message and deterministic rule-based NLP findings.
Strict rules:
1. NEVER fabricate client statements, deadlines, features, or decisions.
2. Only suggest additional missing categories, clarification questions, or executive summary phrasing grounded strictly in the provided text.
3. Return valid JSON with keys:
   - "summary": concise 2-sentence factual summary of the request and its readiness gaps.
   - "additionalQuestions": list of up to 3 objects {"question": str, "priority": "critical"|"important"|"optional", "category": str, "whyItMatters": str}
   - "additionalAssumptions": list of up to 2 objects {"statement": str, "riskIfWrong": str}
"""


async def enrich_with_llm(
    original_text: str,
    rule_summary: str,
    confirmed_titles: list[str],
    missing_titles: list[str],
) -> Tuple[Optional[Dict[str, Any]], Optional[str]]:
    settings = get_settings()
    if not settings.llm_api_key:
        return None, "LLM_API_KEY not configured; used deterministic rule-based NLP fallback."

    endpoint = f"{settings.llm_base_url.rstrip('/')}/chat/completions"
    payload = {
        "model": settings.llm_model,
        "temperature": 0.2,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {
                "role": "user",
                "content": json.dumps(
                    {
                        "clientRequest": original_text,
                        "confirmed": confirmed_titles,
                        "missing": missing_titles,
                        "baselineSummary": rule_summary,
                    }
                ),
            },
        ],
    }

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.post(
                endpoint,
                headers={
                    "Authorization": f"Bearer {settings.llm_api_key}",
                    "Content-Type": "application/json",
                },
                json=payload,
            )
            resp.raise_for_status()
            data = resp.json()
            content = data["choices"][0]["message"]["content"]
            parsed = json.loads(content)
            return parsed, None
    except Exception as exc:
        return None, f"LLM call failed ({type(exc).__name__}); used deterministic rule-based NLP fallback."
