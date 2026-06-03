from app.models.schemas import AnswerSubmission
from app.routers.quiz import _compute_score
from app.services.session_store import QuestionInternal, QuizSession


def test_compute_score_and_top_areas():
    questions = [
        QuestionInternal(
            id="1",
            statement="Q1",
            options=("A", "B", "C", "D"),
            correct_index=0,
            area="Science",
        ),
        QuestionInternal(
            id="2",
            statement="Q2",
            options=("A", "B", "C", "D"),
            correct_index=1,
            area="History",
        ),
        QuestionInternal(
            id="3",
            statement="Q3",
            options=("A", "B", "C", "D"),
            correct_index=0,
            area="Science",
        ),
    ]
    session = QuizSession(session_id="test", topic="Test", questions=questions)
    answers = [
        AnswerSubmission(question_id="1", selected_index=0),
        AnswerSubmission(question_id="2", selected_index=0),
        AnswerSubmission(question_id="3", selected_index=0),
    ]
    result = _compute_score(session, answers)
    assert result.score == 2
    assert result.total == 3
    assert result.top_areas[0].area == "Science"
    assert result.top_areas[0].count == 2
