import json
from pathlib import Path

from openai import OpenAI
from pydantic import BaseModel, Field, ValidationError

from app.config import settings
from app.services.session_store import QuestionInternal

PROMPTS_DIR = Path(__file__).resolve().parent.parent / "prompts"


class GeneratedQuestion(BaseModel):
    statement: str
    options: list[str] = Field(min_length=4, max_length=4)
    correct_index: int = Field(ge=0, le=3)
    area: str = Field(min_length=1, max_length=80)


class GeneratedQuizPayload(BaseModel):
    questions: list[GeneratedQuestion] = Field(min_length=10, max_length=10)


class GuidanceItem(BaseModel):
    area: str
    guidance: str


class GuidancePayload(BaseModel):
    expert_areas: list[GuidanceItem] = Field(min_length=1)


JSON_OBJECT_FORMAT = {"type": "json_object"}

QUIZ_JSON_SHAPE = """\
{"questions": [{"statement": "string", "options": ["A", "B", "C", "D"], "correct_index": 0, "area": "Science"}]}
Exactly 10 items in "questions". correct_index is 0-3. Each options array has exactly 4 strings."""

GUIDANCE_JSON_SHAPE = """\
{"expert_areas": [{"area": "string", "guidance": "string"}]}
One entry per strong area requested."""


def _load_prompt(name: str) -> str:
    return (PROMPTS_DIR / name).read_text(encoding="utf-8")


def _client() -> OpenAI:
    api_key = settings.llm_api_key
    if not api_key:
        raise ValueError(
            "OPENROUTER_API_KEY is not configured. "
            "Get a key at https://openrouter.ai/keys"
        )
    headers: dict[str, str] = {}
    if settings.openrouter_http_referer:
        headers["HTTP-Referer"] = settings.openrouter_http_referer
    if settings.openrouter_app_title:
        headers["X-Title"] = settings.openrouter_app_title

    return OpenAI(
        api_key=api_key,
        base_url=settings.openrouter_base_url,
        default_headers=headers or None,
    )


def _parse_json_content(content: str) -> dict:
    text = content.strip()
    if text.startswith("```"):
        lines = text.split("\n")
        lines = [line for line in lines if not line.strip().startswith("```")]
        text = "\n".join(lines)
    return json.loads(text)


def _to_internal_questions(items: list[GeneratedQuestion]) -> list[QuestionInternal]:
    result: list[QuestionInternal] = []
    for i, item in enumerate(items):
        result.append(
            QuestionInternal(
                id=str(i + 1),
                statement=item.statement.strip(),
                options=(
                    item.options[0].strip(),
                    item.options[1].strip(),
                    item.options[2].strip(),
                    item.options[3].strip(),
                ),
                correct_index=item.correct_index,
                area=item.area.strip(),
            )
        )
    return result


async def generate_quiz(topic: str) -> list[QuestionInternal]:
    system_prompt = (
        _load_prompt("generate_quiz.txt")
        + "\n\nRespond with a single JSON object. Shape:\n"
        + QUIZ_JSON_SHAPE
    )
    user_prompt = f"Topic: {topic.strip()}"

    last_error: str | None = None

    for attempt in range(2):
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ]
        if last_error:
            messages.append(
                {
                    "role": "user",
                    "content": f"Previous response failed validation: {last_error}. Return valid JSON with exactly 10 questions.",
                }
            )

        response = _client().chat.completions.create(
            model=settings.llm_model,
            messages=messages,
            response_format=JSON_OBJECT_FORMAT,
        )
        raw = response.choices[0].message.content or "{}"
        try:
            data = _parse_json_content(raw)
            payload = GeneratedQuizPayload.model_validate(data)
            return _to_internal_questions(payload.questions)
        except (json.JSONDecodeError, ValidationError) as exc:
            last_error = str(exc)

    raise ValueError(f"Failed to generate valid quiz: {last_error}")


async def generate_guidance(
    topic: str,
    top_areas: list[str],
    score: int,
    total: int,
) -> list[GuidanceItem]:
    system_prompt = (
        _load_prompt("guidance.txt")
        + "\n\nRespond with a single JSON object. Shape:\n"
        + GUIDANCE_JSON_SHAPE
    )
    areas_text = ", ".join(top_areas) if top_areas else "General Knowledge"
    user_prompt = (
        f"Quiz topic: {topic}\n"
        f"Score: {score}/{total}\n"
        f"Strong areas (expertise): {areas_text}\n"
        f"Provide guidance for each listed area."
    )

    last_error: str | None = None

    for attempt in range(2):
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ]
        if last_error:
            messages.append(
                {
                    "role": "user",
                    "content": f"Validation error: {last_error}. Return valid JSON.",
                }
            )

        response = _client().chat.completions.create(
            model=settings.llm_model,
            messages=messages,
            response_format=JSON_OBJECT_FORMAT,
        )
        raw = response.choices[0].message.content or "{}"
        try:
            data = _parse_json_content(raw)
            payload = GuidancePayload.model_validate(data)
            return payload.expert_areas
        except (json.JSONDecodeError, ValidationError) as exc:
            last_error = str(exc)

    raise ValueError(f"Failed to generate guidance: {last_error}")
