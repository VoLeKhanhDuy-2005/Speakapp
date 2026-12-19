/**
 * DirectTransport — trình duyệt gọi thẳng Bedrock Nova Sonic.
 * Dùng STS credentials tạm (15 phút) từ streamAuth trả về Lambda (mode=sts-lab).
 * Không cần Gateway, không cần key cứng.
 */
import {
  BedrockRuntimeClient,
  InvokeModelWithBidirectionalStreamCommand,
} from '@aws-sdk/client-bedrock-runtime'
import { startCapture, type CaptureHandle } from '../audio/capture'
import { AudioPlayback } from '../audio/playback'
import { INPUT_SAMPLE_RATE } from '../constants'
import type { VoiceTransport, VoiceEvents } from '../types'

const MODEL_ID = 'amazon.nova-2-sonic-v1:0'
const HEARTBEAT_MS = 5_000   // Nova Sonic keepalive
const INITIAL_GREETING_TRIGGER = 'Start the conversation by greeting me and asking your first question.'

export interface DirectCredentials {
  accessKeyId: string
  secretAccessKey: string
  sessionToken: string
  region: string
  modelId?: string    // override model nếu cần
}

export class DirectTransport implements VoiceTransport {
  private creds: DirectCredentials
  private capture: CaptureHandle | null = null
  private playback: AudioPlayback | null = null
  private stopped = false
  private pushEvent: ((chunk: Uint8Array | null) => void) | null = null
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null
  private promptName = ''
  private audioContentName = ''

  constructor(creds: DirectCredentials) {
    this.creds = creds
  }

