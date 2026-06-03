import time
import uuid
from dataclasses import dataclass, field

from app.config import settings


@dataclass
class QuestionInternal:
    id: str
    statement: str
    options: tuple[str, str, str, str]
    correct_index: int
    area: str


@dataclass
class QuizSession:
    session_id: str
    topic: str
    questions: list[QuestionInternal]
    created_at: float = field(default_factory=time.time)
    top_areas: list[str] = field(default_factory=list)
    score: int | None = None


class SessionStore:
    def __init__(self) -> None:
        self._sessions: dict[str, QuizSession] = {}

    def create(self, topic: str, questions: list[QuestionInternal]) -> QuizSession:
        self._evict_expired()
        if len(self._sessions) >= settings.session_max_count:
            oldest_id = min(
                self._sessions,
                key=lambda sid: self._sessions[sid].created_at,
            )
            del self._sessions[oldest_id]

        session_id = str(uuid.uuid4())
        session = QuizSession(
            session_id=session_id,
            topic=topic,
            questions=questions,
        )
        self._sessions[session_id] = session
        return session

    def get(self, session_id: str) -> QuizSession | None:
        self._evict_expired()
        session = self._sessions.get(session_id)
        if session is None:
            return None
        if time.time() - session.created_at > settings.session_ttl_seconds:
            del self._sessions[session_id]
            return None
        return session

    def set_score_result(
        self,
        session_id: str,
        top_areas: list[str],
        score: int,
    ) -> None:
        session = self.get(session_id)
        if session:
            session.top_areas = top_areas
            session.score = score

    def _evict_expired(self) -> None:
        now = time.time()
        expired = [
            sid
            for sid, s in self._sessions.items()
            if now - s.created_at > settings.session_ttl_seconds
        ]
        for sid in expired:
            del self._sessions[sid]


session_store = SessionStore()
