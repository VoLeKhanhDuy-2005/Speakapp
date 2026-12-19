import { S } from '@/strings'
import type { ApiErrorBody } from './types'

export type { ApiErrorBody }

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly raw: unknown

  constructor(status: number, code: string, message: string, raw: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.raw = raw
  }
}

/** Map error code → câu tiếng Việt thân thiện (docs/API-CONTRACT.md). */
export function describeError(e: unknown): string {
  if (e instanceof ApiError) {
    const map: Record<string, string> = {
      INVALID_TOPIC: S.errorInvalidTopic,
      INVALID_CLIENT_REQUEST_ID: S.errorInvalidTopic,
      TOPIC_NOT_FOUND: S.errorTopicNotFound,
      ACTIVE_SESSION_EXISTS: S.errorActiveSessionExists,
      DUPLICATE_REQUEST_ID: S.errorDuplicateRequestId,
      DAILY_LIMIT_EXCEEDED: S.errorDailyLimitExceeded,
      GLOBAL_BUSY: S.errorGlobalBusy,
      VOICE_DISABLED: S.errorVoiceDisabled,
      VOICE_AUTH_NOT_AVAILABLE: S.errorVoiceAuthNotAvailable,
      DYNAMODB_CAPACITY_THROTTLED: S.errorServiceUnavailable,
      AWS_SERVICE_ERROR: S.errorServiceUnavailable,
      QUEUE_NOT_AVAILABLE: S.errorServiceUnavailable,
    }
    return map[e.code] ?? e.message ?? S.errorGeneric
  }
  if (e instanceof TypeError) return S.errorNetwork
  return S.errorGeneric
}