  async start(
    ctx: { sessionId: string; token: string; maxSeconds: number; systemPrompt?: string },
    ev: VoiceEvents,
  ): Promise<void> {
    this.stopped = false

    // ── 1. Mic ────────────────────────────────────────────────────────────────
    try {
      this.capture = await startCapture()
    } catch (e) {
      const err = e as Error & { code?: string }
      ev.onError(err.code ?? 'MIC_ERROR', err.message)
      return
    }

    // ── 2. Playback ───────────────────────────────────────────────────────────
    this.playback = new AudioPlayback()
    this.playback.setCallbacks(
      (speaking) => ev.onAiSpeaking(speaking),
      (level) => ev.onLevels?.(this.capture?.level() ?? 0, level),
    )
    this.playback.resume()

    // ── 3. Bedrock client ─────────────────────────────────────────────────────
    const client = new BedrockRuntimeClient({
      region: this.creds.region,
      credentials: {
        accessKeyId: this.creds.accessKeyId,
        secretAccessKey: this.creds.secretAccessKey,
        sessionToken: this.creds.sessionToken,
      },
    })

    // ── 4. Async generator cho SDK ────────────────────────────────────────────
    const eventQueue: Uint8Array[] = []
    let resolver: ((v: Uint8Array | null) => void) | null = null

    const push = (chunk: Uint8Array | null) => {
      if (resolver) { const r = resolver; resolver = null; r(chunk) }
      else if (chunk !== null) eventQueue.push(chunk)
    }
    this.pushEvent = push

    const self = this
    async function* inputStream(): AsyncIterable<{ chunk: { bytes: Uint8Array } }> {
      while (!self.stopped) {
        let chunk: Uint8Array | null
        if (eventQueue.length > 0) {
          chunk = eventQueue.shift()!
        } else {
          chunk = await new Promise<Uint8Array | null>((r) => { resolver = r })
        }
        if (chunk === null) break
        yield { chunk: { bytes: chunk } }
      }
    }

    // ── 5. IDs ────────────────────────────────────────────────────────────────
    this.promptName = crypto.randomUUID()
    this.audioContentName = crypto.randomUUID()
    const textContentName = crypto.randomUUID()
    const modelId = this.creds.modelId ?? MODEL_ID

    // ── 6. Init events ────────────────────────────────────────────────────────
    const enc = (obj: unknown) => new TextEncoder().encode(JSON.stringify(obj))

    push(enc({ event: { sessionStart: {
      inferenceConfiguration: { maxTokens: 1024, topP: 0.9, temperature: 0.7 },
    }}}))

    push(enc({ event: { promptStart: {
      promptName: this.promptName,
      textOutputConfiguration: { mediaType: 'text/plain' },
      audioOutputConfiguration: {
        mediaType: 'audio/lpcm', sampleRateHertz: 24000,
        sampleSizeBits: 16, channelCount: 1,
        voiceId: 'matthew', encoding: 'base64', audioType: 'SPEECH',
      },
    }}}))

    push(enc({ event: { contentStart: {
      promptName: this.promptName, contentName: textContentName,
      type: 'TEXT', interactive: true, role: 'SYSTEM',
      textInputConfiguration: { mediaType: 'text/plain' },
    }}}))

    push(enc({ event: { textInput: {
      promptName: this.promptName, contentName: textContentName,
      content:
        ctx.systemPrompt?.trim() ||
        'You are a friendly English conversation coach. Keep responses to 2-3 sentences.',
    }}}))

    push(enc({ event: { contentEnd: { promptName: this.promptName, contentName: textContentName }}}))

    // Kích hoạt lượt đầu để Nova Sonic chủ động chào hỏi và đặt câu hỏi mở đầu
    const triggerContentName = crypto.randomUUID()
    push(enc({ event: { contentStart: {
      promptName: this.promptName, contentName: triggerContentName,
      type: 'TEXT', interactive: true, role: 'USER',
      textInputConfiguration: { mediaType: 'text/plain' },
    }}}))

    push(enc({ event: { textInput: {
      promptName: this.promptName, contentName: triggerContentName,
      content: INITIAL_GREETING_TRIGGER,
    }}}))

    push(enc({ event: { contentEnd: { promptName: this.promptName, contentName: triggerContentName }}}))

    push(enc({ event: { contentStart: {
      promptName: this.promptName, contentName: this.audioContentName,
      type: 'AUDIO', interactive: true, role: 'USER',
      audioInputConfiguration: {
        mediaType: 'audio/lpcm', sampleRateHertz: INPUT_SAMPLE_RATE,
        sampleSizeBits: 16, channelCount: 1,
        audioType: 'SPEECH', encoding: 'base64',
      },
    }}}))

    // ── 7. Gửi lệnh ───────────────────────────────────────────────────────────
    let outputStream: AsyncIterable<unknown>
    try {
      const cmd = new InvokeModelWithBidirectionalStreamCommand({
        modelId,
        body: inputStream() as never,
      })
      const resp = await client.send(cmd) as { body?: AsyncIterable<unknown> }
      outputStream = resp.body!
    } catch (e) {
      const msg = (e as Error).message || String(e)
      ev.onError('BEDROCK_ERROR', msg)
      this.capture.stop()
      this.playback.destroy()
      return
    }

    ev.onReady(ctx.maxSeconds)

    // ── 8. Nhận output ────────────────────────────────────────────────────────
    void this._readOutput(outputStream, ev)

    // ── 9. Gửi mic chunks ────────────────────────────────────────────────────
    let lastAudioSentAt = Date.now()
    this.capture.onChunk((pcm) => {
      if (this.stopped || !this.pushEvent) return
      lastAudioSentAt = Date.now()
      const b64 = this._toBase64(new Uint8Array(pcm))
      this.pushEvent(enc({ event: { audioInput: {
        promptName: this.promptName,
        contentName: this.audioContentName,
        content: b64,
      }}}))
    })

    // ── 10. Keepalive (gửi 100ms PCM im lặng nếu > 20s không có audio chunk để tránh timeout 295s) ──
    const silentChunkB64 = this._toBase64(new Uint8Array(3200))
    this.heartbeatTimer = setInterval(() => {
      if (!this.stopped && this.pushEvent && Date.now() - lastAudioSentAt >= 20_000) {
        lastAudioSentAt = Date.now()
        this.pushEvent(enc({ event: { audioInput: {
          promptName: this.promptName,
          contentName: this.audioContentName,
          content: silentChunkB64,
        }}}))
      }
    }, HEARTBEAT_MS)
  }

