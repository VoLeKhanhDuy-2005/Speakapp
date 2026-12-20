import type { VoiceEvents, VoiceTransport } from '../types'
import { startCapture, type CaptureHandle } from '../audio/capture'
import { AudioPlayback } from '../audio/playback'

const BUFFER_THRESHOLD = 256 * 1024
const AUTH_TIMEOUT_MS = 10_000

const WS_ERROR_MAP: Record<number, string> = {
  4001: 'AUTH_FAILED',
  4003: 'SESSION_INVALID',
  4008: 'TIME_LIMIT',
  4009: 'ALREADY_CONNECTED',
  1011: 'INTERNAL_ERROR',
}

/**
 * WebSocket transport -- theo VOICE-PROTOCOL.md.
 */
export class GatewayTransport implements VoiceTransport {
  private ws: WebSocket | null = null
  private capture: CaptureHandle | null = null
  private playback = new AudioPlayback()
  private stopped = false
  private ev: VoiceEvents | null = null
  private micStream: MediaStream | null = null

  async start(
    _ctx: { sessionId: string; token: string; maxSeconds: number },
    _ev: VoiceEvents,
  ): Promise<void> {
    throw new Error('GatewayTransport: dùng startWithEndpoint thay thế.')
  }

  async startWithEndpoint(
    endpoint: string,
    ctx: { sessionId: string; token: string; maxSeconds: number },
    ev: VoiceEvents,
  ): Promise<void> {
    if (this.stopped) throw new Error('Transport đã dừng')
    this.ev = ev
    this.playback.resume()
    this.playback.setCallbacks(
      (speaking) => ev.onAiSpeaking(speaking),
      (aiLevel) => ev.onLevels?.(this.capture?.level() ?? 0, aiLevel),
    )

    this.ws = new WebSocket(endpoint)
    this.ws.binaryType = 'arraybuffer'

    await new Promise<void>((resolve, reject) => {
      const ws = this.ws!
      const timer = setTimeout(() => {
        reject(new Error('GATEWAY_TIMEOUT'))
      }, AUTH_TIMEOUT_MS)

      ws.onopen = () => {
        ws.send(JSON.stringify({ type: 'auth', token: ctx.token, sessionId: ctx.sessionId }))
      }

      ws.onmessage = async (e: MessageEvent) => {
        if (typeof e.data === 'string') {
          let msg: Record<string, unknown>
          try { msg = JSON.parse(e.data) as Record<string, unknown> } catch { return }

          if (msg['type'] === 'ready') {
            clearTimeout(timer)
            const maxSecs = typeof msg['maxSeconds'] === 'number' ? msg['maxSeconds'] : ctx.maxSeconds
            ev.onReady(maxSecs)
            resolve()
            try {
              this.capture = await startCapture()
              this.micStream = this.capture.getStream()
              this.capture.onChunk((pcm) => {
                if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return
                if (this.ws.bufferedAmount > BUFFER_THRESHOLD) return
                this.ws.send(pcm)
              })
            } catch (capErr) {
              const e2 = capErr as Error & { code?: string }
              ev.onError(e2.code ?? 'MIC_ERROR', e2.message)
            }
            return
          }

          this._handleTextMessage(msg)
        } else if (e.data instanceof ArrayBuffer) {
          this.playback.enqueue(e.data)
        }
      }

      ws.onerror = () => {
        clearTimeout(timer)
        reject(new Error('GATEWAY_CONNECT_ERROR'))
      }

      ws.onclose = (ce) => {
        clearTimeout(timer)
        if (!this.stopped) {
          const code = WS_ERROR_MAP[ce.code]
          if (code) ev.onError(code, ce.reason || code)
          ev.onEnded('closed')
        }
      }
    })
  }

  private _handleTextMessage(msg: Record<string, unknown>) {
    const ev = this.ev
    if (!ev) return

    switch (msg['type']) {
      case 'transcript': {
        const speaker = msg['speaker'] === 'USER' ? 'USER' : 'AI'
        ev.onTranscript({ speaker, text: String(msg['text'] ?? ''), final: msg['final'] === true })
        break
      }
      case 'interrupted':
        this.playback.clear()
        break
      case 'time':
        if (typeof msg['secondsRemaining'] === 'number') ev.onTimeSync(msg['secondsRemaining'])
        break
      case 'ended': {
        const reason = String(msg['reason'] ?? 'closed') as 'user_stop' | 'time_limit' | 'error' | 'closed'
        ev.onEnded(reason)
        break
      }
      case 'error':
        ev.onError(String(msg['code'] ?? 'UNKNOWN'), String(msg['message'] ?? ''))
        break
    }
  }

  async stop(): Promise<void> {
    if (this.stopped) return
    this.stopped = true
    this.capture?.stop()
    this.playback.destroy()
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'stop' }))
      this.ws.close(1000, 'user_stop')
    }
    this.ws = null
  }

  getMicStream(): MediaStream | null {
    return this.micStream
  }
}
