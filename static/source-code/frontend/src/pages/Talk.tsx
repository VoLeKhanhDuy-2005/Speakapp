import { useReducer, useEffect, useRef, useCallback, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from 'react-oidc-context'
import { useQueryClient } from '@tanstack/react-query'
import { useTopics, useQuota, useSessions } from '@/api/hooks'
import { apiFetch } from '@/api/client'
import { describeError } from '@/api/errors'
import { ApiError } from '@/api/errors'
import { formatDuration } from '@/lib/format'
import { buildTurns, savePending, loadPending, clearPending } from '@/lib/turns'
import { createTransport } from '@/voice/transports'
import { GatewayTransport } from '@/voice/transports/gateway'
import { startCapture, type CaptureHandle } from '@/voice/audio/capture'
import { createRecorder, type AudioRecorder } from '@/voice/audio/recorder'
import { S } from '@/strings'
import type { CreateSessionResponse, CancelSessionResponse, Turn, AudioUploadResponse } from '@/api/types'
import type { TranscriptEvent, VoiceTransport, VoiceEvents } from '@/voice/types'

const LIVE_SESSION_KEY = 'speakapp:live-session'

function saveLiveSession(sessionId: string, topicId: string) {
  try {
    sessionStorage.setItem(LIVE_SESSION_KEY, JSON.stringify({ sessionId, topicId }))
  } catch { /* ignore */ }
}

function loadLiveSession(): { sessionId: string; topicId: string } | null {
  try {
    const raw = sessionStorage.getItem(LIVE_SESSION_KEY)
    return raw ? (JSON.parse(raw) as { sessionId: string; topicId: string }) : null
  } catch {
    return null
  }
}

function clearLiveSession() {
  try {
    sessionStorage.removeItem(LIVE_SESSION_KEY)
  } catch { /* ignore */ }
}

function hasLiveMic(cap: CaptureHandle | null): boolean {
  if (!cap) return false
  return cap.getStream().getAudioTracks().some((t) => t.readyState === 'live')
}

// ─── State machine ────────────────────────────────────────────────────────────

type Phase =
  | 'idle'
  | 'creating'
  | 'connecting'
  | 'live'
  | 'ending'
  | 'done'
  | 'error'

interface TalkState {
  phase: Phase
  sessionId: string | null
  maxSeconds: number
  secondsLeft: number
  transcript: TranscriptEvent[]
  aiSpeaking: boolean
  userLevel: number
  aiLevel: number
  errorMsg: string | null
  pendingTurns: Turn[] | null
  retryTurns: Turn[] | null
  usedSeconds: number
}

type Action =
  | { type: 'CREATING' }
  | { type: 'MIC_ERR'; msg: string }
  | { type: 'SESSION_CREATED'; sessionId: string; maxSeconds: number }
  | { type: 'CONNECTING' }
  | { type: 'CONNECTED'; maxSeconds: number }
  | { type: 'TRANSCRIPT'; event: TranscriptEvent }
  | { type: 'AI_SPEAKING'; speaking: boolean }
  | { type: 'FINALIZE_AI_DRAFTS' }
  | { type: 'TIME_SYNC'; secs: number }
  | { type: 'TICK' }
  | { type: 'LEVELS'; user: number; ai: number }
  | { type: 'ENDING' }
  | { type: 'DONE' }
  | { type: 'ERROR'; msg: string }
  | { type: 'RETRY_TURNS'; turns: Turn[] }
  | { type: 'RESTORE_TRANSCRIPT'; events: TranscriptEvent[] }
  | { type: 'SET_PENDING'; turns: Turn[] }
  | { type: 'CLEAR_PENDING' }

const init: TalkState = {
  phase: 'idle',
  sessionId: null,
  maxSeconds: 420,
  secondsLeft: 420,
  transcript: [],
  aiSpeaking: false,
  userLevel: 0,
  aiLevel: 0,
  errorMsg: null,
  pendingTurns: null,
  retryTurns: null,
  usedSeconds: 0,
}

function reducer(s: TalkState, a: Action): TalkState {
  switch (a.type) {
    case 'MIC_ERR':     return { ...s, phase: 'idle', errorMsg: a.msg }
    case 'CREATING':    return { ...s, phase: 'creating', errorMsg: null }
    case 'SESSION_CREATED':
      return { ...s, phase: 'connecting', sessionId: a.sessionId, maxSeconds: a.maxSeconds, secondsLeft: a.maxSeconds }
    case 'CONNECTING':  return { ...s, phase: 'connecting' }
    case 'CONNECTED':   return { ...s, phase: 'live', secondsLeft: a.maxSeconds, maxSeconds: a.maxSeconds }
    case 'TRANSCRIPT':
      return {
        ...s,
        transcript: mergeTranscript(s.transcript, a.event),
        usedSeconds: a.event.speaker === 'USER' && a.event.final ? s.usedSeconds + 1 : s.usedSeconds,
      }
    case 'AI_SPEAKING': return { ...s, aiSpeaking: a.speaking }
    case 'FINALIZE_AI_DRAFTS':
      return {
        ...s,
        transcript: s.transcript.map((t) =>
          t.speaker === 'AI' && !t.final ? { ...t, final: true } : t,
        ),
      }
    case 'TIME_SYNC':   return { ...s, secondsLeft: Math.max(0, a.secs) }
    case 'TICK':
      return { ...s, secondsLeft: Math.max(0, s.secondsLeft - 1) }
    case 'LEVELS':      return { ...s, userLevel: a.user, aiLevel: a.ai }
    case 'ENDING':      return { ...s, phase: 'ending' }
    case 'DONE':        return { ...s, phase: 'done' }
    case 'ERROR':       return { ...s, phase: 'error', errorMsg: a.msg }
    case 'RETRY_TURNS': return { ...s, retryTurns: a.turns }
    case 'RESTORE_TRANSCRIPT': return { ...s, transcript: a.events }
    case 'SET_PENDING': return { ...s, pendingTurns: a.turns }
    case 'CLEAR_PENDING': return { ...s, pendingTurns: null }
    default:            return s
  }
}

function mergeTranscript(list: TranscriptEvent[], e: TranscriptEvent): TranscriptEvent[] {
  const text = e.text.trim()
  if (!text) return list

  if (!e.final) {
    // Nếu là bản cập nhật tiếp nối của draft cuối cùng cùng speaker (streaming từng từ) thì thay thế;
    // còn nếu là câu SPECULATIVE mới hoàn toàn (AI nói nhiều câu liên tiếp) thì nối thêm để không đè câu trước.
    const last = list[list.length - 1]
    if (last && last.speaker === e.speaker && !last.final) {
      const prevText = last.text.trim()
      if (text === prevText) return list
      if (text.startsWith(prevText) || prevText.startsWith(text)) {
        const next = [...list]
        next[next.length - 1] = e
        return next
      }
    }
    return [...list, e]
  }

  // Khi nhận bản FINAL: thay thế bản draft (!final) đầu tiên của cùng speaker (theo thứ tự FIFO)
  // để không xóa mất các câu SPECULATIVE tiếp theo đang chờ phát.
  const firstDraftIdx = list.findIndex((t) => t.speaker === e.speaker && !t.final)
  if (firstDraftIdx !== -1) {
    const next = [...list]
    next[firstDraftIdx] = e
    return next
  }

  const last = list[list.length - 1]
  if (last && last.speaker === e.speaker && last.final && last.text.trim() === text) {
    return list
  }
  return [...list, e]
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function Talk() {
  const { topicId } = useParams<{ topicId: string }>()
  return <TalkInner key={topicId ?? 'none'} />
}

function TalkInner() {
  const { topicId } = useParams<{ topicId: string }>()
  const navigate = useNavigate()
  const auth = useAuth()
  const queryClient = useQueryClient()
  const { data: topicsData } = useTopics()
  const quota = useQuota()
  const sessionsQuery = useSessions()

  const [state, dispatch] = useReducer(reducer, init)
  const [showSwitchConfirm, setShowSwitchConfirm] = useState(false)
  const [showExitConfirm, setShowExitConfirm] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const autoResumedRef = useRef(false)
  const transportRef = useRef<VoiceTransport | null>(null)
  const captureRef = useRef<CaptureHandle | null>(null)
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const heartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const transcriptRef = useRef<TranscriptEvent[]>([])
  const sessionIdRef = useRef<string | null>(null)
  const transcriptEndRef = useRef<HTMLDivElement>(null)
  const recorderRef = useRef<AudioRecorder | null>(null)

  const topic = topicsData?.topics.find((t) => t.topicId === topicId)
  const nowSec = Math.floor(Date.now() / 1000)
  const activeSessionFromList = sessionsQuery.data?.sessions.find(
    (s) => s.status === 'ACTIVE' && s.startedAtEpoch + s.maxSeconds > nowSec,
  )
  const liveFromStorage = loadLiveSession()
  const activeSessionId = quota.data?.activeSession
    ? (quota.data.activeSessionId ?? activeSessionFromList?.sessionId ?? liveFromStorage?.sessionId ?? null)
    : null
  const activeTopicId = quota.data?.activeSession
    ? (quota.data.activeTopicId ?? activeSessionFromList?.topicId ?? liveFromStorage?.topicId ?? null)
    : null
  const isSameActiveRoom = !!(activeSessionId && activeTopicId && activeTopicId === topicId)
  const isOtherActiveRoom = !!(activeSessionId && activeTopicId && activeTopicId !== topicId)
  const activeTopicTitle =
    topicsData?.topics.find((t) => t.topicId === activeTopicId)?.title ?? activeTopicId ?? 'chủ đề khác'

  // ── Giữ transcript ref đồng bộ ──
  useEffect(() => { transcriptRef.current = state.transcript }, [state.transcript])
  useEffect(() => { sessionIdRef.current = state.sessionId }, [state.sessionId])

  // ── Chốt draft AI cuối cùng nếu AI đã ngừng nói liên tục > 2s mà không có bản FINAL về ──
  useEffect(() => {
    if (state.phase !== 'live' || state.aiSpeaking) return
    const hasAiDraft = state.transcript.some((t) => t.speaker === 'AI' && !t.final)
    if (!hasAiDraft) return
    const timer = setTimeout(() => {
      dispatch({ type: 'FINALIZE_AI_DRAFTS' })
    }, 2000)
    return () => clearTimeout(timer)
  }, [state.phase, state.aiSpeaking, state.transcript])

  // ── Auto-scroll transcript ──
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [state.transcript])

  // ── beforeunload khi live ──
  useEffect(() => {
    if (state.phase !== 'live') return
    const handler = (e: BeforeUnloadEvent) => { e.preventDefault() }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [state.phase])

  // ── Tick đồng hồ ──
  useEffect(() => {
    if (state.phase === 'live') {
      tickRef.current = setInterval(() => dispatch({ type: 'TICK' }), 1000)
    } else {
      if (tickRef.current) { clearInterval(tickRef.current); tickRef.current = null }
    }
    return () => { if (tickRef.current) clearInterval(tickRef.current) }
  }, [state.phase])

  // ── Hết giờ → tự kết thúc ──
  useEffect(() => {
    if (state.phase === 'live' && state.secondsLeft === 0) {
      void handleEnd()
    }
  }, [state.phase, state.secondsLeft]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Kiểm tra pending khi mount (bỏ qua phiên đang ACTIVE vì sẽ tự khôi phục khi resume) ──
  useEffect(() => {
    if (quota.isPending) return
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i)
      if (key?.startsWith('speakapp:pending:')) {
        const sid = key.replace('speakapp:pending:', '')
        if (sid === activeSessionId || sid === state.sessionId) continue
        const turns = loadPending(sid)
        if (turns && turns.length > 0) {
          dispatch({ type: 'SET_PENDING', turns })
          break
        }
      }
    }
  }, [quota.isPending, activeSessionId, state.sessionId])

  // ── Cleanup khi unmount ──
  useEffect(() => {
    return () => {
      captureRef.current?.stop()
      void transportRef.current?.stop()
      if (tickRef.current) clearInterval(tickRef.current)
      if (heartbeatRef.current) clearInterval(heartbeatRef.current)
    }
  }, [])

  // ── Sao lưu transcript khi live ──
  useEffect(() => {
    if (state.phase !== 'live' || !state.sessionId) return
    const turns = buildTurns(state.transcript)
    if (turns.length > 0) savePending(state.sessionId, turns)
  }, [state.transcript, state.phase, state.sessionId])

  // ── Điều hướng khi done ──
  useEffect(() => {
    if (state.phase === 'done' && state.sessionId) {
      navigate(`/sessions/${state.sessionId}`)
    }
  }, [state.phase, state.sessionId, navigate])

  // ── Heartbeat ──
  const startHeartbeat = useCallback((sessionId: string) => {
    heartbeatRef.current = setInterval(async () => {
      try {
        const res = await apiFetch<{ secondsUsed: number; secondsRemaining: number }>(
          `/voice-sessions/${sessionId}/heartbeat`,
          { method: 'POST', body: {} },
        )
        dispatch({ type: 'TIME_SYNC', secs: res.secondsRemaining })
      } catch (e) {
        if (e instanceof ApiError && e.status === 409) {
          void handleEnd()
        }
      }
    }, 30_000)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Gửi /complete ──
  const sendComplete = useCallback(async (sessionId: string, turns: Turn[]): Promise<boolean> => {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await apiFetch<{ sessionId: string; status: string; retryComplete?: boolean }>(
          `/voice-sessions/${sessionId}/complete`,
          { method: 'POST', body: { turns } },
        )
        if (res.retryComplete) {
          await new Promise((r) => setTimeout(r, 2000))
          continue
        }
        clearPending(sessionId)
        return true
      } catch (e) {
        if (e instanceof ApiError) {
          if (e.status === 409) { clearPending(sessionId); return true } // SESSION_NOT_ACTIVE = đã xong
          if (e.code === 'QUEUE_NOT_AVAILABLE' && attempt < 2) {
            await new Promise((r) => setTimeout(r, 2000))
            continue
          }
        }
        dispatch({ type: 'RETRY_TURNS', turns })
        return false
      }
    }
    dispatch({ type: 'RETRY_TURNS', turns })
    return false
  }, [])

  // ── Upload audio (ngầm, không hiện thông báo cho user) ──
  const uploadAudio = useCallback(async (sessionId: string, blob: Blob | null) => {
    if (!blob || blob.size === 0 || blob.size > 10_485_760) return
    try {
      const res = await apiFetch<AudioUploadResponse>(
        `/voice-sessions/${sessionId}/audio-upload-url`,
        { method: 'POST', body: { consent: true, sizeBytes: blob.size } },
      )
      await fetch(res.upload.url, {
        method: res.upload.method || 'PUT',
        headers: res.upload.headers,
        body: blob,
      })
    } catch {
      // silent — không block kết quả, không hiện lỗi
    }
  }, [])

  // ── Kết thúc phiên ──
  const handleEnd = useCallback(async () => {
    if (state.phase === 'ending' || state.phase === 'done') return
    dispatch({ type: 'ENDING' })
    clearLiveSession()

    if (heartbeatRef.current) { clearInterval(heartbeatRef.current); heartbeatRef.current = null }

    // Dừng recorder TRƯỚC khi dừng MediaStream để giữ trọn dữ liệu audio
    let audioBlob: Blob | null = null
    if (recorderRef.current) {
      audioBlob = await recorderRef.current.stop()
      recorderRef.current = null
    }

    captureRef.current?.stop()
    await transportRef.current?.stop()

    const turns = buildTurns(transcriptRef.current)
    const sid = sessionIdRef.current

    if (!sid) { dispatch({ type: 'DONE' }); return }
    if (turns.length === 0) {
      dispatch({ type: 'ERROR', msg: `${S.talkNoContent} ${S.talkNoContentHint}` })
      return
    }

    const ok = await sendComplete(sid, turns)
    if (ok) {
      await uploadAudio(sid, audioBlob)
      await queryClient.invalidateQueries({ queryKey: ['quota'] })
      void queryClient.invalidateQueries({ queryKey: ['sessions'] })
      dispatch({ type: 'DONE' })
    }
  }, [state.phase, sendComplete, uploadAudio, queryClient])

  // ── Kết nối transport dùng chung cho start & resume ──
  const connectSession = useCallback(
    async (sessionRes: CreateSessionResponse, initialSecondsLeft?: number) => {
      const secs = initialSecondsLeft ?? sessionRes.maxSeconds
      dispatch({ type: 'SESSION_CREATED', sessionId: sessionRes.sessionId, maxSeconds: secs })

      let transport: VoiceTransport
      let endpoint: string | undefined
      try {
        const result = createTransport(sessionRes.streamAuth)
        transport = result.transport
        endpoint = result.endpoint
      } catch (e) {
        dispatch({ type: 'ERROR', msg: (e as Error).message })
        return
      }

      transportRef.current = transport
      dispatch({ type: 'CONNECTING' })

      const token = auth.user?.access_token ?? ''
      const ev: VoiceEvents = {
        onReady: (maxSecs) => {
          const effectiveSecs = initialSecondsLeft ? Math.min(initialSecondsLeft, maxSecs) : maxSecs
          dispatch({ type: 'CONNECTED', maxSeconds: effectiveSecs })
          if (topicId) saveLiveSession(sessionRes.sessionId, topicId)
          startHeartbeat(sessionRes.sessionId)
          if (hasLiveMic(captureRef.current)) {
            try {
              recorderRef.current = createRecorder(captureRef.current!.getStream())
              recorderRef.current.start()
            } catch {
              recorderRef.current = null
            }
          }
        },
        onTranscript: (e) => dispatch({ type: 'TRANSCRIPT', event: e }),
        onAiSpeaking: (speaking) => dispatch({ type: 'AI_SPEAKING', speaking }),
        onTimeSync: (s) => dispatch({ type: 'TIME_SYNC', secs: s }),
        onEnded: (reason) => {
          if (reason === 'time_limit' || reason === 'user_stop') void handleEnd()
          else dispatch({ type: 'ERROR', msg: `Phiên kết thúc: ${reason}` })
        },
        onError: (code, msg) => {
          if (code === 'MIC_DENIED') {
            captureRef.current?.stop()
            captureRef.current = null
            dispatch({
              type: 'MIC_ERR',
              msg: 'Trình duyệt chặn micro — vào Settings → cho phép microphone rồi bấm lại.',
            })
            return
          }
          if (msg.includes('Timed out waiting for audio bytes')) {
            if (heartbeatRef.current) { clearInterval(heartbeatRef.current); heartbeatRef.current = null }
            void transportRef.current?.stop()
            void queryClient.invalidateQueries({ queryKey: ['quota'] })
            dispatch({
              type: 'MIC_ERR',
              msg: 'Kết nối AI tạm ngắt do chờ quá lâu. Bấm "Tiếp tục phiên cũ" để nói tiếp.',
            })
            return
          }
          const friendly =
            code === 'GATEWAY_TIMEOUT' ? S.errorGatewayTimeout :
            code === 'BEDROCK_ERROR' || code === 'STREAM_ERROR' ? `Lỗi kết nối AI: ${msg}` :
            `${code}: ${msg}`
          dispatch({ type: 'ERROR', msg: friendly })
        },
        onLevels: (user, ai) => dispatch({ type: 'LEVELS', user, ai }),
      }

      const systemPrompt = sessionRes.systemPrompt || topic?.systemPrompt
      try {
        if (transport instanceof GatewayTransport && endpoint) {
          await transport.startWithEndpoint(
            endpoint,
            { sessionId: sessionRes.sessionId, token, maxSeconds: secs },
            ev,
          )
        } else {
          await transport.start(
            { sessionId: sessionRes.sessionId, token, maxSeconds: secs, systemPrompt },
            ev,
          )
        }
      } catch (e) {
        dispatch({ type: 'ERROR', msg: (e as Error).message })
      }
    },
    [auth.user?.access_token, handleEnd, queryClient, startHeartbeat, topic?.systemPrompt, topicId],
  )

  // ── Tiếp tục phiên cũ (reload hoặc quay lại phòng cũ) ──
  const handleResume = useCallback(
    async (sid: string) => {
      dispatch({ type: 'CREATING' })

      if (!hasLiveMic(captureRef.current)) {
        captureRef.current?.stop()
        captureRef.current = null
        try {
          captureRef.current = await startCapture()
        } catch (e) {
          const err = e as Error & { code?: string }
          const msg =
            err.code === 'MIC_DENIED'
              ? 'Trình duyệt chặn micro — vào Settings → cho phép microphone rồi bấm lại.'
              : err.code === 'MIC_NOT_FOUND'
                ? 'Không tìm thấy microphone. Cắm thiết bị rồi bấm lại.'
                : 'Bấm "Tiếp tục phiên cũ" để kết nối lại micro.'
          dispatch({ type: 'MIC_ERR', msg })
          return
        }
      }

      let sessionRes: CreateSessionResponse | null = null
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          sessionRes = await apiFetch<CreateSessionResponse>(`/voice-sessions/${sid}/resume`, {
            method: 'POST',
            body: {},
          })
          break
        } catch (e) {
          if (e instanceof ApiError && e.code === 'RESUME_DENIED_OR_RATE_LIMITED' && attempt === 0) {
            await new Promise((r) => setTimeout(r, 2500))
            continue
          }
          clearLiveSession()
          void queryClient.invalidateQueries({ queryKey: ['quota'] })
          dispatch({ type: 'ERROR', msg: describeError(e) })
          return
        }
      }

      if (!sessionRes) return

      // Khôi phục transcript đã lưu cục bộ (nếu có)
      const savedTurns = loadPending(sid)
      if (savedTurns && savedTurns.length > 0) {
        dispatch({
          type: 'RESTORE_TRANSCRIPT',
          events: savedTurns.map((t) => ({ speaker: t.speaker, text: t.text, final: true })),
        })
      }

      const nowSec = Math.floor(Date.now() / 1000)
      const remaining = sessionRes.expiresAt
        ? Math.max(1, sessionRes.expiresAt - nowSec)
        : sessionRes.maxSeconds

      await connectSession(sessionRes, remaining)
    },
    [connectSession, queryClient],
  )

  // ── Tự động tiếp tục phiên khi reload trang hoặc quay lại đúng phòng đang có phiên ──
  useEffect(() => {
    if (autoResumedRef.current || state.phase !== 'idle') return
    if (quota.isPending || quota.isFetching) return
    if (!isSameActiveRoom || !activeSessionId) return
    autoResumedRef.current = true
    void handleResume(activeSessionId)
  }, [quota.isPending, quota.isFetching, isSameActiveRoom, activeSessionId, state.phase, handleResume])

  // ── Hủy phiên cũ ──
  const handleCancelActive = async (sid: string): Promise<boolean> => {
    setCancelling(true)
    try {
      await apiFetch<CancelSessionResponse>(`/voice-sessions/${sid}/cancel`, {
        method: 'POST',
        body: {},
      })
      clearPending(sid)
      clearLiveSession()
      await queryClient.invalidateQueries({ queryKey: ['quota'] })
      await queryClient.invalidateQueries({ queryKey: ['sessions'] })
      return true
    } catch (e) {
      dispatch({ type: 'ERROR', msg: describeError(e) })
      return false
    } finally {
      setCancelling(false)
    }
  }

  // ── Bắt đầu phiên mới (xin mic → tạo phiên → kết nối) ──
  const handleStart = async (skipConfirm = false) => {
    if (!topicId) return

    // Nếu đang có phiên ở phòng khác → yêu cầu xác nhận hủy phiên cũ trước
    if (!skipConfirm && isOtherActiveRoom && activeSessionId) {
      setShowSwitchConfirm(true)
      return
    }

    dispatch({ type: 'CREATING' })

    if (!hasLiveMic(captureRef.current)) {
      captureRef.current?.stop()
      captureRef.current = null
      try {
        const cap = await startCapture()
        captureRef.current = cap
      } catch (e) {
        const err = e as Error & { code?: string }
        const msg =
          err.code === 'MIC_DENIED'
            ? 'Trình duyệt chặn micro — vào Settings → cho phép microphone rồi bấm lại.'
            : err.code === 'MIC_NOT_FOUND'
              ? 'Không tìm thấy microphone. Cắm thiết bị rồi bấm lại.'
              : S.errorGeneric
        dispatch({ type: 'MIC_ERR', msg })
        return
      }
    }

    let sessionRes: CreateSessionResponse
    try {
      sessionRes = await apiFetch<CreateSessionResponse>('/voice-sessions', {
        method: 'POST',
        body: { topicId, clientRequestId: crypto.randomUUID() },
      })
    } catch (e) {
      if (e instanceof ApiError && e.code === 'ACTIVE_SESSION_EXISTS') {
        await queryClient.invalidateQueries({ queryKey: ['quota'] })
        dispatch({ type: 'MIC_ERR', msg: '' })
        setShowSwitchConfirm(true)
        return
      }
      if (e instanceof ApiError && e.code === 'DUPLICATE_REQUEST_ID') {
        try {
          sessionRes = await apiFetch<CreateSessionResponse>('/voice-sessions', {
            method: 'POST',
            body: { topicId, clientRequestId: crypto.randomUUID() },
          })
        } catch (e2) {
          dispatch({ type: 'ERROR', msg: describeError(e2) })
          return
        }
      } else {
        dispatch({ type: 'ERROR', msg: describeError(e) })
        return
      }
    }

    void queryClient.invalidateQueries({ queryKey: ['quota'] })
    await connectSession(sessionRes)
  }

  const handleConfirmSwitchRoom = async () => {
    if (!activeSessionId) {
      setShowSwitchConfirm(false)
      return
    }
    const ok = await handleCancelActive(activeSessionId)
    setShowSwitchConfirm(false)
    if (ok) {
      await handleStart(true)
    }
  }

  // ── Thoát & hủy phiên đang live (không gửi chấm điểm) ──
  const handleExitLive = async () => {
    const sid = sessionIdRef.current
    if (heartbeatRef.current) { clearInterval(heartbeatRef.current); heartbeatRef.current = null }
    captureRef.current?.stop()
    await transportRef.current?.stop()
    if (sid) {
      await handleCancelActive(sid)
    } else {
      clearLiveSession()
    }
    navigate('/', { replace: true })
  }

  // ── Gửi pending ──
  const handleSendPending = async () => {
    const turns = state.pendingTurns
    if (!turns) return
    // Tìm sessionId từ key pending
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i)
      if (key?.startsWith('speakapp:pending:')) {
        const sid = key.replace('speakapp:pending:', '')
        const ok = await sendComplete(sid, turns)
        if (ok) dispatch({ type: 'CLEAR_PENDING' })
        return
      }
    }
  }

  // ── Render ────────────────────────────────────────────────────────────────

  if (!topicId || (!topic && topicsData)) {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-white/95 bg-white/75 p-8 text-center text-[#4a5772] backdrop-blur-md">
        Không tìm thấy chủ đề.{' '}
        <button
          className="cursor-pointer font-semibold text-[#2575fc] underline"
          onClick={() => navigate('/')}
        >
          Về trang chủ
        </button>
      </div>
    )
  }

  const pct = state.maxSeconds > 0 ? (state.secondsLeft / state.maxSeconds) * 100 : 0
  const urgent = state.secondsLeft <= 60 && state.phase === 'live'
  const warn30 = state.secondsLeft <= 30 && state.phase === 'live'

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      {/* Pending banner */}
      {state.pendingTurns && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-5 py-3.5 text-sm font-medium text-amber-800 shadow-xs">
          <span>{S.talkPendingBanner(state.pendingTurns.length.toString())}</span>
          <button
            onClick={() => void handleSendPending()}
            className="shrink-0 cursor-pointer rounded-full bg-amber-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
          >
            {S.talkSendPending}
          </button>
        </div>
      )}

      {/* Header chủ đề */}
      {topic && (
        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-white/95 bg-white/75 p-6 shadow-[0_14px_40px_rgba(79,102,190,0.08)] backdrop-blur-md sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-indigo-50/90 px-3 py-1 text-xs font-semibold text-[#3451d1] transition-colors hover:bg-indigo-100"
              >
                ← Chủ đề
              </button>
              {topic.level && (
                <span className="rounded-full border border-indigo-200/80 bg-[#e6ecff] px-2.5 py-0.5 text-xs font-bold text-[#3451d1]">
                  {topic.level}
                </span>
              )}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#0c1a3e] sm:text-3xl">
              {topic.title}
            </h1>
            {topic.role && (
              <p className="mt-1 text-sm font-medium text-[#4a5772]">
                AI đóng vai: <strong className="font-semibold text-[#0c1a3e]">{topic.role}</strong>
              </p>
            )}
          </div>
        </div>
      )}

      {/* Lỗi API / transport (không phải lỗi mic inline) */}
      {state.phase === 'error' && state.errorMsg && (
        <div className="rounded-2xl border border-red-200 bg-red-50/90 p-5 text-sm text-red-700 shadow-xs">
          <p className="font-medium">{state.errorMsg}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {state.retryTurns && state.sessionId && (
              <button
                onClick={() => void sendComplete(state.sessionId!, state.retryTurns!)}
                className="cursor-pointer rounded-full bg-red-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                {S.talkSendRetry}
              </button>
            )}
            {!state.retryTurns && (
              <button
                onClick={() => {
                  if (isSameActiveRoom && activeSessionId) {
                    void handleResume(activeSessionId)
                  } else {
                    void handleStart()
                  }
                }}
                className="cursor-pointer rounded-full bg-[#2575fc] px-4 py-1.5 text-xs font-semibold text-white hover:brightness-105"
              >
                Thử lại
              </button>
            )}
            <button
              onClick={() => navigate('/')}
              className="cursor-pointer rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-100"
            >
              Về trang chủ
            </button>
          </div>
        </div>
      )}

      {/* Phase: idle — đang kiểm tra quota trước khi hiện nút */}
      {state.phase === 'idle' && (quota.isPending || quota.isFetching) && (
        <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-white/95 bg-white/80 py-14 text-center shadow-[0_14px_40px_rgba(79,102,190,0.08)] backdrop-blur-md">
          <div
            className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100"
            style={{ borderTopColor: '#2575fc', borderRightColor: '#7c5dfa' }}
          />
          <span className="text-base font-bold text-[#0c1a3e]">Đang kiểm tra phiên...</span>
        </div>
      )}

      {/* Phase: idle — hỗ trợ Tiếp tục phiên cũ / Bắt đầu mới / Cảnh báo phòng khác */}
      {state.phase === 'idle' && !quota.isPending && !quota.isFetching && (
        <div className="flex flex-col items-center gap-5 rounded-3xl border border-white/95 bg-white/80 px-6 py-12 text-center shadow-[0_14px_40px_rgba(79,102,190,0.09)] backdrop-blur-md">
          <img
            src="/hero-robot.jpg"
            alt="SpeakApp AI"
            className="h-36 w-36 select-none object-contain mix-blend-multiply"
            style={{
              WebkitMaskImage:
                'radial-gradient(circle at 50% 50%, black 46%, transparent 72%)',
              maskImage:
                'radial-gradient(circle at 50% 50%, black 46%, transparent 72%)',
            }}
          />
          {state.errorMsg && (
            <p className="max-w-md rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600">
              {state.errorMsg}
            </p>
          )}

          {isSameActiveRoom && activeSessionId ? (
            <>
              <div className="max-w-md rounded-2xl border border-amber-200 bg-amber-50/90 px-5 py-3 text-sm font-medium text-amber-800">
                Bạn đang có một phiên luyện nói chưa kết thúc ở phòng này. Bấm nút bên dưới để tiếp tục ngay!
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={() => void handleResume(activeSessionId)}
                  disabled={cancelling}
                  className="inline-flex min-h-[52px] min-w-[260px] cursor-pointer items-center justify-center gap-2.5 rounded-full px-9 py-3.5 text-lg font-semibold text-white transition-all hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.98] disabled:opacity-60"
                  style={{
                    background: 'linear-gradient(90deg, #d97706 0%, #f59e0b 100%)',
                    boxShadow: '0 14px 30px -6px rgba(217, 119, 6, 0.45)',
                  }}
                >
                  <span>Tiếp tục phiên cũ</span>
                  <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path
                      d="M6.25 3.75L10.5 8L6.25 12.25"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  disabled={cancelling}
                  onClick={() => {
                    if (window.confirm('Bạn có chắc muốn hủy phiên cũ này không?')) {
                      void handleCancelActive(activeSessionId)
                    }
                  }}
                  className="min-h-[52px] cursor-pointer rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-600 transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
                >
                  {cancelling ? 'Đang hủy...' : 'Hủy phiên cũ'}
                </button>
              </div>
            </>
          ) : (
            <>
              {isOtherActiveRoom && (
                <div className="max-w-lg rounded-2xl border border-amber-200 bg-amber-50/90 px-5 py-3 text-sm font-medium text-amber-800">
                  Bạn đang có một phiên chưa kết thúc ở chủ đề <strong>{activeTopicTitle}</strong>. Bắt đầu phòng này sẽ hủy phiên cũ.
                </div>
              )}
              <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50/90 px-4 py-1.5 text-sm font-medium text-[#3451d1]">
                🎧 {S.talkWearHeadphones}
              </div>
              <button
                onClick={() => void handleStart()}
                disabled={cancelling}
                className="inline-flex min-h-[52px] min-w-[260px] cursor-pointer items-center justify-center gap-2.5 rounded-full px-9 py-3.5 text-lg font-semibold text-white transition-all hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.98] disabled:opacity-60"
                style={{
                  background: 'linear-gradient(90deg, #1b6cf5 0%, #2575fc 55%, #1668f2 100%)',
                  boxShadow: '0 14px 30px -6px rgba(37, 117, 252, 0.5)',
                }}
              >
                <span>{S.talkStart}</span>
                <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M6.25 3.75L10.5 8L6.25 12.25"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </>
          )}
        </div>
      )}

      {/* Modal xác nhận hủy phiên cũ khi tham gia phòng khác */}
      {showSwitchConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-white/95 bg-white/95 p-7 shadow-[0_24px_60px_rgba(15,27,61,0.22)] backdrop-blur-md">
            <h2 className="text-xl font-extrabold text-[#0c1a3e]">
              Hủy phiên cũ để vào phòng mới?
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4a5772]">
              Bạn đang có một phiên chưa kết thúc ở chủ đề{' '}
              <strong className="font-bold text-[#0c1a3e]">{activeTopicTitle}</strong>. Nếu tiếp tục, phiên cũ sẽ bị hủy và không thể quay lại.
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                disabled={cancelling}
                onClick={() => setShowSwitchConfirm(false)}
                className="cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Đóng
              </button>
              {activeTopicId && (
                <button
                  type="button"
                  disabled={cancelling}
                  onClick={() => {
                    setShowSwitchConfirm(false)
                    navigate(`/talk/${activeTopicId}`, { replace: true })
                  }}
                  className="cursor-pointer rounded-full border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800 hover:bg-amber-100"
                >
                  Quay lại phiên cũ
                </button>
              )}
              <button
                type="button"
                disabled={cancelling}
                onClick={() => void handleConfirmSwitchRoom()}
                className="cursor-pointer rounded-full bg-red-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-red-600 disabled:opacity-60"
              >
                {cancelling ? 'Đang hủy...' : 'Hủy phiên cũ & Bắt đầu'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Phase: creating / connecting */}
      {(state.phase === 'creating' || state.phase === 'connecting') && (
        <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-white/95 bg-white/80 py-14 text-center shadow-[0_14px_40px_rgba(79,102,190,0.08)] backdrop-blur-md">
          <div
            className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100"
            style={{ borderTopColor: '#2575fc', borderRightColor: '#7c5dfa' }}
          />
          <span className="text-base font-bold text-[#0c1a3e]">
            {state.phase === 'creating' ? 'Đang tạo phiên...' : 'Đang kết nối với AI...'}
          </span>
        </div>
      )}

      {/* Phase: live */}
      {state.phase === 'live' && (
        <div className="flex flex-col gap-5">
          {/* Đồng hồ + tiến trình + trạng thái AI */}
          <div className="flex flex-col gap-4 rounded-3xl border border-white/95 bg-white/80 p-6 shadow-[0_12px_34px_rgba(79,102,190,0.08)] backdrop-blur-md">
            <div className="flex items-center gap-5">
              <div
                className={`font-mono text-4xl font-extrabold tabular-nums ${
                  urgent ? (warn30 ? 'animate-pulse text-red-600' : 'text-orange-500') : 'text-[#0c1a3e]'
                }`}
                aria-live={warn30 ? 'assertive' : 'off'}
                aria-label={`Thời gian còn lại: ${formatDuration(state.secondsLeft)}`}
              >
                {formatDuration(state.secondsLeft)}
              </div>
              <div className="flex-1">
                <div className="h-3 overflow-hidden rounded-full bg-indigo-100/80">
                  <div
                    className="h-full rounded-full transition-all duration-1000"
                    style={{
                      width: `${pct}%`,
                      background: urgent
                        ? 'linear-gradient(90deg, #f97316 0%, #ef4444 100%)'
                        : 'linear-gradient(90deg, #2575fc 0%, #6366f1 100%)',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Trạng thái AI + level */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-indigo-100/80 pt-3.5 text-sm">
              <span
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold ${
                  state.aiSpeaking
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
                    : 'bg-indigo-50 text-[#3451d1] border border-indigo-200/80'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    state.aiSpeaking ? 'animate-pulse bg-emerald-500' : 'bg-[#4c6ef5]'
                  }`}
                />
                {state.aiSpeaking ? S.talkAiSpeaking : S.talkAiListening}
              </span>
              <div className="flex items-center gap-5">
                <LevelBar label="Bạn" value={state.userLevel} />
                <LevelBar label="AI" value={state.aiLevel} />
              </div>
            </div>
          </div>

          {/* Transcript */}
          <div
            className="flex max-h-[420px] min-h-[260px] flex-col gap-3 overflow-y-auto rounded-3xl border border-white/95 bg-white/75 p-5 shadow-[0_12px_34px_rgba(79,102,190,0.07)] backdrop-blur-md"
            aria-live="polite"
            aria-label="Nội dung hội thoại"
          >
            {state.transcript.length === 0 && (
              <p className="my-auto py-8 text-center text-sm font-medium text-slate-400">
                Bắt đầu nói để thấy nội dung hội thoại hiển thị tại đây...
              </p>
            )}
            {state.transcript.map((t, i) => (
              <div key={i} className={`flex ${t.speaker === 'USER' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed shadow-xs ${
                    t.speaker === 'USER'
                      ? 'rounded-br-md text-white'
                      : 'rounded-bl-md border border-indigo-100/90 bg-white text-[#0c1a3e]'
                  } ${!t.final ? 'italic opacity-65' : ''}`}
                  style={
                    t.speaker === 'USER'
                      ? { background: 'linear-gradient(90deg, #1b6cf5 0%, #2575fc 100%)' }
                      : undefined
                  }
                >
                  {t.text}
                </div>
              </div>
            ))}
            <div ref={transcriptEndRef} />
          </div>

          {/* Nút thoát (hủy phiên) & nút kết thúc (chấm điểm) */}
          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              disabled={cancelling}
              onClick={() => setShowExitConfirm(true)}
              className="min-h-[46px] cursor-pointer rounded-full border border-slate-200 bg-white/90 px-6 py-2.5 text-sm font-semibold text-slate-600 shadow-xs transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {cancelling ? 'Đang thoát...' : 'Thoát phiên'}
            </button>
            <button
              type="button"
              disabled={buildTurns(state.transcript).length === 0 || cancelling}
              title={
                buildTurns(state.transcript).length === 0
                  ? 'Cần ít nhất 1 câu hội thoại để kết thúc và chấm điểm'
                  : undefined
              }
              onClick={() => void handleEnd()}
              className="min-h-[46px] cursor-pointer rounded-full bg-red-500 px-7 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_-4px_rgba(239,68,68,0.45)] transition-all hover:bg-red-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
            >
              {S.talkEnd}
            </button>
          </div>
        </div>
      )}

      {/* Modal xác nhận thoát & hủy phiên đang live */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-white/95 bg-white/95 p-7 shadow-[0_24px_60px_rgba(15,27,61,0.22)] backdrop-blur-md">
            <h2 className="text-xl font-extrabold text-[#0c1a3e]">
              Thoát và hủy phiên này?
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4a5772]">
              Phiên luyện nói hiện tại sẽ bị hủy ngay lập tức và nội dung hội thoại sẽ không được lưu để chấm điểm.
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                disabled={cancelling}
                onClick={() => setShowExitConfirm(false)}
                className="cursor-pointer rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Tiếp tục nói
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={() => {
                  setShowExitConfirm(false)
                  void handleExitLive()
                }}
                className="cursor-pointer rounded-full bg-red-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-red-600 disabled:opacity-60"
              >
                {cancelling ? 'Đang thoát...' : 'Thoát & Hủy phiên'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Phase: ending */}
      {state.phase === 'ending' && (
        <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-white/95 bg-white/80 py-14 text-center shadow-[0_14px_40px_rgba(79,102,190,0.08)] backdrop-blur-md">
          <div
            className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100"
            style={{ borderTopColor: '#2575fc', borderRightColor: '#7c5dfa' }}
          />
          <span className="text-base font-bold text-[#0c1a3e]">{S.talkSending}</span>
        </div>
      )}
    </div>
  )
}

function LevelBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-semibold text-slate-500">{label}</span>
      <div className="h-2 w-20 overflow-hidden rounded-full bg-indigo-100/80">
        <div
          className="h-full rounded-full transition-all duration-100"
          style={{
            width: `${Math.round(value * 100)}%`,
            background: 'linear-gradient(90deg, #38bdf8 0%, #10b981 100%)',
          }}
        />
      </div>
    </div>
  )
}