  private async _readOutput(stream: AsyncIterable<unknown>, ev: VoiceEvents) {
    const contentStages = new Map<string, string>()
    try {
      for await (const event of stream) {
        if (this.stopped) break
        const ev2 = event as { chunk?: { bytes?: Uint8Array } }
        if (!ev2.chunk?.bytes) continue

        let data: Record<string, unknown>
        try {
          data = JSON.parse(new TextDecoder().decode(ev2.chunk.bytes)) as Record<string, unknown>
        } catch { continue }

        const inner = (data['event'] ?? data) as Record<string, unknown>

        if ('contentStart' in inner) {
          const cs = inner['contentStart'] as {
            contentId?: string
            additionalModelFields?: string
          }
          if (cs.contentId && typeof cs.additionalModelFields === 'string') {
            try {
              const fields = JSON.parse(cs.additionalModelFields) as { generationStage?: string }
              if (fields.generationStage) {
                contentStages.set(cs.contentId, fields.generationStage)
              }
            } catch { /* ignore malformed additionalModelFields */ }
          }
        } else if ('textOutput' in inner) {
          const to = inner['textOutput'] as {
            role?: string
            content?: string
            contentId?: string
          }
          if (to.content) {
            const trimmed = to.content.trim()
            if (trimmed.startsWith('{')) {
              try {
                const ctrl = JSON.parse(trimmed) as { interrupted?: boolean }
                if (ctrl.interrupted === true) {
                  this.playback?.clear()
                  ev.onAiSpeaking(false)
                  continue
                }
              } catch { /* normal text, not JSON */ }
            }
            const speaker = to.role === 'ASSISTANT' ? 'AI' : 'USER'
            if (speaker === 'USER' && trimmed === INITIAL_GREETING_TRIGGER) {
              continue
            }
            const stage = to.contentId ? contentStages.get(to.contentId) : undefined
            const isSpeculative = speaker === 'AI' && stage === 'SPECULATIVE'
            ev.onTranscript({ speaker, text: to.content, final: !isSpeculative })
          }
        } else if ('audioOutput' in inner) {
          const ao = inner['audioOutput'] as { content?: string }
          if (ao.content) {
            const raw = this._fromBase64(ao.content)
            this.playback?.enqueue(raw)
          }
        } else if ('completionEnd' in inner || 'promptEnd' in inner || 'sessionEnd' in inner) {
          if (!this.stopped) ev.onEnded('user_stop')
        }
      }
    } catch (e) {
      if (!this.stopped) {
        ev.onError('STREAM_ERROR', (e as Error).message)
      }
    }
  }

  async stop(): Promise<void> {
    if (this.stopped) return
    this.stopped = true

    if (this.heartbeatTimer) { clearInterval(this.heartbeatTimer); this.heartbeatTimer = null }

    // Đóng stream Bedrock đúng thứ tự
    if (this.pushEvent) {
      const enc = (obj: unknown) => new TextEncoder().encode(JSON.stringify(obj))
      this.pushEvent(enc({ event: { contentEnd: { promptName: this.promptName, contentName: this.audioContentName }}}))
      this.pushEvent(enc({ event: { promptEnd: { promptName: this.promptName }}}))
      this.pushEvent(enc({ event: { sessionEnd: {}}}))
      this.pushEvent(null)   // đóng generator
    }

    this.capture?.stop()
    this.capture = null
    this.playback?.destroy()
    this.playback = null
  }

  getMicStream(): MediaStream | null {
    return this.capture?.getStream() ?? null
  }

  // ── Utils ─────────────────────────────────────────────────────────────────
  private _toBase64(buf: Uint8Array): string {
    let s = ''
    for (let i = 0; i < buf.length; i++) s += String.fromCharCode(buf[i]!)
    return btoa(s)
  }

  private _fromBase64(b64: string): ArrayBuffer {
    const bin = atob(b64)
    const buf = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i)
    return buf.buffer
  }
}
