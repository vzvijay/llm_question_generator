export interface QuestionPublic {
  id: string
  statement: string
  options: [string, string, string, string]
}

export interface Answer {
  questionId: string
  selectedIndex: number
}

export interface AreaCount {
  area: string
  count: number
}

export interface GenerateQuizResponse {
  session_id: string
  questions: QuestionPublic[]
}

export interface ScoreQuizResponse {
  score: number
  total: number
  top_areas: AreaCount[]
  by_area: AreaCount[]
}

export interface ExpertAreaGuidance {
  area: string
  guidance: string
}

export interface GuidanceResponse {
  expert_areas: ExpertAreaGuidance[]
}

export type QuizPhase =
  | 'topic'
  | 'loading'
  | 'question'
  | 'scoring'
  | 'results'
  | 'helpfulness'
  | 'guidance_loading'
  | 'guidance'
  | 'done'
