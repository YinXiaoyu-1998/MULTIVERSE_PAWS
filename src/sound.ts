type AudioContextCtor = new () => AudioContext

const MASTER_GAIN = 0.6
const NOISE_SECONDS = 0.4

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null
  const legacy = window as typeof window & { webkitAudioContext?: AudioContextCtor }
  return legacy.AudioContext ?? legacy.webkitAudioContext ?? null
}

/** 无素材、无依赖的 Web Audio 合成音效；默认开启。 */
export class PackSound {
  private ctx: AudioContext | null = null
  private out: GainNode | null = null
  private noise: AudioBuffer | null = null
  private enabled = true
  private disposed = false

  /** 仅在用户手势中调用：创建或恢复 AudioContext，浏览器不支持或受限时静默。 */
  unlock(): void {
    if (this.disposed) return
    try {
      let ctx = this.ctx
      if (!ctx) {
        const Ctor = getAudioContextCtor()
        if (!Ctor) return
        ctx = new Ctor()
        const out = ctx.createGain()
        out.gain.value = this.enabled ? MASTER_GAIN : 0
        out.connect(ctx.destination)
        this.ctx = ctx
        this.out = out
      }
      if (ctx.state !== 'running' && ctx.state !== 'closed') {
        void ctx.resume().catch(() => {})
      }
    } catch {
      // 无 Web Audio 或被策略阻止时保持静默。
    }
  }

  setEnabled(enabled: boolean): void {
    if (this.disposed) return
    this.enabled = enabled
    const ctx = this.ctx
    const out = this.out
    if (!ctx || !out || ctx.state === 'closed') return
    try {
      out.gain.cancelScheduledValues(ctx.currentTime)
      out.gain.setValueAtTime(enabled ? MASTER_GAIN : 0, ctx.currentTime)
    } catch {
      // 上下文不可用时只保留开关状态。
    }
  }

