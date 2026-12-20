import type { Turn } from '@/api/types'
import type { TranscriptEvent } from '@/voice/types'

export const MAX_TURNS = 100
export const MAX_TURN_TEXT = 2000
export const MAX_TURNS_JSON_BYTES = 30_000

export function isValidTurn(t: unknown): t is Turn {
  if (typeof t !== 'object' || t === null) return false
  const o = t as Record<string, unknown>
  if (o['speaker'] !== 'USER' && o['speaker'] !== 'AI') return false
  const text = o['text']
  if (typeof text !== 'string') return false
  return text.length >= 1 && text.length <= MAX_TURN_TEXT
}

export function isValidTurns(turns: Turn[]): boolean {
  if (turns.length < 1 || turns.length > MAX_TURNS) return false
  if (!turns.every(isValidTurn)) return false
  return new Blob([JSON.stringify({ turns })]).size <= MAX_TURNS_JSON_BYTES
}

/** Làm gọn: cắt khoảng trắng 2 đầu, bỏ turn rỗng. */
export function normalizeTurns(turns: Turn[]): Turn[] {
  return turns
    .map((t) => ({ speaker: t.speaker, text: t.text.trim() }))
    .filter((t) => t.text.length > 0)
}

/** Tách text dài > MAX_TURN_TEXT tại ranh giới câu/khoảng trắng. */
function splitText(text: string): string[] {
  if (text.length <= MAX_TURN_TEXT) return [text]
  const chunks: string[] = []
  let remaining = text
  while (remaining.length > MAX_TURN_TEXT) {
    let cut = MAX_TURN_TEXT
    // Tìm ranh giới câu/khoảng trắng gần nhất về phía trước
    const sentenceBoundary = remaining.lastIndexOf('. ', cut)
    const spaceBoundary = remaining.lastIndexOf(' ', cut)
    if (sentenceBoundary > MAX_TURN_TEXT * 0.5) cut = sentenceBoundary + 1
    else if (spaceBoundary > MAX_TURN_TEXT * 0.5) cut = spaceBoundary
    chunks.push(remaining.slice(0, cut).trim())
    remaining = remaining.slice(cut).trim()
  }
  if (remaining.length > 0) chunks.push(remaining)
  return chunks
}

/**
 * Dựng danh sách turns từ transcript final để gửi POST /complete.
 * Áp dụng đủ 5 quy tắc từ plan FE3B:
 * 1. Bỏ rỗng, trim.
 * 2. Gộp liên tiếp cùng speaker nếu ≤ 2000 ký tự; > 2000 → tách.
 * 3. > 100 turns → gộp; vẫn > 100 → giữ 100 cuối.
 * 4. JSON > 30 000 byte → cắt từ cũ nhất.
 * 5. Trả mảng {speaker, text}.
 */
export function buildTurns(events: TranscriptEvent[]): Turn[] {
  // Bước 1: lọc final, trim, bỏ rỗng
  const cleaned: Turn[] = events
    .filter((e) => e.final)
    .map((e) => ({ speaker: e.speaker, text: e.text.trim() }))
    .filter((t) => t.text.length > 0)

  if (cleaned.length === 0) return []

  // Bước 2: gộp liên tiếp cùng speaker
  const merged: Turn[] = []
  for (const t of cleaned) {
    const last = merged[merged.length - 1]
    if (last && last.speaker === t.speaker) {
      const combined = `${last.text} ${t.text}`
      if (combined.length <= MAX_TURN_TEXT) {
        last.text = combined
        continue
      }
    }
    // Tách nếu quá dài
    for (const chunk of splitText(t.text)) {
      merged.push({ speaker: t.speaker, text: chunk })
    }
  }

  // Bước 3: > 100 turns → gộp rồi giữ 100 cuối
  let result = merged
  if (result.length > MAX_TURNS) {
    // Gộp một lần nữa với threshold thoáng hơn
    const remerged: Turn[] = []
    for (const t of result) {
      const last = remerged[remerged.length - 1]
      if (last && last.speaker === t.speaker && (last.text + ' ' + t.text).length <= MAX_TURN_TEXT) {
        last.text = `${last.text} ${t.text}`
      } else {
        remerged.push({ ...t })
      }
    }
    result = remerged.length > MAX_TURNS ? remerged.slice(-MAX_TURNS) : remerged
  }

  // Bước 4: JSON > 30 000 byte → cắt từ cũ nhất
  while (result.length > 0 && new Blob([JSON.stringify({ turns: result })]).size > MAX_TURNS_JSON_BYTES) {
    result = result.slice(1)
  }

  return result
}

/** Khoá lưu bản sao phiên chưa gửi. */
export function pendingKey(sessionId: string): string {
  return `speakapp:pending:${sessionId}`
}

export function savePending(sessionId: string, turns: Turn[]): void {
  try {
    sessionStorage.setItem(pendingKey(sessionId), JSON.stringify(turns))
  } catch { /* quota */ }
}

export function loadPending(sessionId: string): Turn[] | null {
  try {
    const raw = sessionStorage.getItem(pendingKey(sessionId))
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return null
    return (parsed as unknown[]).filter(isValidTurn)
  } catch {
    return null
  }
}

export function clearPending(sessionId: string): void {
  sessionStorage.removeItem(pendingKey(sessionId))
}
