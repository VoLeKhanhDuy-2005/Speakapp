/**
 * Hằng số âm thanh — PHẢI khớp VOICE-PROTOCOL.md và PoC T13.
 * Nếu code Python T13 dùng số khác → sửa ở đây.
 */
export const INPUT_SAMPLE_RATE = 16_000   // Hz, mic → gateway
export const OUTPUT_SAMPLE_RATE = 24_000  // Hz, gateway → loa
export const CHUNK_MS = 64               // ms mỗi chunk mic gửi đi (~2 kB)
