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


def _call_openai(system: str, user: str) -> tuple[dict, TokenUsage | None]:
    api_key = os.getenv("OPENAI_API_KEY", "").strip()
    if not api_key or api_key.startswith("your-"):
        return None, None

    try:
        from openai import OpenAI

        client = OpenAI(api_key=api_key)
        model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
            temperature=0.8,
            max_tokens=400,
            response_format={"type": "json_object"},
        )
        content = response.choices[0].message.content or "{}"
        usage = TokenUsage(
            prompt_tokens=response.usage.prompt_tokens if response.usage else 0,
            completion_tokens=response.usage.completion_tokens if response.usage else 0,
            model=model,
        )
        return _extract_json(content), usage
    except Exception:
        return None, None


def generate_challenge_openai(
    difficulty: str,
    player_level: int,
    exclude_words: list[str],
) -> tuple[dict | None, TokenUsage | None]:
    user = CHALLENGE_USER_TEMPLATE.format(
        difficulty=difficulty,
        player_level=player_level,
        exclude_words=", ".join(exclude_words[:30]) or "none",
    )
    return _call_openai(CHALLENGE_SYSTEM_PROMPT, user)


def generate_feedback_openai(
    expected: str, predicted: str, confidence: float
) -> tuple[str | None, TokenUsage | None]:
    user = FEEDBACK_USER_TEMPLATE.format(
        expected=expected, predicted=predicted, confidence=confidence
    )
    data, usage = _call_openai(FEEDBACK_SYSTEM_PROMPT, user)
    if data and "feedback" in data:
        return data["feedback"], usage
    if isinstance(data, str):
        return data, usage
    return None, usage
