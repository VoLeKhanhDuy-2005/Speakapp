import { INPUT_SAMPLE_RATE, CHUNK_MS } from '../constants'

export type ChunkCallback = (pcm: ArrayBuffer, level: number) => void

export interface CaptureHandle {
  onChunk(cb: ChunkCallback): void
  level(): number
  stop(): void
  getStream(): MediaStream
}

/**
 * Khởi động thu âm mic:
 * getUserMedia → AudioContext → AudioWorklet (pcm-capture.js) → Int16 16 kHz chunks.
 *
 * Lỗi trả về dạng Error với .code:
 * - MIC_DENIED  : NotAllowedError
 * - MIC_NOT_FOUND : NotFoundError
 * - MIC_ERROR   : lỗi khác
 */
export async function startCapture(): Promise<CaptureHandle> {
  let stream: MediaStream
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    })
  } catch (e) {
    const err = e as DOMException
    const code =
      err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError'
        ? 'MIC_DENIED'
        : err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError'
          ? 'MIC_NOT_FOUND'
          : 'MIC_ERROR'
    const ex = new Error(err.message) as Error & { code: string }
    ex.code = code
    throw ex
  }

  const ctx = new AudioContext()
  await ctx.audioWorklet.addModule('/worklets/pcm-capture.js')

  const worklet = new AudioWorkletNode(ctx, 'pcm-capture', {
    processorOptions: { targetRate: INPUT_SAMPLE_RATE, chunkMs: CHUNK_MS },
  })

  const source = ctx.createMediaStreamSource(stream)
  source.connect(worklet)
  worklet.connect(ctx.destination) // silent — worklet não emite áudio

  let currentLevel = 0
  const callbacks: ChunkCallback[] = []

  worklet.port.onmessage = (e: MessageEvent<{ pcm: ArrayBuffer; level: number }>) => {
    currentLevel = e.data.level
    for (const cb of callbacks) cb(e.data.pcm, e.data.level)
  }

  return {
    onChunk(cb) {
      callbacks.push(cb)
    },
    level() {
      return currentLevel
    },
    getStream() {
      return stream
    },
    stop() {
      worklet.disconnect()
      source.disconnect()
      stream.getTracks().forEach((t) => t.stop())
      if (ctx.state !== 'closed') {
        void ctx.close()
      }
    },
  }
}
