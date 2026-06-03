import { useCallback, useState } from 'react'
import { ApiError, fetchGuidance, generateQuiz, scoreQuiz } from '../api/client'
import type {
  Answer,
  ExpertAreaGuidance,
  QuestionPublic,
  QuizPhase,
  ScoreQuizResponse,
} from '../types/quiz'

interface QuizFlowState {
  phase: QuizPhase
  topic: string
  sessionId: string | null
  questions: QuestionPublic[]
  currentIndex: number
  answers: Answer[]
  scoreResult: ScoreQuizResponse | null
  expertAreas: ExpertAreaGuidance[]
  error: string | null
}

const initialState: QuizFlowState = {
  phase: 'topic',
  topic: '',
  sessionId: null,
  questions: [],
  currentIndex: 0,
  answers: [],
  scoreResult: null,
  expertAreas: [],
  error: null,
}

export function useQuizFlow() {
  const [state, setState] = useState<QuizFlowState>(initialState)

  const setError = useCallback((error: string | null) => {
    setState((s) => ({ ...s, error }))
  }, [])

  const startQuiz = useCallback(async (topic: string) => {
    setState((s) => ({
      ...s,
      phase: 'loading',
      topic,
      error: null,
    }))
    try {
      const data = await generateQuiz(topic)
      setState((s) => ({
        ...s,
        phase: 'question',
        sessionId: data.session_id,
        questions: data.questions,
        currentIndex: 0,
        answers: [],
        scoreResult: null,
        expertAreas: [],
      }))
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Failed to generate quiz'
      setState((s) => ({
        ...s,
        phase: 'topic',
        error: message,
      }))
    }
  }, [])

  const submitScoreFor = useCallback(
    async (sessionId: string, answers: Answer[]) => {
      setState((s) => ({ ...s, phase: 'scoring', error: null }))
      try {
        const payload = answers.map((a) => ({
          question_id: a.questionId,
          selected_index: a.selectedIndex,
        }))
        const scoreResult = await scoreQuiz(sessionId, payload)
        setState((s) => ({
          ...s,
          phase: 'results',
          scoreResult,
        }))
      } catch (err) {
        const message =
          err instanceof ApiError ? err.message : 'Failed to calculate score'
        setState((s) => ({
          ...s,
          phase: 'question',
          currentIndex: Math.max(0, answers.length - 1),
          answers: answers.slice(0, -1),
          error: message,
        }))
      }
    },
    [],
  )

  const selectAnswer = useCallback(
    (selectedIndex: number) => {
      setState((s) => {
        if (s.phase !== 'question' || s.questions.length === 0) return s
        const question = s.questions[s.currentIndex]
        const newAnswer: Answer = {
          questionId: question.id,
          selectedIndex,
        }
        const answers = [...s.answers, newAnswer]
        const nextIndex = s.currentIndex + 1
        if (nextIndex >= s.questions.length && s.sessionId) {
          void submitScoreFor(s.sessionId, answers)
          return {
            ...s,
            answers,
            currentIndex: nextIndex,
            phase: 'scoring',
          }
        }
        return {
          ...s,
          answers,
          currentIndex: nextIndex,
          phase: 'question',
        }
      })
    },
    [submitScoreFor],
  )

  const goToHelpfulness = useCallback(() => {
    setState((s) => ({ ...s, phase: 'helpfulness', error: null }))
  }, [])

  const respondHelpfulness = useCallback(
    async (helpful: boolean) => {
      if (!helpful) {
        setState((s) => ({ ...s, phase: 'done' }))
        return
      }
      const { sessionId, scoreResult } = state
      if (!sessionId) return

      const topAreas = scoreResult?.top_areas.map((a) => a.area) ?? []
      setState((s) => ({ ...s, phase: 'guidance_loading', error: null }))
      try {
        const data = await fetchGuidance(sessionId, topAreas)
        setState((s) => ({
          ...s,
          phase: 'guidance',
          expertAreas: data.expert_areas,
        }))
      } catch (err) {
        const message =
          err instanceof ApiError ? err.message : 'Failed to load guidance'
        setState((s) => ({
          ...s,
          phase: 'helpfulness',
          error: message,
        }))
      }
    },
    [state],
  )

  const reset = useCallback(() => {
    setState(initialState)
  }, [])

  return {
    ...state,
    startQuiz,
    selectAnswer,
    goToHelpfulness,
    respondHelpfulness,
    reset,
    setError,
  }
}
