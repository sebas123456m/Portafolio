// Música medieval para el recorrido automático.
// Por defecto se genera en el navegador con Web Audio (pieza original en re dórico: arpa, bordón y tambor de marco),
// así que no necesita archivos ni tiene derechos de autor.
// Para usar una pista propia, pasa su ruta en `file` (por ejemplo './assets/musica.mp3'); se reproduce en bucle.
export function createMusic({ volume = 0.16, file = null } = {}) {
  let ctx = null, master = null, bus = null, drone = null, timer = null, stopTimer = null;
  let playing = false, step = 0, nextTime = 0;
  let fileAudio = null;
  const useFile = Boolean(file);

  const BPM = 84, STEP = 60 / BPM / 2; // corcheas
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  // Re dórico: Dm – C – Dm – Am | Dm – F – C – Dm
  const chords = [[50, 53, 57], [48, 52, 55], [50, 53, 57], [45, 48, 52], [50, 53, 57], [53, 57, 60], [48, 52, 55], [50, 53, 57]];
  const melody = [
    74, null, 76, 77, 76, 74, 72, null,
    72, null, 74, 76, 74, 72, 69, null,
    74, 76, 77, 79, 81, null, 79, 77,
    76, null, 72, 74, 76, null, null, null,
    81, null, 79, 77, 76, 77, 79, null,
    77, null, 76, 74, 72, 74, 76, null,
    79, 77, 76, 74, 72, null, 71, 72,
    74, null, null, null, 69, null, null, null
  ];
  const arp = [0, 1, 2, 1, 0, 1, 2, 1];

  const init = () => {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.0001; master.connect(ctx.destination);
    // Reverberación de sala de piedra (respuesta al impulso generada).
    const len = ctx.sampleRate * 2.4, impulse = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = impulse.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    const reverb = ctx.createConvolver(); reverb.buffer = impulse;
    const wet = ctx.createGain(); wet.gain.value = 0.38; reverb.connect(wet); wet.connect(master);
    bus = ctx.createGain(); bus.gain.value = 0.85; bus.connect(master); bus.connect(reverb);
    // Bordón (re + la) con leve trémolo, al estilo de una zanfona.
    const droneGain = ctx.createGain(); droneGain.gain.value = 0.035;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520; lp.connect(droneGain); droneGain.connect(bus);
    const lfo = ctx.createOscillator(); lfo.frequency.value = 4.2; const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.008; lfo.connect(lfoGain); lfoGain.connect(droneGain.gain); lfo.start();
    drone = [hz(38), hz(45), hz(50)].map(f => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = (Math.random() - 0.5) * 8; o.connect(lp); o.start(); return o; });
  };

  const pluck = (time, freq, vol, dur, bright) => {
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.7;
    f.frequency.setValueAtTime(bright, time); f.frequency.exponentialRampToValueAtTime(350, time + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, time); g.gain.exponentialRampToValueAtTime(vol, time + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    f.connect(g); g.connect(bus);
    const o1 = ctx.createOscillator(); o1.type = 'triangle'; o1.frequency.value = freq; o1.connect(f);
    const o2 = ctx.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = freq * 1.002;
    const g2 = ctx.createGain(); g2.gain.value = 0.22; o2.connect(g2); g2.connect(f);
    for (const o of [o1, o2]) { o.start(time); o.stop(time + dur + 0.05); }
  };
  const drum = (time, accent) => {
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(accent ? 120 : 100, time); o.frequency.exponentialRampToValueAtTime(48, time + 0.18);
    const g = ctx.createGain(); g.gain.setValueAtTime(accent ? 0.3 : 0.16, time); g.gain.exponentialRampToValueAtTime(0.0001, time + 0.32);
    o.connect(g); g.connect(bus); o.start(time); o.stop(time + 0.35);
  };
  const jingle = time => { // pandereta muy suave
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.08, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 6500; bp.Q.value = 1.2;
    const g = ctx.createGain(); g.gain.value = 0.05; src.connect(bp); bp.connect(g); g.connect(bus); src.start(time);
  };
  const playStep = (s, time) => {
    const bar = Math.floor(s / 8), beat = s % 8, chord = chords[bar];
    pluck(time, hz(chord[arp[beat]] + 12), 0.07, 1.1, 1600);
    if (beat === 0) pluck(time, hz(chord[0]), 0.09, 2.2, 900);
    const m = melody[s]; if (m) pluck(time, hz(m), 0.13, 1.5, 3200);
    if (beat === 0 || beat === 4) drum(time, beat === 0);
    if (beat === 2 || beat === 6) jingle(time);
  };
  const schedule = () => {
    while (nextTime < ctx.currentTime + 0.3) {
      playStep(step, nextTime);
      nextTime += STEP * (step % 2 ? 0.94 : 1.06); // ligero swing
      step = (step + 1) % melody.length;
    }
  };
  const fadeTo = (target, seconds) => {
    const t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), t);
    master.gain.exponentialRampToValueAtTime(Math.max(target, 0.0001), t + seconds);
  };
  const fadeFile = (target, seconds, then) => {
    const start = fileAudio.volume, t0 = performance.now();
    const tick = () => { const k = Math.min(1, (performance.now() - t0) / (seconds * 1000)); fileAudio.volume = start + (target - start) * k; if (k < 1) requestAnimationFrame(tick); else then?.(); };
    tick();
  };

  return {
    play() {
      if (playing) return; playing = true; clearTimeout(stopTimer);
      if (useFile) {
        if (!fileAudio) { fileAudio = new Audio(file); fileAudio.loop = true; fileAudio.volume = 0; }
        fileAudio.play().then(() => fadeFile(volume * 2.2, 1.5)).catch(() => {});
        return;
      }
      if (!ctx) init();
      ctx.resume();
      if (!timer) { step = 0; nextTime = ctx.currentTime + 0.1; timer = setInterval(schedule, 90); }
      fadeTo(volume, 1.8);
    },
    pause() {
      if (!playing) return; playing = false;
      if (fileAudio && !fileAudio.paused) { fadeFile(0, 1.0, () => fileAudio.pause()); return; }
      if (!ctx) return;
      fadeTo(0.0001, 1.0);
      stopTimer = setTimeout(() => { clearInterval(timer); timer = null; ctx.suspend(); }, 1100);
    }
  };
}
