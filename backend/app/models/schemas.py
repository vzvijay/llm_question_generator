from pydantic import BaseModel, Field


class GenerateQuizRequest(BaseModel):
    topic: str = Field(min_length=1, max_length=200)


class QuestionPublic(BaseModel):
    id: str
    statement: str
    options: tuple[str, str, str, str]


class GenerateQuizResponse(BaseModel):
    session_id: str
    questions: list[QuestionPublic]


class AnswerSubmission(BaseModel):
    question_id: str
    selected_index: int = Field(ge=0, le=3)


class ScoreQuizRequest(BaseModel):
    session_id: str
    answers: list[AnswerSubmission]


class AreaCount(BaseModel):
    area: str
    count: int


class ScoreQuizResponse(BaseModel):
    score: int
    total: int
    top_areas: list[AreaCount]
    by_area: list[AreaCount]


class GuidanceRequest(BaseModel):
    session_id: str
    top_areas: list[str] = Field(default_factory=list)


class ExpertAreaGuidance(BaseModel):
    area: str
    guidance: str


class GuidanceResponse(BaseModel):
    expert_areas: list[ExpertAreaGuidance]
