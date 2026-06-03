import type { ExpertAreaGuidance } from '../types/quiz'

interface ExpertGuidanceProps {
  expertAreas: ExpertAreaGuidance[]
  onRestart: () => void
}

export function ExpertGuidance({ expertAreas, onRestart }: ExpertGuidanceProps) {
  return (
    <section className="card">
      <p className="step-label">Step 3 — Expert areas & guidance</p>
      <h2>Where you shine</h2>
      <p className="subtitle">
        Based on your correct answers, these are areas where you show expertise.
        Use the guidance below to deepen your knowledge.
      </p>
      <div className="guidance-list">
        {expertAreas.map((item) => (
          <article key={item.area} className="guidance-card">
            <h3>{item.area}</h3>
            <p>{item.guidance}</p>
          </article>
        ))}
      </div>
      <button type="button" className="btn primary" onClick={onRestart}>
        Start over
      </button>
    </section>
  )
}
