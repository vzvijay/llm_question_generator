import { useState } from 'react'
import { HeroIllustration } from './HeroIllustration'

const SUGGESTED_TOPICS = [
  'World History',
  'Space & Astronomy',
  'Indian Culture',
  'Science',
  'Geography',
]

interface TopicFormProps {
  error: string | null
  onStart: (topic: string) => void
}

export function TopicForm({ error, onStart }: TopicFormProps) {
  const [topic, setTopic] = useState('')

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const value = topic.trim()
    if (value) onStart(value)
  }

  function selectSuggestion(suggestion: string) {
    setTopic(suggestion)
  }

  return (
    <section className="hero-page">
      <div className="hero-visual">
        <HeroIllustration />
      </div>

      <div className="hero-panel card">
        <p className="hero-badge">10 questions · AI-powered · Learn as you go</p>
        <h1 className="hero-title">General Knowledge Assistant</h1>
        <p className="hero-subtitle">
          Pick any topic. Answer one question at a time. Discover where your
          knowledge shines.
        </p>

        <form className="hero-form" onSubmit={handleSubmit}>
          <label htmlFor="topic" className="sr-only">
            Quiz topic
          </label>
          <div className="input-wrap">
            <span className="input-icon" aria-hidden>
              🔍
            </span>
            <input
              id="topic"
              name="topic"
              type="text"
              placeholder="What do you want to learn about?"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              required
              maxLength={200}
              autoFocus
            />
          </div>

          <div className="topic-chips" role="group" aria-label="Suggested topics">
            {SUGGESTED_TOPICS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className={`chip ${topic === suggestion ? 'chip-active' : ''}`}
                onClick={() => selectSuggestion(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>

          <button type="submit" className="btn primary hero-btn">
            Start quiz
            <span className="btn-arrow" aria-hidden>
              →
            </span>
          </button>
        </form>

        {error && <p className="error">{error}</p>}
      </div>
    </section>
  )
}
