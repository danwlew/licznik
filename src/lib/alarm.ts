/**
 * Alarm generowany przez Web Audio API – bez pobierania plików z zewnętrznych serwerów.
 *
 * `unlock()` trzeba wywołać w obsłudze kliknięcia (np. „Start”), bo przeglądarki
 * pozwalają odtwarzać dźwięk dopiero po geście użytkownika. Później alarm zagra
 * nawet wtedy, gdy karta jest w tle.
 */
export class BeepAlarm {
  #ctx: AudioContext | null = null;
  #source: AudioBufferSourceNode | null = null;

  unlock() {
    this.#ctx ??= new AudioContext();
    if (this.#ctx.state === 'suspended') void this.#ctx.resume();
  }

  start() {
    this.unlock();
    this.stop();
    const ctx = this.#ctx;
    if (!ctx) return;

    const source = ctx.createBufferSource();
    source.buffer = createPattern(ctx);
    source.loop = true;
    source.connect(ctx.destination);
    source.start();
    this.#source = source;
  }

  stop() {
    this.#source?.stop();
    this.#source?.disconnect();
    this.#source = null;
  }
}

/** Trzy krótkie piknięcia i pauza – 1,4 s, odtwarzane w pętli. */
function createPattern(ctx: AudioContext): AudioBuffer {
  const rate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, Math.round(rate * 1.4), rate);
  const data = buffer.getChannelData(0);
  const beepLength = 0.12;
  const fade = 0.01;

  for (const start of [0, 0.2, 0.4]) {
    const from = Math.round(start * rate);
    const length = Math.round(beepLength * rate);
    for (let i = 0; i < length; i++) {
      const t = i / rate;
      const envelope = Math.min(1, t / fade, (beepLength - t) / fade);
      data[from + i] = 0.25 * envelope * Math.sin(2 * Math.PI * 880 * t);
    }
  }
  return buffer;
}
