/**
 * AudioWorklet processor: Float32 (bất kỳ sample rate) → Int16 LE 16 kHz mono.
 * Chạy trong AudioWorkletGlobalScope — không import, không ES module.
 *
 * Hạ mẫu bằng nội suy tuyến tính đơn giản: đủ chính xác cho speech.
 */
class PcmCaptureProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super()
    this._targetRate = (options.processorOptions && options.processorOptions.targetRate) || 16000
    this._buffer = new Float32Array(0)
    this._sourceSampleRate = sampleRate  // AudioWorkletGlobalScope global
    this._ratio = this._sourceSampleRate / this._targetRate
    this._chunkSamples =
      Math.round((this._targetRate * ((options.processorOptions && options.processorOptions.chunkMs) || 64)) / 1000)
  }

  /**
   * Nội suy tuyến tính: downscale Float32[] từ sourceSampleRate → targetRate.
   */
  _downsample(input) {
    const outLen = Math.floor(input.length / this._ratio)
    const out = new Float32Array(outLen)
    for (let i = 0; i < outLen; i++) {
      const pos = i * this._ratio
      const lo = Math.floor(pos)
      const hi = Math.min(lo + 1, input.length - 1)
      const frac = pos - lo
      out[i] = input[lo] * (1 - frac) + input[hi] * frac
    }
    return out
  }

  process(inputs) {
    const ch = inputs[0] && inputs[0][0]
    if (!ch) return true

    // Hạ mẫu → nối vào buffer
    const down = this._downsample(ch)
    const merged = new Float32Array(this._buffer.length + down.length)
    merged.set(this._buffer)
    merged.set(down, this._buffer.length)
    this._buffer = merged

    // Gửi chunk khi đủ dài
    while (this._buffer.length >= this._chunkSamples) {
      const chunk = this._buffer.slice(0, this._chunkSamples)
      this._buffer = this._buffer.slice(this._chunkSamples)

      // Float32 → Int16 LE
      const int16 = new Int16Array(chunk.length)
      for (let i = 0; i < chunk.length; i++) {
        const clamped = Math.max(-1, Math.min(1, chunk[i]))
        int16[i] = clamped < 0 ? clamped * 32768 : clamped * 32767
      }

      // Level RMS
      let sum = 0
      for (let i = 0; i < chunk.length; i++) sum += chunk[i] * chunk[i]
      const level = Math.sqrt(sum / chunk.length)

      this.port.postMessage({ pcm: int16.buffer, level }, [int16.buffer])
    }

    return true
  }
}

registerProcessor('pcm-capture', PcmCaptureProcessor)
