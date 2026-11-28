// UNDERTALE: PURPLE — Authentic Chiptune & Music-Box WebAudio OST + SFX
window.UTAudio = (() => {
  let ctx = null;
  let muted = false;
  let currentTrack = null;
  let timer = null;
  let step = 0;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function noteFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function tone(freq, dur, type = 'square', vol = 0.08, delay = 0, slideTo = null) {
    if (muted || !freq) return;
    const c = ensure();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noise(dur, vol = 0.08, delay = 0) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const now = c.currentTime + delay;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.5);
    const src = c.createBufferSource();
    src.buffer = buf;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(g);
    g.connect(c.destination);
    src.start(now);
  }

  // Authentic Undertale-inspired original motifs (MIDI notes, 0 = rest)
  const TRACKS = {
    intro: {
      bpm: 108,
      leadType: 'triangle', bassType: 'sine', leadVol: 0.11, bassVol: 0.07,
      lead: [64,0,76,0,71,0,69,0, 76,0,64,0,71,0,0,0, 67,0,74,0,71,0,69,0, 71,0,67,0,64,0,0,0],
      bass: [48,0,0,0,55,0,0,0, 45,0,0,0,52,0,0,0, 43,0,0,0,50,0,0,0, 48,0,55,0,48,0,0,0],
    },
    title: {
      bpm: 118,
      leadType: 'square', bassType: 'triangle', leadVol: 0.06, bassVol: 0.08,
      lead: [69,0,76,0,74,0,72,0, 71,0,72,0,76,0,0,0, 69,0,76,0,79,0,76,0, 74,0,72,0,71,0,0,0],
      bass: [45,0,52,0,45,0,52,0, 48,0,55,0,48,0,55,0, 41,0,48,0,41,0,48,0, 43,0,50,0,40,0,47,0],
    },
    ruins: {
      bpm: 136,
      leadType: 'triangle', bassType: 'square', leadVol: 0.10, bassVol: 0.04,
      lead: [64,69,72,71,69,76, 74,72,71,69,67,64, 65,69,72,74,72,69, 71,0,68,0,64,0],
      bass: [45,0,52,45,0,52, 48,0,55,48,0,55, 41,0,48,41,0,48, 40,0,47,40,0,47],
    },
    caverns: {
      bpm: 112,
      leadType: 'sine', bassType: 'triangle', leadVol: 0.10, bassVol: 0.07,
      lead: [62,0,69,74,77,0,76,74, 72,0,69,67,69,0,0,0, 65,0,72,77,81,0,79,77, 76,0,72,74,69,0,0,0],
      bass: [38,45,50,45,38,45,50,45, 41,48,53,48,41,48,53,48, 46,53,58,53,46,53,58,53, 45,52,57,52,45,0,0,0],
    },
    shop: {
      bpm: 126,
      leadType: 'square', bassType: 'triangle', leadVol: 0.055, bassVol: 0.08,
      lead: [72,0,76,79,76,0,74,72, 74,0,77,74,72,0,69,67, 72,0,76,79,81,0,79,76, 74,76,74,72,72,0,0,0],
      bass: [48,0,55,0,48,0,55,0, 50,0,57,0,43,0,50,0, 48,0,55,0,45,0,52,0, 50,0,43,0,48,0,0,0],
    },
    sanctum: {
      bpm: 84,
      leadType: 'triangle', bassType: 'sawtooth', leadVol: 0.09, bassVol: 0.035,
      lead: [69,0,0,72,71,0,69,0, 64,0,0,67,69,0,0,0, 74,0,0,76,74,0,72,71, 69,0,0,0,68,0,0,0],
      bass: [45,0,0,0,43,0,0,0, 41,0,0,0,40,0,0,0, 38,0,0,0,41,0,0,0, 40,0,0,0,40,0,0,0],
    },
    battle: {
      bpm: 172,
      leadType: 'square', bassType: 'triangle', leadVol: 0.065, bassVol: 0.085, perc: true,
      lead: [69,72,76,72,69,72,79,76, 74,71,67,71,74,76,74,71, 69,72,76,81,79,76,74,72, 71,74,76,79,76,0,71,0],
      bass: [45,45,52,45,45,45,52,45, 43,43,50,43,43,43,50,43, 41,41,48,41,41,41,48,41, 40,40,47,40,40,47,40,47],
    },
    boss: {
      bpm: 186,
      leadType: 'square', bassType: 'sawtooth', leadVol: 0.068, bassVol: 0.045, perc: true,
      lead: [74,74,86,0,81,0,80,79, 77,74,77,79,72,72,86,0, 74,77,81,84,86,84,81,79, 77,76,74,72,74,0,81,0],
      bass: [50,50,57,50,48,48,55,48, 46,46,53,46,45,45,52,45, 50,50,57,50,48,48,55,48, 46,46,53,46,45,52,57,52],
    },
    veyl1: {
      bpm: 178,
      leadType: 'sawtooth', bassType: 'triangle', leadVol: 0.055, bassVol: 0.09, perc: true,
      lead: [69,72,76,79,78,76,72,71, 69,76,81,79,76,74,72,71, 68,71,76,79,76,71,68,71, 74,72,71,69,68,71,76,0],
      bass: [45,57,45,57,43,55,43,55, 41,53,41,53,40,52,40,52, 40,52,40,52,43,55,43,55, 41,53,40,52,45,0,52,0],
    },
    veyl2: {
      bpm: 204,
      leadType: 'square', bassType: 'sawtooth', leadVol: 0.072, bassVol: 0.05, perc: true,
      lead: [76,76,88,83,82,81,79,76, 79,81,74,74,88,83,82,81, 72,72,88,83,82,81,79,76, 71,74,76,79,83,86,88,0],
      bass: [52,52,64,52,50,50,62,50, 48,48,60,48,47,47,59,47, 45,45,57,45,48,48,60,48, 47,47,59,47,52,55,59,64],
    },
    gameover: {
      bpm: 78,
      leadType: 'triangle', bassType: 'sine', leadVol: 0.09, bassVol: 0.06,
      lead: [64,0,69,0,67,0,64,0, 62,0,64,0,60,0,0,0],
      bass: [45,0,0,0,43,0,0,0, 41,0,0,0,40,0,0,0],
    },
    ending: {
      bpm: 112,
      leadType: 'triangle', bassType: 'sine', leadVol: 0.11, bassVol: 0.075,
      lead: [64,0,76,0,71,0,69,0, 76,0,79,0,76,0,74,0, 72,0,76,0,74,0,71,0, 69,0,71,0,72,0,0,0],
      bass: [48,0,55,0,48,0,55,0, 45,0,52,0,45,0,52,0, 41,0,48,0,43,0,50,0, 48,0,55,0,60,0,0,0],
    },
  };

  function playTrack(name) {
    if (currentTrack === name) return;
    stopMusic();
    currentTrack = name;
    const t = TRACKS[name];
    if (!t) return;
    step = 0;
    const intervalMs = (60 / t.bpm / 2) * 1000;
    timer = setInterval(() => {
      if (muted || !ctx || ctx.state !== 'running') return;
      const i = step % t.lead.length;
      const ln = t.lead[i];
      const bn = t.bass[i % t.bass.length];
      if (ln) tone(noteFreq(ln), intervalMs / 1000 * 0.88, t.leadType, t.leadVol);
      if (bn) tone(noteFreq(bn), intervalMs / 1000 * 0.92, t.bassType, t.bassVol);
      if (t.perc) {
        if (i % 4 === 0) tone(95, 0.07, 'triangle', 0.09, 0, 38);
        if (i % 4 === 2) noise(0.055, 0.055);
      }
      step++;
    }, intervalMs);
  }

  function stopMusic() {
    if (timer) clearInterval(timer);
    timer = null;
    currentTrack = null;
  }

  const VOICES = {
    narrator: [320, 'square', 0.045],
    vesper: [215, 'triangle', 0.075],
    patch: [540, 'square', 0.05],
    bramble: [185, 'square', 0.05],
    cinderbell: [380, 'triangle', 0.07],
    veyl: [145, 'sawtooth', 0.055],
    percy: [340, 'triangle', 0.06],
    monster: [290, 'square', 0.05],
  };

  const sfx = {
    voice(who = 'narrator') {
      const v = VOICES[who] || VOICES.narrator;
      const jitter = (Math.random() - 0.5) * 26;
      tone(v[0] + jitter, 0.042, v[1], v[2]);
    },
    move() { tone(520, 0.045, 'square', 0.055); },
    select() { tone(680, 0.05, 'square', 0.065); tone(920, 0.07, 'square', 0.065, 0.045); },
    cancel() { tone(360, 0.06, 'square', 0.055, 0, 240); },
    rail() { tone(640, 0.045, 'triangle', 0.075, 0, 880); },
    encounter() {
      tone(580, 0.06, 'square', 0.09);
      tone(880, 0.07, 'square', 0.09, 0.07);
      tone(580, 0.06, 'square', 0.09, 0.16);
      tone(880, 0.09, 'square', 0.09, 0.23);
    },
    slash() { noise(0.11, 0.12); tone(900, 0.12, 'sawtooth', 0.07, 0, 210); },
    hit() { noise(0.18, 0.16); tone(160, 0.22, 'sawtooth', 0.11, 0, 55); },
    hurt() { noise(0.14, 0.15); tone(220, 0.16, 'square', 0.10, 0, 90); },
    heal() {
      [523, 659, 784, 1046].forEach((f, idx) => tone(f, 0.10, 'triangle', 0.08, idx * 0.055));
    },
    save() {
      [587, 740, 880, 1175].forEach((f, idx) => tone(f, 0.14, 'triangle', 0.09, idx * 0.07));
    },
    spare() {
      [440, 554, 659, 880].forEach((f, idx) => tone(f, 0.13, 'sine', 0.08, idx * 0.06));
    },
    puzzle() {
      [440, 587, 740, 880].forEach((f, idx) => tone(f, 0.12, 'square', 0.06, idx * 0.07));
    },
    crack() { noise(0.12, 0.14); tone(260, 0.14, 'square', 0.09, 0, 120); },
    shatter() {
      noise(0.32, 0.18);
      [480, 360, 240, 140].forEach((f, idx) => tone(f, 0.15, 'sawtooth', 0.08, idx * 0.04, 70));
    },
    slam() { noise(0.18, 0.16); tone(120, 0.35, 'sawtooth', 0.12, 0, 42); },
  };

  return {
    unlock: ensure,
    playTrack,
    stopMusic,
    sfx,
    setMuted(m) { muted = !!m; },
    isMuted() { return muted; },
    toggleMute() { muted = !muted; return muted; },
  };
})();
