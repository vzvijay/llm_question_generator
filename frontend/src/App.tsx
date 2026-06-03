import { ExpertGuidance } from './components/ExpertGuidance'
import { HelpfulnessPrompt } from './components/HelpfulnessPrompt'
import { ProgressBar } from './components/ProgressBar'
import { QuestionCard } from './components/QuestionCard'
import { ResultsSummary } from './components/ResultsSummary'
import { TopicForm } from './components/TopicForm'
import { useQuizFlow } from './hooks/useQuizFlow'
import './App.css'

function App() {
  const flow = useQuizFlow()
  const {
    phase,
    topic,
    questions,
    currentIndex,
    scoreResult,
    expertAreas,
    error,
    startQuiz,
    selectAnswer,
    goToHelpfulness,
    respondHelpfulness,
    reset,
  } = flow

  const currentQuestion = questions[currentIndex]

  return (
    <div className="app">
      <header className="app-header">
        <span className="logo">
          <span className="logo-mark" aria-hidden>
            📚
          </span>
          <span className="logo-accent">GK</span> Assistant
        </span>
      </header>
      <main className={`app-main ${phase === 'topic' ? 'app-main--landing' : ''}`}>
        {phase === 'topic' && (
          <TopicForm error={error} onStart={startQuiz} />
        )}

        {(phase === 'loading' || phase === 'scoring' || phase === 'guidance_loading') && (
          <section className="card center">
            <div className="spinner" aria-hidden />
            <p>
              {phase === 'loading' && 'Generating your 10 questions…'}
              {phase === 'scoring' && 'Calculating your score…'}
              {phase === 'guidance_loading' && 'Preparing expert guidance…'}
            </p>
          </section>
        )}

        {phase === 'question' && currentQuestion && (
          <>
            <ProgressBar current={currentIndex + 1} total={questions.length} />
            <QuestionCard
              question={currentQuestion}
              questionNumber={currentIndex + 1}
              total={questions.length}
              onSelect={selectAnswer}
            />
          </>
        )}

        {phase === 'results' && scoreResult && (
          <ResultsSummary
            topic={topic}
            scoreResult={scoreResult}
            onContinue={goToHelpfulness}
          />
        )}

        {phase === 'helpfulness' && (
          <HelpfulnessPrompt error={error} onAnswer={respondHelpfulness} />
        )}

        {phase === 'guidance' && (
          <ExpertGuidance expertAreas={expertAreas} onRestart={reset} />
        )}

        {phase === 'done' && (
          <section className="card center">
            <h2>Thank you</h2>
            <p className="subtitle">
              We hope you keep exploring general knowledge. Start a new quiz anytime.
            </p>
            <button type="button" className="btn primary" onClick={reset}>
              Start over
            </button>
          </section>
        )}

        {error && phase === 'question' && (
          <p className="error global-error">{error}</p>
        )}
      </main>
    </div>
  )
}

export default App
