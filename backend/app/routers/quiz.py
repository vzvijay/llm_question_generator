from collections import Counter

from fastapi import APIRouter, HTTPException

from app.models.schemas import (
    AreaCount,
    GenerateQuizRequest,
    GenerateQuizResponse,
    GuidanceRequest,
    GuidanceResponse,
    ExpertAreaGuidance,
    QuestionPublic,
    ScoreQuizRequest,
    ScoreQuizResponse,
)
from openai import OpenAIError

from app.services import llm
from app.services.llm_errors import http_exception_from_llm
from app.services.session_store import session_store

router = APIRouter(prefix="/api/quiz", tags=["quiz"])


def _public_questions(session) -> list[QuestionPublic]:
    return [
        QuestionPublic(
            id=q.id,
            statement=q.statement,
            options=q.options,
        )
        for q in session.questions
    ]


def _compute_score(session, answers: list) -> ScoreQuizResponse:
    answer_map = {a.question_id: a.selected_index for a in answers}
    if len(answer_map) != len(session.questions):
        raise HTTPException(
            status_code=400,
            detail="Please answer all 10 questions",
        )

    question_ids = {q.id for q in session.questions}
    if set(answer_map.keys()) != question_ids:
        raise HTTPException(status_code=400, detail="Invalid question IDs in answers")

    score = 0
    correct_areas: list[str] = []

    for q in session.questions:
        selected = answer_map.get(q.id)
        if selected is None:
            continue
        if selected == q.correct_index:
            score += 1
            correct_areas.append(q.area)

    area_counts = Counter(correct_areas)
    by_area = [
        AreaCount(area=area, count=count)
        for area, count in sorted(
            area_counts.items(),
            key=lambda x: (-x[1], x[0]),
        )
    ]
    top_areas = by_area[:3]
    top_area_names = [a.area for a in top_areas]

    session_store.set_score_result(
        session.session_id,
        top_area_names,
        score,
    )

    return ScoreQuizResponse(
        score=score,
        total=len(session.questions),
        top_areas=top_areas,
        by_area=by_area,
    )


@router.post("/generate", response_model=GenerateQuizResponse)
async def generate_quiz(body: GenerateQuizRequest) -> GenerateQuizResponse:
    try:
        questions = await llm.generate_quiz(body.topic)
    except (ValueError, OpenAIError) as exc:
        raise http_exception_from_llm(exc) from exc

    session = session_store.create(body.topic.strip(), questions)
    return GenerateQuizResponse(
        session_id=session.session_id,
        questions=_public_questions(session),
    )


@router.post("/score", response_model=ScoreQuizResponse)
async def score_quiz(body: ScoreQuizRequest) -> ScoreQuizResponse:
    session = session_store.get(body.session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found or expired")

    return _compute_score(session, body.answers)


@router.post("/guidance", response_model=GuidanceResponse)
async def get_guidance(body: GuidanceRequest) -> GuidanceResponse:
    session = session_store.get(body.session_id)
    if session is None:
        raise HTTPException(status_code=404, detail="Session not found or expired")

    top_areas = body.top_areas or session.top_areas
    if not top_areas and session.top_areas:
        top_areas = session.top_areas

    if not top_areas:
        top_areas = ["General Knowledge"]

    score = session.score if session.score is not None else 0
    total = len(session.questions)

    try:
        items = await llm.generate_guidance(
            topic=session.topic,
            top_areas=top_areas,
            score=score,
            total=total,
        )
    except (ValueError, OpenAIError) as exc:
        raise http_exception_from_llm(exc) from exc

    return GuidanceResponse(
        expert_areas=[
            ExpertAreaGuidance(area=item.area, guidance=item.guidance)
            for item in items
        ],
    )
