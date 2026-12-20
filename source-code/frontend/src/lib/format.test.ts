import { describe, expect, it } from 'vitest'
import { formatDuration } from './format'
import { isValidTurns, normalizeTurns, buildTurns } from './turns'
import type { TranscriptEvent } from '@/voice/types'

describe('formatDuration', () => {
  it('định dạng mm:ss', () => {
    expect(formatDuration(0)).toBe('00:00')
    expect(formatDuration(65)).toBe('01:05')
    expect(formatDuration(420)).toBe('07:00')
  })

  it('định dạng h:mm:ss khi quá 1 giờ', () => {
    expect(formatDuration(3661)).toBe('1:01:01')
  })
})

describe('isValidTurns', () => {
  it('chấp nhận turn hợp lệ', () => {
    expect(isValidTurns([{ speaker: 'USER', text: 'Hello there' }])).toBe(true)
  })

  it('từ chối mảng rỗng hoặc quá 100 turn', () => {
    expect(isValidTurns([])).toBe(false)
    expect(isValidTurns(Array.from({ length: 101 }, () => ({ speaker: 'USER' as const, text: 'hi' })))).toBe(false)
  })

  it('từ chối text rỗng hoặc quá 2000 ký tự', () => {
    expect(isValidTurns([{ speaker: 'USER', text: '' }])).toBe(false)
    expect(isValidTurns([{ speaker: 'USER', text: 'a'.repeat(2001) }])).toBe(false)
  })

  it('từ chối speaker lạ', () => {
    expect(isValidTurns([{ speaker: 'BOT' as unknown as 'USER', text: 'hi' }])).toBe(false)
  })
})

describe('normalizeTurns', () => {
  it('cắt khoảng trắng và bỏ turn rỗng', () => {
    expect(normalizeTurns([
      { speaker: 'USER', text: '  hi  ' },
      { speaker: 'AI', text: '   ' },
    ])).toEqual([{ speaker: 'USER', text: 'hi' }])
  })
})

function ev(speaker: 'USER' | 'AI', text: string): TranscriptEvent {
  return { speaker, text, final: true }
}

describe('buildTurns', () => {
  it('bỏ event final:false', () => {
    const events: TranscriptEvent[] = [
      { speaker: 'USER', text: 'draft', final: false },
      ev('USER', 'Hello'),
    ]
    const turns = buildTurns(events)
    expect(turns).toHaveLength(1)
    expect(turns[0]?.text).toBe('Hello')
  })

  it('gộp liên tiếp cùng speaker', () => {
    const events = [ev('USER', 'Hello'), ev('USER', 'world')]
    const turns = buildTurns(events)
    expect(turns).toHaveLength(1)
    expect(turns[0]?.text).toBe('Hello world')
  })

  it('không gộp khi đổi speaker', () => {
    const events = [ev('USER', 'Hello'), ev('AI', 'Hi there'), ev('USER', 'Bye')]
    const turns = buildTurns(events)
    expect(turns).toHaveLength(3)
  })

  it('cắt text quá 2000 ký tự', () => {
    const longText = 'a '.repeat(1200).trim() // 2399 ký tự
    const events = [ev('USER', longText)]
    const turns = buildTurns(events)
    for (const t of turns) expect(t.text.length).toBeLessThanOrEqual(2000)
  })

  it('trả rỗng khi không có event', () => {
    expect(buildTurns([])).toHaveLength(0)
  })

  it('tổng JSON ≤ 30 000 byte', () => {
    const events = Array.from({ length: 50 }, (_, i) =>
      ev(i % 2 === 0 ? 'USER' : 'AI', 'word '.repeat(80).trim()),
    )
    const turns = buildTurns(events)
    expect(new Blob([JSON.stringify({ turns })]).size).toBeLessThanOrEqual(30_000)
  })
})
