import type {
  GenerateQuizResponse,
  GuidanceResponse,
  ScoreQuizResponse,
} from '../types/quiz'

const API_BASE = '/api/quiz'

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function parseError(response: Response): Promise<string> {
  try {
    const data = await response.json()
    if (typeof data.detail === 'string') return data.detail
    if (Array.isArray(data.detail)) {
      return data.detail.map((d: { msg?: string }) => d.msg ?? '').join(', ')
    }
  } catch {
    /* ignore */
  }
  return response.statusText || 'Request failed'
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!response.ok) {
    const message = await parseError(response)
    throw new ApiError(message, response.status)
  }
  return response.json() as Promise<T>
}

export function generateQuiz(topic: string): Promise<GenerateQuizResponse> {
  return postJson<GenerateQuizResponse>('/generate', { topic })
}

export function scoreQuiz(
  sessionId: string,
  answers: { question_id: string; selected_index: number }[],
): Promise<ScoreQuizResponse> {
  return postJson<ScoreQuizResponse>('/score', {
    session_id: sessionId,
    answers,
  })
}

export function fetchGuidance(
  sessionId: string,
  topAreas: string[],
): Promise<GuidanceResponse> {
  return postJson<GuidanceResponse>('/guidance', {
    session_id: sessionId,
    top_areas: topAreas,
  })
}
