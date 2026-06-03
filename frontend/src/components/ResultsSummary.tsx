import type { ScoreQuizResponse } from '../types/quiz'

interface ResultsSummaryProps {
  topic: string
  scoreResult: ScoreQuizResponse
  onContinue: () => void
}

function knowledgeLabel(score: number, total: number): string {
  const ratio = score / total
  if (ratio >= 0.8) return 'Excellent general knowledge'
  if (ratio >= 0.6) return 'Good general knowledge'
  if (ratio >= 0.4) return 'Moderate general knowledge'
  return 'Room to grow — keep learning'
}

export function ResultsSummary({
  topic,
  scoreResult,
  onContinue,
}: ResultsSummaryProps) {
  const { score, total, top_areas } = scoreResult

  return (
    <section className="card">
      <p className="step-label">Step 2 — Your results</p>
      <h2>Quiz complete</h2>
      <p className="topic-tag">Topic: {topic}</p>
      <div className="score-box">
        <span className="score-value">
          {score}/{total}
        </span>
        <span className="score-caption">{knowledgeLabel(score, total)}</span>
      </div>
      <p className="score-note">
        Higher score means stronger knowledge on the questions you answered
        correctly.
      </p>
      {top_areas.length > 0 ? (
        <>
          <h3>Top knowledge areas</h3>
          <ul className="area-list">
            {top_areas.map((item) => (
              <li key={item.area}>
                <strong>{item.area}</strong> — {item.count} correct
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="muted">No area strengths yet — try another topic.</p>
      )}
      <button type="button" className="btn primary" onClick={onContinue}>
        Continue
      </button>
    </section>
  )
}
