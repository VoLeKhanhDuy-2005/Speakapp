export type Speaker = 'USER' | 'AI'

export interface TranscriptEvent {
  speaker: Speaker
  text: string
  final: boolean
}

export interface VoiceEvents {
  onReady(maxSeconds: number): void
  onTranscript(e: TranscriptEvent): void
  onAiSpeaking(speaking: boolean): void
  onTimeSync(secondsRemaining: number): void
  onEnded(reason: 'user_stop' | 'time_limit' | 'error' | 'closed'): void
  onError(code: string, message: string): void
  onLevels?(user: number, ai: number): void  // 0..1, ~15 lần/giây
}

export interface VoiceTransport {
  start(
    ctx: { sessionId: string; token: string; maxSeconds: number; systemPrompt?: string },
    ev: VoiceEvents,
  ): Promise<void>
  stop(): Promise<void>                     // idempotent
  getMicStream?(): MediaStream | null       // cho FE5 (ghi âm tuỳ chọn)
  /** Chỉ MockTransport: gửi chữ thay cho giọng nói. */
  sendUserText?(text: string): void
}