  play(cue: 'switch' | 'rip' | 'burst' | 'swipe' | 'flip' | 'rare' | 'like'): void {
    if (!this.enabled || this.disposed) return
    const ctx = this.ctx
    const out = this.out
    if (!ctx || !out || ctx.state === 'closed') return
    try {
      // unlock() 负责恢复；恢复尚未完成时排程的事件会在上下文 running 后开始。
      const t = ctx.currentTime + 0.006
      switch (cue) {
        case 'switch':
          this.cueSwitch(ctx, out, t)
          break
        case 'rip':
          this.cueRip(ctx, out, t)
          break
        case 'burst':
          this.cueBurst(ctx, out, t)
          break
        case 'swipe':
          this.cueSwipe(ctx, out, t)
          break
        case 'flip':
          this.cueFlip(ctx, out, t)
          break
        case 'rare':
          this.cueRare(ctx, out, t)
          break
        case 'like':
          this.cueLike(ctx, out, t)
          break
      }
    } catch {
      // 音效仅作点缀，任何音频错误都不应打断游戏。
    }
  }

  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    this.enabled = false
    const ctx = this.ctx
    this.ctx = null
    this.out = null
    this.noise = null
    if (!ctx) return
    try {
      if (ctx.state !== 'closed') {
        void ctx.close().catch(() => {})
      }
    } catch {
      // 上下文已不可用。
    }
  }

  private filter(
    ctx: AudioContext,
    type: BiquadFilterType,
    frequency: number,
    q: number,
  ): BiquadFilterNode {
    const filter = ctx.createBiquadFilter()
    filter.type = type
    filter.frequency.value = frequency
    filter.Q.value = q
    return filter
  }

  private noiseSource(ctx: AudioContext): AudioBufferSourceNode {
    if (!this.noise || this.noise.sampleRate !== ctx.sampleRate) {
      const length = Math.floor(ctx.sampleRate * NOISE_SECONDS)
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1
      this.noise = buffer
    }
    const source = ctx.createBufferSource()
    source.buffer = this.noise
    return source
  }

  private note(
    ctx: AudioContext,
    out: AudioNode,
    type: OscillatorType,
    t: number,
    freq: number,
    dur: number,
    peak: number,
    attack: number,
    endFreq: number = freq,
    lowpass?: number,
  ): void {
    const osc = ctx.createOscillator()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t)
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + dur)

    const amp = ctx.createGain()
    const attackEnd = t + Math.min(attack, dur * 0.4)
    amp.gain.setValueAtTime(0.0001, t)
    amp.gain.exponentialRampToValueAtTime(peak, attackEnd)
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur)

    if (lowpass === undefined) {
      osc.connect(amp)
    } else {
      const toneFilter = this.filter(ctx, 'lowpass', lowpass, 0.7)
      osc.connect(toneFilter)
      toneFilter.connect(amp)
    }
    amp.connect(out)
    osc.start(t)
    osc.stop(t + dur + 0.02)
  }

  private chime(
    ctx: AudioContext,
    out: AudioNode,
    freq: number,
    t: number,
    dur: number,
    peak: number,
  ): void {
    this.note(ctx, out, 'sine', t, freq, dur, peak, 0.006)
    this.note(ctx, out, 'sine', t, freq * 2, dur * 0.65, peak * 0.2, 0.004)
  }

  // 轻点：短促下滑的软正弦“嗒”。
  private cueSwitch(ctx: AudioContext, out: AudioNode, t: number): void {
    this.note(ctx, out, 'sine', t, 520, 0.07, 0.14, 0.004, 280)
  }

  // 160ms 纸箔撕裂：上升带通噪声 + 抖动衰减模拟断裂颗粒。
  private cueRip(ctx: AudioContext, out: AudioNode, t: number): void {
    const dur = 0.16
    const peak = 0.3
    const source = this.noiseSource(ctx)
    const highpass = this.filter(ctx, 'highpass', 900, 0.7)
    const band = this.filter(ctx, 'bandpass', 1400, 0.9)
    const amp = ctx.createGain()

    band.frequency.setValueAtTime(1400, t)
    band.frequency.exponentialRampToValueAtTime(3400, t + dur)
    const attackEnd = t + 0.006
    const fallStart = t + dur - 0.014
    amp.gain.setValueAtTime(0.0001, t)
    amp.gain.linearRampToValueAtTime(peak, attackEnd)
    for (let i = 1; i <= 12; i += 1) {
      const progress = i / 12
      const crackle = 0.35 + Math.random() * 0.65
      const level = peak * (1 - 0.3 * progress) * crackle
      amp.gain.linearRampToValueAtTime(level, attackEnd + (fallStart - attackEnd) * progress)
    }
    amp.gain.linearRampToValueAtTime(0.0001, t + dur)

    source.connect(highpass).connect(band).connect(amp).connect(out)
    source.start(t)
    source.stop(t + dur + 0.012)
  }

  // 短暂升调闪耀：上扬的细碎泛音 + 三连音琶音。
  private cueBurst(ctx: AudioContext, out: AudioNode, t: number): void {
    const dur = 0.24
    const source = this.noiseSource(ctx)
    const highpass = this.filter(ctx, 'highpass', 1200, 0.7)
    const band = this.filter(ctx, 'bandpass', 1600, 1.2)
    const amp = ctx.createGain()

    band.frequency.setValueAtTime(1600, t)
    band.frequency.exponentialRampToValueAtTime(5200, t + dur)
    amp.gain.setValueAtTime(0.0001, t)
    amp.gain.exponentialRampToValueAtTime(0.085, t + 0.04)
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur)

    source.connect(highpass).connect(band).connect(amp).connect(out)
    source.start(t)
    source.stop(t + dur + 0.02)

    ;[880, 1108.73, 1318.51].forEach((freq, index) => {
      this.note(ctx, out, 'triangle', t + 0.005 + index * 0.045, freq, 0.11, 0.055, 0.006, freq, 3200)
    })
  }

  // 卡纸滑走：单次摩擦噪声扫频，声像从左滑到右。
  private cueSwipe(ctx: AudioContext, out: AudioNode, t: number): void {
    const dur = 0.22
    const source = this.noiseSource(ctx)
    const highpass = this.filter(ctx, 'highpass', 320, 0.7)
    const band = this.filter(ctx, 'bandpass', 650, 1.1)
    const amp = ctx.createGain()

    band.frequency.setValueAtTime(650, t)
    band.frequency.exponentialRampToValueAtTime(2400, t + dur)
    amp.gain.setValueAtTime(0.0001, t)
    amp.gain.exponentialRampToValueAtTime(0.2, t + 0.03)
    amp.gain.exponentialRampToValueAtTime(0.045, t + 0.15)
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur)

    source.connect(highpass).connect(band).connect(amp)
    if (typeof ctx.createStereoPanner === 'function') {
      const pan = ctx.createStereoPanner()
      pan.pan.setValueAtTime(-0.45, t)
      pan.pan.linearRampToValueAtTime(0.45, t + dur)
      amp.connect(pan).connect(out)
    } else {
      amp.connect(out)
    }
    source.start(t)
    source.stop(t + dur + 0.02)
  }

  // 翻页：两次起伏的纸噪声 + 末尾轻落纸面的小闷响。
  private cueFlip(ctx: AudioContext, out: AudioNode, t: number): void {
    const dur = 0.24
    const source = this.noiseSource(ctx)
    const highpass = this.filter(ctx, 'highpass', 450, 0.7)
    const band = this.filter(ctx, 'bandpass', 900, 0.9)
    const amp = ctx.createGain()

    band.frequency.setValueAtTime(900, t)
    band.frequency.exponentialRampToValueAtTime(2600, t + 0.085)
    band.frequency.exponentialRampToValueAtTime(1100, t + dur)
    amp.gain.setValueAtTime(0.0001, t)
    amp.gain.exponentialRampToValueAtTime(0.18, t + 0.025)
    amp.gain.exponentialRampToValueAtTime(0.055, t + 0.085)
    amp.gain.exponentialRampToValueAtTime(0.15, t + 0.125)
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur)

    source.connect(highpass).connect(band).connect(amp).connect(out)
    source.start(t)
    source.stop(t + dur + 0.02)
    this.note(ctx, out, 'sine', t + 0.19, 200, 0.055, 0.045, 0.004, 140)
  }

  // 稀有：A5 → E6 的短钟铃，八度泛音增加晶莹感。
  private cueRare(ctx: AudioContext, out: AudioNode, t: number): void {
    this.chime(ctx, out, 880, t, 0.18, 0.095)
    this.chime(ctx, out, 1318.51, t + 0.065, 0.22, 0.09)
  }

  // 点赞：E5 → A5 的极短三角波上行四度。
  private cueLike(ctx: AudioContext, out: AudioNode, t: number): void {
    this.note(ctx, out, 'triangle', t, 659.25, 0.12, 0.07, 0.005, 659.25, 2600)
    this.note(ctx, out, 'triangle', t + 0.055, 880, 0.14, 0.065, 0.005, 880, 2600)
  }
}
