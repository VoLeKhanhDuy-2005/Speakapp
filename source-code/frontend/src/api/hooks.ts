import { useQuery } from '@tanstack/react-query'
import { apiFetch } from './client'
import type { TopicsResponse, QuotaResponse, SessionsListResponse, MistakesResponse } from './types'

export interface TopicsQueryParams {
  level?: string
  page?: number
  limit?: number
}

export interface SessionsQueryParams {
  page?: number
  limit?: number
  topicId?: string
  status?: string
  analysisStatus?: string
  hasMistakes?: boolean
}

export function useTopics(params?: TopicsQueryParams) {
  const qs = new URLSearchParams()
  if (params?.level) qs.set('level', params.level)
  if (params?.page) qs.set('page', String(params.page))
  qs.set('limit', String(params?.limit ?? 50))
  const queryStr = qs.toString()

  return useQuery({
    queryKey: ['topics', params?.level ?? '', params?.page ?? 1, params?.limit ?? 50],
    queryFn: ({ signal }) =>
      apiFetch<TopicsResponse>(`/topics${queryStr ? `?${queryStr}` : ''}`, { signal }),
  })
}

export function useQuota() {
  return useQuery({
    queryKey: ['quota'],
    queryFn: ({ signal }) => apiFetch<QuotaResponse>('/me/quota', { signal }),
    refetchOnMount: 'always',
  })
}

export function useSessions(params?: SessionsQueryParams) {
  const qs = new URLSearchParams()
  if (params?.page) qs.set('page', String(params.page))
  qs.set('limit', String(params?.limit ?? 50))
  if (params?.topicId) qs.set('topicId', params.topicId)
  if (params?.status) qs.set('status', params.status)
  if (params?.analysisStatus) qs.set('analysisStatus', params.analysisStatus)
  if (params?.hasMistakes !== undefined) qs.set('hasMistakes', String(params.hasMistakes))
  const queryStr = qs.toString()

  return useQuery({
    queryKey: [
      'sessions',
      params?.page ?? 1,
      params?.limit ?? 50,
      params?.topicId ?? '',
      params?.status ?? '',
      params?.analysisStatus ?? '',
      params?.hasMistakes === undefined ? '' : String(params.hasMistakes),
    ],
    queryFn: ({ signal }) =>
      apiFetch<SessionsListResponse>(`/voice-sessions${queryStr ? `?${queryStr}` : ''}`, { signal }),
    refetchOnMount: 'always',
  })
}

export function useMistakes(sessionId: string | null, poll = false) {
  return useQuery({
    queryKey: ['mistakes', sessionId],
    queryFn: ({ signal }) =>
      apiFetch<MistakesResponse>(`/voice-sessions/${sessionId}/mistakes`, { signal }),
    enabled: sessionId !== null,
    refetchInterval: (query) => {
      if (!poll) return false
      const status = query.state.data?.analysisStatus
      return status === 'PENDING' || status === 'QUEUED' ? 3_000 : false
    },
  })
}
