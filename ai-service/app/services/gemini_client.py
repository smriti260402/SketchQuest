import json
import os
import re

from app.prompts.challenge_generation import (
    CHALLENGE_SYSTEM_PROMPT,
    CHALLENGE_USER_TEMPLATE,
    FEEDBACK_SYSTEM_PROMPT,
    FEEDBACK_USER_TEMPLATE,
)
from app.services.token_monitor import TokenUsage


def _extract_json(text: str) -> dict:
    text = text.strip()
    match = re.search(r"\{[\s\S]*\}", text)
    if match:
        return json.loads(match.group())
    return json.loads(text)


def _call_gemini(system: str, user: str) -> tuple[dict, TokenUsage | None]:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or api_key.startswith("your-"):
        return None, None

    try:
        import google.generativeai as genai

        genai.configure(api_key=api_key)
        model_name = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
        model = genai.GenerativeModel(
            model_name=model_name,
            system_instruction=system,
        )
        response = model.generate_content(
            user,
            generation_config=genai.GenerationConfig(
                temperature=0.8,
                max_output_tokens=400,
                response_mime_type="application/json",
            ),
        )
        content = response.text or "{}"
        usage = TokenUsage(
            prompt_tokens=response.usage_metadata.prompt_token_count if response.usage_metadata else 0,
            completion_tokens=response.usage_metadata.candidates_token_count if response.usage_metadata else 0,
            model=model_name,
        )
        return _extract_json(content), usage
    except Exception:
        return None, None


def generate_challenge_gemini(
    difficulty: str,
    player_level: int,
    exclude_words: list[str],
) -> tuple[dict | None, TokenUsage | None]:
    user = CHALLENGE_USER_TEMPLATE.format(
        difficulty=difficulty,
        player_level=player_level,
        exclude_words=", ".join(exclude_words[:30]) or "none",
    )
    return _call_gemini(CHALLENGE_SYSTEM_PROMPT, user)


def generate_feedback_gemini(
    expected: str, predicted: str, confidence: float
) -> tuple[str | None, TokenUsage | None]:
    user = FEEDBACK_USER_TEMPLATE.format(
        expected=expected, predicted=predicted, confidence=confidence
    )
    data, usage = _call_gemini(FEEDBACK_SYSTEM_PROMPT, user)
    if data and "feedback" in data:
        return data["feedback"], usage
    if isinstance(data, str):
        return data, usage
    return None, usage
