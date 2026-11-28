// Pure WebAudio 8-bit Chiptune Soundtrack & SFX Engine for UNDERTALE: PURPLE
// Zero external audio dependencies — works offline on Web, Android APK, Windows & Mac!

const NOTE_FREQ = {};
const NAMES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
for (let oct = 1; oct <= 7; oct++) {
  for (let i = 0; i < 12; i++) {
    const midi = (oct + 1) * 12 + i;
    NOTE_FREQ[NAMES[i] + oct] = 440 * Math.pow(2, (midi - 69) / 12);
  }
}

const TRACKS = {
  title: {
    bpm: 112,
    leadWave: 'triangle',
    bassWave: 'sine',
    vol: 0.14,
    lead: [
      'D5',null,'A4',null,'F5',null,'E5',null, 'D5',null,'C5',null,'A4',null,null,null,
      'A#4',null,'D5',null,'F5',null,'G5',null, 'A5',null,'G5',null,'F5',null,'E5',null,
      'D5',null,'F5',null,'A5',null,'G5',null, 'F5',null,'E5',null,'D5',null,'C5',null,
      'A#4',null,'C5',null,'D5',null,'E5',null, 'D5',null,null,null,null,null,null,null,
    ],
    bass: [
      'D3',null,'A3',null,'D3',null,'A3',null, 'C3',null,'G3',null,'C3',null,'G3',null,
      'A#2',null,'F3',null,'A#2',null,'F3',null, 'A2',null,'E3',null,'A2',null,'E3',null,
      'D3',null,'A3',null,'D3',null,'A3',null, 'F3',null,'C4',null,'F3',null,'C4',null,
      'G2',null,'D3',null,'A2',null,'E3',null, 'D3',null,'A3',null,'D3',null,null,null,
    ],
  },
  archive: {
    bpm: 102,
    leadWave: 'square',
    bassWave: 'triangle',
    vol: 0.10,
    lead: [
      'D4','F4','A4',null,'G4','F4','E4',null, 'D4','A4','G4','F4','E4',null,null,null,
      'C4','E4','G4',null,'F4','E4','D4',null, 'A#3','D4','F4','A4','G4',null,null,null,
      'D5',null,'C5','A#4','A4',null,'G4','F4', 'E4','F4','G4','A4','F4',null,null,null,
      'A#4','A4','G4','F4','E4',null,'C#4',null, 'D4',null,null,null,null,null,null,null,
    ],
    bass: [
      'D2',null,null,'A2','D2',null,'A2',null, 'D2',null,null,'A2','C#2',null,'A2',null,
      'C2',null,null,'G2','C2',null,'G2',null, 'A#1',null,null,'F2','A#1',null,'F2',null,
      'G2',null,'D3',null,'A#2',null,'F3',null, 'A2',null,'E3',null,'D2',null,'A2',null,
      'G2',null,'A#2',null,'A2',null,'E2',null, 'D2',null,'A2',null,'D2',null,null,null,
    ],
  },
  grotto: {
    bpm: 118,
    leadWave: 'triangle',
    bassWave: 'sine',
    vol: 0.13,
    lead: [
      'E5',null,'B4','G5','F#5',null,'E5',null, 'D5',null,'A4','F#5','E5',null,'D5',null,
      'C5',null,'G4','E5','D5',null,'C5',null, 'B4',null,'F#4','D5','B4',null,null,null,
      'E5','F#5','G5',null,'B5',null,'A5','G5', 'F#5',null,'E5','D5','E5',null,null,null,
      'C5','D5','E5',null,'G5','F#5','E5','D5', 'B4',null,null,null,null,null,null,null,
    ],
    bass: [
      'E3',null,'B3',null,'E3',null,'B3',null, 'D3',null,'A3',null,'D3',null,'A3',null,
      'C3',null,'G3',null,'C3',null,'G3',null, 'B2',null,'F#3',null,'B2',null,'F#3',null,
      'E3',null,'B3',null,'G3',null,'D4',null, 'D3',null,'A3',null,'E3',null,'B3',null,
      'C3',null,'G3',null,'D3',null,'A3',null, 'E3',null,'B3',null,'E3',null,null,null,
    ],
  },
  sanctum: {
    bpm: 92,
    leadWave: 'sawtooth',
    bassWave: 'triangle',
    vol: 0.09,
    lead: [
      'C4',null,null,'D#4','G4',null,'F#4',null, 'G4',null,'A#4',null,'G4',null,null,null,
      'G#4',null,'G4',null,'F4',null,'D#4',null, 'D4',null,null,'F4','G4',null,null,null,
      'C5',null,'A#4',null,'G#4',null,'G4',null, 'F4',null,'D#4',null,'D4',null,'B3',null,
      'C4',null,null,null,'G3',null,null,null, 'C4',null,null,null,null,null,null,null,
    ],
    bass: [
      'C2',null,'G2',null,'C2',null,'G2',null, 'D#2',null,'A#2',null,'D#2',null,'A#2',null,
      'G#1',null,'D#2',null,'F2',null,'C3',null, 'G1',null,'D2',null,'G1',null,'D2',null,
      'C2',null,'G2',null,'G#1',null,'D#2',null, 'F1',null,'C2',null,'G1',null,'D2',null,
      'C2',null,'G2',null,'C2',null,'G2',null, 'C2',null,null,null,null,null,null,null,
    ],
  },
  battle: {
    bpm: 158,
    leadWave: 'square',
    bassWave: 'triangle',
    vol: 0.10,
    perc: true,
    lead: [
      'E5','E5',null,'G5','A5',null,'G5','E5', 'D5','E5','G5',null,'B4',null,null,null,
      'C5','C5',null,'E5','G5',null,'F#5','E5', 'D5',null,'B4','D5','E5',null,null,null,
      'B5','A5','G5','F#5','E5',null,'G5','A5', 'B5',null,'A5','G5','F#5',null,'D5',null,
      'E5','G5','B5','A5','G5','F#5','E5','D5', 'E5',null,null,null,null,null,null,null,
    ],
    bass: [
      'E2','E3','E2','E3','E2','E3','G2','B2', 'D2','D3','D2','D3','B1','B2','D2','F#2',
      'C2','C3','C2','C3','C2','C3','E2','G2', 'B1','B2','B1','B2','E2','B2','E2','B2',
      'G2','G3','G2','G3','E2','E3','E2','E3', 'D2','D3','D2','D3','B1','B2','D2','F#2',
      'C2','C3','D2','D3','E2','E3','B2','D3', 'E2','E3','E2',null,'E2',null,null,null,
    ],
  },
  boss: {
    bpm: 172,
    leadWave: 'square',
    bassWave: 'sawtooth',
    vol: 0.10,
    perc: true,
    lead: [
      'D5','F5','A5',null,'G5','F5','E5','D5', 'C#5','E5','A5',null,'G5',null,'E5',null,
      'D5','F5','A5','A#5','A5','G5','F5','E5', 'D5','C5','A#4','A4','G4',null,'A4',null,
      'A#4','D5','F5','A#5','A5','G5','F5','D5', 'C5','E5','G5','C6','A#5','A5','G5','E5',
      'D5','E5','F5','G5','A5','A#5','A5','G5', 'A5',null,'E5',null,'D5',null,null,null,
    ],
    bass: [
      'D2','D3','D2','D3','D2','D3','F2','A2', 'A1','A2','A1','A2','C#2','E2','A2','G2',
      'D2','D3','F2','A2','G2','F2','E2','C#2', 'D2','C2','A#1','A1','G1','A1','A#1','C2',
      'A#1','A#2','A#1','A#2','F2','D2','A#1','F2', 'C2','C3','C2','C3','G2','E2','C2','G2',
      'D2','D3','F2','A2','G2','G3','A2','A3', 'D2','A2','C#3','A2','D2',null,null,null,
    ],
  },
  final: {
    bpm: 184,
    leadWave: 'square',
    bassWave: 'sawtooth',
    vol: 0.11,
    perc: true,
    lead: [
      'C5','D#5','G5','C6','A#5','G5','F#5','G5', 'G#5','G5','F5','D#5','D5','F5','G5','B5',
      'C6',null,'A#5','G#5','G5','F5','D#5','C5', 'D5','D#5','F5','G5','G#5','G5','F5','D5',
      'D#5','G5','A#5','D#6','D6','A#5','G5','D#5', 'F5','G#5','C6','D#6','D6','C6','B5','G5',
      'C6','B5','C6','D6','D#6','D6','C6','A#5', 'G#5','G5','F5','D#5','D5','G5','C6',null,
    ],
    bass: [
      'C2','C3','G2','C3','C2','C3','A#2','G2', 'G#1','G#2','D#2','G#2','G1','G2','D2','G2',
      'C2','C3','G2','C3','F2','F3','C3','F2', 'G1','G2','D2','G2','G1','B1','D2','F2',
      'D#2','D#3','A#2','D#3','D#2','D#3','G2','A#2', 'F2','F3','C3','F3','G2','G3','D3','G2',
      'C2','C3','G2','C3','G#1','G#2','A#1','A#2', 'F1','F2','G1','G2','C2','G2','C2',null,
    ],
  },
  final2: {
    bpm: 204,
    leadWave: 'square',
    bassWave: 'sawtooth',
    vol: 0.11,
    perc: true,
    lead: [
      'C6','G5','D#5','C5','D#5','G5','C6','D6', 'D#6','D6','C6','A#5','G#5','G5','F5','G5',
      'G#5','C6','D#6','C6','G5','B5','D6','B5', 'C6','G5','D#5','G5','C6',null,'B5','G5',
      'F5','G#5','C6','F6','D#6','C6','G#5','F5', 'D#5','G5','A#5','D#6','D6','A#5','G5','D#5',
      'D5','F5','G5','B5','D6','F6','D6','B5', 'C6','D6','D#6','F6','G6',null,'C6',null,
    ],
    bass: [
      'C2','C3','C2','C3','D#2','D#3','G2','G3', 'G#1','G#2','A#1','A#2','G1','G2','D2','G2',
      'G#1','G#2','D#2','G#2','G1','G2','B1','D2', 'C2','C3','G2','C3','C2','D#2','G2','B2',
      'F1','F2','C2','F2','F1','F2','G#1','C2', 'D#1','D#2','A#1','D#2','D#1','D#2','G1','A#1',
      'G1','G2','D2','G2','G1','B1','D2','F2', 'C2','C3','G2','C3','C2','G2','C2',null,
    ],
  },
  ending: {
    bpm: 88,
    leadWave: 'triangle',
    bassWave: 'sine',
    vol: 0.13,
    lead: [
      'F5',null,'C5',null,'A5',null,'G5',null, 'F5',null,'E5',null,'D5',null,null,null,
      'A#4',null,'D5',null,'F5',null,'A5',null, 'G5',null,'F5',null,'E5',null,null,null,
      'D5',null,'F5',null,'A5',null,'C6',null, 'A#5',null,'A5',null,'G5',null,'F5',null,
      'E5',null,'G5',null,'C5',null,'E5',null, 'F5',null,null,null,null,null,null,null,
    ],
    bass: [
      'F3',null,'C4',null,'F3',null,'C4',null, 'D3',null,'A3',null,'D3',null,'A3',null,
      'A#2',null,'F3',null,'A#2',null,'F3',null, 'C3',null,'G3',null,'C3',null,'G3',null,
      'D3',null,'A3',null,'F3',null,'C4',null, 'A#2',null,'F3',null,'A#2',null,'F3',null,
      'C3',null,'G3',null,'C3',null,'G3',null, 'F3',null,'C4',null,'F3',null,null,null,
    ],
  },
};

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.currentTrack = null;
    this.step = 0;
    this.timer = null;
    this.unlocked = false;
    try {
      this.muted = localStorage.getItem('utp_muted') === '1';
    } catch {}
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
      } catch { return; }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    if (this.currentTrack && !this.timer && !this.muted) {
      this._startLoop();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    try { localStorage.setItem('utp_muted', this.muted ? '1' : '0'); } catch {}
    if (this.muted) {
      this._stopLoop();
    } else if (this.currentTrack) {
      this.unlock();
      this._startLoop();
    }
    return this.muted;
  }

  playTrack(name) {
    if (this.currentTrack === name && this.timer) return;
    this.currentTrack = name;
    this.step = 0;
    this._stopLoop();
    if (!name || !TRACKS[name] || this.muted) return;
    if (this.unlocked) this._startLoop();
  }

  stopMusic() {
    this.currentTrack = null;
    this._stopLoop();
  }

  _stopLoop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  _startLoop() {
    this._stopLoop();
    const tr = TRACKS[this.currentTrack];
    if (!tr) return;
    const stepMs = (60000 / tr.bpm) / 2; // 8th notes
    this.timer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const idx = this.step % tr.lead.length;
      const n1 = tr.lead[idx];
      const n2 = tr.bass[idx];
      const dur = (stepMs / 1000) * 0.88;
      if (n1 && NOTE_FREQ[n1]) this._tone(NOTE_FREQ[n1], tr.leadWave, dur, tr.vol);
      if (n2 && NOTE_FREQ[n2]) this._tone(NOTE_FREQ[n2], tr.bassWave, dur * 1.1, tr.vol * 0.72);
      if (tr.perc && (idx % 4 === 0)) this._noise(0.03, 0.035, 900);
      if (tr.perc && (idx % 4 === 2)) this._noise(0.04, 0.04, 2400);
      this.step++;
    }, stepMs);
  }

  _tone(freq, type, dur, vol, slideTo = null) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.02, dur));
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch {}
  }

  _noise(dur, vol, cutoff = 1800) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    try {
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.value = cutoff;
      const g = this.ctx.createGain();
      g.gain.value = vol;
      src.connect(filt);
      filt.connect(g);
      g.connect(this.ctx.destination);
      src.start();
    } catch {}
  }

  sfx(name, voice = 'narrator') {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    switch (name) {
      case 'select':
        this._tone(620, 'square', 0.045, 0.08);
        break;
      case 'confirm':
        this._tone(740, 'square', 0.055, 0.09, 980);
        break;
      case 'cancel':
        this._tone(420, 'square', 0.06, 0.08, 280);
        break;
      case 'threadSnap':
        this._tone(520, 'triangle', 0.055, 0.11, 860);
        break;
      case 'slash':
        this._noise(0.14, 0.14, 2800);
        this._tone(880, 'sawtooth', 0.12, 0.09, 220);
        break;
      case 'enemyHit':
        this._noise(0.16, 0.15, 650);
        this._tone(190, 'square', 0.14, 0.12, 85);
        break;
      case 'hit':
        this._noise(0.14, 0.16, 480);
        this._tone(160, 'sawtooth', 0.16, 0.15, 65);
        break;
      case 'heal':
        this._tone(523, 'triangle', 0.09, 0.12);
        setTimeout(() => this._tone(659, 'triangle', 0.09, 0.12), 75);
        setTimeout(() => this._tone(784, 'triangle', 0.16, 0.13), 150);
        break;
      case 'spare':
        this._tone(587, 'triangle', 0.12, 0.12, 880);
        setTimeout(() => this._tone(880, 'triangle', 0.24, 0.11, 1175), 90);
        break;
      case 'save':
        [523, 659, 784, 1046].forEach((f, i) =>
          setTimeout(() => this._tone(f, 'triangle', 0.18, 0.12), i * 85)
        );
        break;
      case 'puzzle':
        [440, 554, 659, 880].forEach((f, i) =>
          setTimeout(() => this._tone(f, 'square', 0.11, 0.09), i * 70)
        );
        break;
      case 'encounter':
        this._tone(920, 'square', 0.07, 0.12);
        setTimeout(() => this._tone(680, 'square', 0.07, 0.12), 75);
        setTimeout(() => this._tone(1040, 'square', 0.12, 0.12), 150);
        break;
      case 'shatter':
        this._tone(320, 'sawtooth', 0.25, 0.14, 110);
        setTimeout(() => this._noise(0.32, 0.16, 1200), 220);
        break;
      case 'blip': {
        const voices = {
          narrator: [440, 'square', 0.032, 0.055],
          percy: [560, 'triangle', 0.036, 0.07],
          vesper: [290, 'triangle', 0.042, 0.08],
          bramble: [230, 'square', 0.038, 0.055],
          veyl: [185, 'sawtooth', 0.048, 0.06],
          quillshade: [640, 'square', 0.03, 0.05],
          cinderbell: [760, 'triangle', 0.036, 0.065],
        };
        const [f, w, d, v] = voices[voice] || voices.narrator;
        this._tone(f + (Math.random() * 24 - 12), w, d, v);
        break;
      }
    }
  }
}

export const audio = new SoundEngine();
