interface HelpfulnessPromptProps {
  error: string | null
  onAnswer: (helpful: boolean) => void
}

export function HelpfulnessPrompt({ error, onAnswer }: HelpfulnessPromptProps) {
  return (
    <section className="card">
      <p className="step-label">Step 2 (continued)</p>
      <h2>Does this help you gain knowledge?</h2>
      <p className="subtitle">Please answer yes or no.</p>
      <div className="btn-row">
        <button
          type="button"
          className="btn primary"
          onClick={() => onAnswer(true)}
        >
          Yes
        </button>
        <button type="button" className="btn secondary" onClick={() => onAnswer(false)}>
          No
        </button>
      </div>
      {error && <p className="error">{error}</p>}
    </section>
  )
}
