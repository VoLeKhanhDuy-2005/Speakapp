/**
 * Ghi âm mic bằng MediaRecorder → Blob audio/webm.
 * Chỉ ghi giọng USER (stream mic), không ghi AI.
 */

const PREFERRED_MIME = 'audio/webm;codecs=opus'
const FALLBACK_MIME = 'audio/webm'

function getSupportedMime(): string | null {
  if (typeof MediaRecorder === 'undefined') return null
  if (MediaRecorder.isTypeSupported(PREFERRED_MIME)) return PREFERRED_MIME
  if (MediaRecorder.isTypeSupported(FALLBACK_MIME)) return FALLBACK_MIME
  return null
}

export interface AudioRecorder {
  start(): void
  stop(): Promise<Blob | null>
  isSupported(): boolean
}

export function createRecorder(stream: MediaStream): AudioRecorder {
  const mime = getSupportedMime()
  let recorder: MediaRecorder | null = null
  const chunks: Blob[] = []

  return {
    isSupported() {
      return mime !== null
    },

    start() {
      if (!mime) return
      chunks.length = 0
      recorder = new MediaRecorder(stream, { mimeType: mime })
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data)
      }
      recorder.start(1000) // chunk mỗi giây
    },

    stop(): Promise<Blob | null> {
      return new Promise((resolve) => {
        if (!recorder || recorder.state === 'inactive') {
          resolve(chunks.length > 0 ? new Blob(chunks, { type: mime ?? FALLBACK_MIME }) : null)
          return
        }
        recorder.onstop = () => {
          const blob = chunks.length > 0 ? new Blob(chunks, { type: mime ?? FALLBACK_MIME }) : null
          // Dọn dẹp track
          stream.getTracks().forEach((t) => {
            if (t.readyState === 'live') t.stop()
          })
          resolve(blob)
        }
        recorder.stop()
      })
    },
  }
}

export { getSupportedMime }
