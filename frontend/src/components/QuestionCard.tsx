import type { QuestionPublic } from '../types/quiz'

interface QuestionCardProps {
  question: QuestionPublic
  questionNumber: number
  total: number
  onSelect: (index: number) => void
}

export function QuestionCard({
  question,
  questionNumber,
  total,
  onSelect,
}: QuestionCardProps) {
  return (
    <section className="card">
      <p className="step-label">Step 1 — Answer each statement</p>
      <h2 className="question-number">
        Question {questionNumber} of {total}
      </h2>
      <p className="statement">{question.statement}</p>
      <p className="options-hint">Select one option (1–4):</p>
      <div className="options-grid">
        {question.options.map((option, index) => (
          <button
            key={index}
            type="button"
            className="option-btn"
            onClick={() => onSelect(index)}
          >
            <span className="option-num">{index + 1}</span>
            <span className="option-text">{option}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
