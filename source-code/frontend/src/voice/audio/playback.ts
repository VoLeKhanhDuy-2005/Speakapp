import { OUTPUT_SAMPLE_RATE } from '../constants'

type SpeakingCallback = (speaking: boolean) => void
type LevelCallback = (level: number) => void

/**
 * Hàng đợi phát PCM16 24 kHz từ AI.
 * - enqueue(): lên lịch liên tục, không hở/không chồng.
 * - clear(): bỏ tất cả (dùng khi nhận 'interrupted').
 * - resume(): phải gọi trong user gesture để vượt autoplay policy.
 */
export class AudioPlayback {
  private ctx: AudioContext | null = null
  private nextStartTime = 0
  private playing = false
  private pendingCount = 0
  private onSpeaking: SpeakingCallback = () => undefined
  private onLevel: LevelCallback = () => undefined
  private analyser: AnalyserNode | null = null
  private levelTimer: ReturnType<typeof setInterval> | null = null
  private sources: AudioBufferSourceNode[] = []

  setCallbacks(onSpeaking: SpeakingCallback, onLevel?: LevelCallback) {
    this.onSpeaking = onSpeaking
    if (onLevel) this.onLevel = onLevel
  }

  /** Gọi trong user gesture (nút Bắt đầu). */
  resume() {
    if (!this.ctx) {
      this.ctx = new AudioContext({ sampleRate: OUTPUT_SAMPLE_RATE })
      this.analyser = this.ctx.createAnalyser()
      this.analyser.fftSize = 256
      this.analyser.connect(this.ctx.destination)
      this.nextStartTime = this.ctx.currentTime

      this.levelTimer = setInterval(() => {
        if (!this.analyser || !this.ctx) return
        const data = new Uint8Array(this.analyser.frequencyBinCount)
        this.analyser.getByteTimeDomainData(data)
        let sum = 0
        for (let i = 0; i < data.length; i++) {
          const v = (data[i]! - 128) / 128
          sum += v * v
        }
        this.onLevel(Math.sqrt(sum / data.length))
      }, 66) // ~15 lần/giây
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume()
  }

  enqueue(pcm16: ArrayBuffer) {
    if (!this.ctx || !this.analyser) return

    const int16 = new Int16Array(pcm16)
    const float32 = new Float32Array(int16.length)
    for (let i = 0; i < int16.length; i++) {
      float32[i] = (int16[i]!) / 32768
    }

    const buffer = this.ctx.createBuffer(1, float32.length, OUTPUT_SAMPLE_RATE)
    buffer.getChannelData(0).set(float32)

    const source = this.ctx.createBufferSource()
    source.buffer = buffer
    source.connect(this.analyser)

    const now = this.ctx.currentTime
    if (this.nextStartTime < now) this.nextStartTime = now

    source.start(this.nextStartTime)
    this.nextStartTime += buffer.duration
    this.pendingCount++
    this.sources.push(source)

    if (!this.playing) {
      this.playing = true
      this.onSpeaking(true)
    }

    source.onended = () => {
      this.sources = this.sources.filter((s) => s !== source)
      this.pendingCount = Math.max(0, this.pendingCount - 1)
      if (this.pendingCount === 0) {
        this.playing = false
        this.onSpeaking(false)
      }
    }
  }

  /** Dừng và xoá hàng đợi (barge-in). */
  clear() {
    for (const src of this.sources) {
      try { src.stop() } catch { /* đã dừng */ }
      src.disconnect()
    }
    this.sources = []
    this.pendingCount = 0
    if (this.playing) {
      this.playing = false
      this.onSpeaking(false)
    }
    if (this.ctx) this.nextStartTime = this.ctx.currentTime
  }

  destroy() {
    this.clear()
    if (this.levelTimer !== null) clearInterval(this.levelTimer)
    if (this.ctx) {
      this.analyser?.disconnect()
      void this.ctx.close()
      this.ctx = null
    }
  }
}
