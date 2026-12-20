export interface Topic {
  topicId: string
  title: string
  level?: string
  role?: string
  systemPrompt?: string
  active?: boolean
}

export interface TopicsResponse {
  topics: Topic[]
  page?: number
  limit?: number
  total?: number
  totalPages?: number
  hasMore?: boolean
}

export interface QuotaResponse {
  date: string
  usedSessions: number
  remainingSessions: number
  usedSeconds: number
  reservedSeconds: number
  dailySecondsLimit: number
  activeSession: boolean
  activeSessionId?: string | null
  activeTopicId?: string | null
  activeSessionExpiresAt?: number | null
}

export type StreamAuth =
  | { mode: 'gateway'; endpoint: string }
  | {
      mode: 'sts-lab'
      region: string
      modelId: string
      credentials: {
        accessKeyId: string
        secretAccessKey: string
        sessionToken: string
        expiration: string
      }
    }
  | { mode: 'disabled'; reason?: string }

export interface CreateSessionResponse {
  sessionId: string
  topicId: string
  status: string
  maxSeconds: number
  expiresAt: number
  slotId?: string
  systemPrompt?: string
  streamAuth?: StreamAuth
}

export interface HeartbeatResponse {
  secondsUsed: number
  secondsRemaining: number
}

export type TurnSpeaker = 'USER' | 'AI'

export interface Turn {
  speaker: TurnSpeaker
  text: string
}

export interface CompleteResponse {
  sessionId: string
  status: string
  analysisStatus?: string
  repeat?: boolean
  retryComplete?: boolean
}

export interface CancelSessionResponse {
  sessionId: string
  status: string
  secondsUsed?: number
  repeat?: boolean
}

export type SessionStatus = 'ACTIVE' | 'COMPLETED' | string

export interface SessionItem {
  sessionId: string
  topicId: string
  status: SessionStatus
  startedAtEpoch: number
  maxSeconds: number
  usedSeconds?: number
  completedAt?: number
  analysisStatus?: AnalysisStatus | 'NOT_APPLICABLE' | null
  mistakeCount?: number
  hasMistakes?: boolean
}

export interface SessionsListResponse {
  sessions: SessionItem[]
  page?: number
  limit?: number
  total?: number
  totalPages?: number
  hasMore: boolean
}

export type AnalysisStatus =
  | 'NOT_SUBMITTED'
  | 'PENDING'
  | 'QUEUED'
  | 'ENQUEUE_FAILED'
  | 'ANALYZED'

export interface Mistake {
  mistakeId: string
  sessionId: string
  category: string
  original: string
  correction: string
  explanation: string
}

export interface MistakesResponse {
  analysisStatus: AnalysisStatus
  mistakes: Mistake[]
}

export interface AudioUploadResponse {
  upload: {
    url: string
    method: 'PUT'
    headers: Record<string, string>
  }
  maxBytes: number
}

export interface ApiErrorBody {
  error: string
  message?: string
  hint?: string
}
