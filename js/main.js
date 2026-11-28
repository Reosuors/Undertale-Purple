// Main entry point: Input Manager (Keyboard + Multi-Touch Mobile Arcade Pad) & 60FPS Loop
import { audio } from './audio.js';
import { getLang, setLang, t } from './i18n.js';
import { GameEngine } from './engine.js';

// Load saved language (default Arabic for Ahmad, switchable anytime!)
try {
  const saved = localStorage.getItem('utp_lang');
  setLang(saved === 'en' ? 'en' : 'ar');
} catch {
  setLang('ar');
}

class InputManager {
  constructor() {
    this.down = new Set();
    this.prev = new Set();
    this.queued = new Set();

    const KEY_MAP = {
      ArrowUp: 'up', KeyW: 'up',
      ArrowDown: 'down', KeyS: 'down',
      ArrowLeft: 'left', KeyA: 'left',
      ArrowRight: 'right', KeyD: 'right',
      KeyZ: 'confirm', Enter: 'confirm', Space: 'confirm',
      KeyX: 'cancel', ShiftLeft: 'cancel', ShiftRight: 'cancel', Backspace: 'cancel',
      KeyC: 'menu', Escape: 'menu',
    };

    window.addEventListener('keydown', (e) => {
      const act = KEY_MAP[e.code];
      if (!act) return;
      e.preventDefault();
      audio.unlock();
      if (!this.down.has(act)) this.queued.add(act);
      this.down.add(act);
    }, { passive: false });

    window.addEventListener('keyup', (e) => {
      const act = KEY_MAP[e.code];
      if (!act) return;
      this.down.delete(act);
    });

    window.addEventListener('blur', () => {
      this.down.clear();
    });
  }

  pressVirtual(act) {
    audio.unlock();
    if (!this.down.has(act)) this.queued.add(act);
    this.down.add(act);
  }

  releaseVirtual(act) {
    this.down.delete(act);
  }

  tapVirtual(act) {
    audio.unlock();
    this.queued.add(act);
  }

  isDown(act) {
    return this.down.has(act);
  }

  justPressed(act) {
    return this.queued.has(act) || (this.down.has(act) && !this.prev.has(act));
  }

  endFrame() {
    this.prev = new Set(this.down);
    this.queued.clear();
  }
}

const canvas = document.getElementById('game-canvas');
const input = new InputManager();

const btnLang = document.getElementById('btn-lang');
const btnMute = document.getElementById('btn-mute');
const btnPad = document.getElementById('btn-pad');
const hintBar = document.getElementById('controls-hint');
const shell = document.getElementById('game-shell');

let padForced = null;
const isTouchDevice = () =>
  ('ontouchstart' in window) || navigator.maxTouchPoints > 0 || window.innerWidth <= 820;

function syncUI() {
  const isAr = getLang() === 'ar';
  document.documentElement.lang = isAr ? 'ar' : 'en';
  if (btnLang) btnLang.textContent = isAr ? 'EN' : 'عربي';
  if (btnMute) btnMute.textContent = audio.muted ? '🔇' : '🔊';
  const showPad = padForced !== null ? padForced : isTouchDevice();
  if (shell) shell.classList.toggle('show-pad', showPad);
  if (btnPad) btnPad.classList.toggle('active', showPad);
  if (hintBar) hintBar.textContent = t('controlsHint');
  const zLbl = document.querySelector('#touch-z .btn-sub');
  const xLbl = document.querySelector('#touch-x .btn-sub');
  const cLbl = document.querySelector('#touch-c .btn-sub');
  if (zLbl) zLbl.textContent = isAr ? 'تأكيد' : 'OK';
  if (xLbl) xLbl.textContent = isAr ? 'رجوع' : 'BACK';
  if (cLbl) cLbl.textContent = isAr ? 'قائمة' : 'MENU';
}

const engine = new GameEngine(canvas, syncUI);
window.__UTP = { engine, input, audio, setLang, getLang, syncUI };

if (btnLang) {
  btnLang.addEventListener('click', () => {
    audio.unlock();
    setLang(getLang() === 'ar' ? 'en' : 'ar');
    audio.sfx('select');
    syncUI();
  });
}

if (btnMute) {
  btnMute.addEventListener('click', () => {
    audio.unlock();
    audio.toggleMute();
    syncUI();
  });
}

if (btnPad) {
  btnPad.addEventListener('click', () => {
    const current = shell.classList.contains('show-pad');
    padForced = !current;
    syncUI();
  });
}

// Bind touch arcade buttons (multi-touch safe, zero scroll/zoom)
function bindButton(el, act) {
  if (!el) return;
  const down = (e) => {
    e.preventDefault();
    el.classList.add('pressed');
    input.pressVirtual(act);
  };
  const up = (e) => {
    e.preventDefault();
    el.classList.remove('pressed');
    input.releaseVirtual(act);
  };
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  el.addEventListener('pointerleave', up);
}

// Smooth slide-capable D-pad so mobile players can glide thumb cleanly between Up/Down/Left/Right!
const dpad = document.getElementById('dpad');
if (dpad) {
  const dirs = ['up', 'down', 'left', 'right'];
  let activeDirs = new Set();
  const updateDpad = (clientX, clientY) => {
    const rect = dpad.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);
    const next = new Set();
    const dead = rect.width * 0.14;
    if (Math.hypot(dx, dy) > dead) {
      if (Math.abs(dx) > Math.abs(dy) * 0.55) next.add(dx < 0 ? 'left' : 'right');
      if (Math.abs(dy) > Math.abs(dx) * 0.55) next.add(dy < 0 ? 'up' : 'down');
    }
    for (const d of dirs) {
      const btn = dpad.querySelector(`[data-dir="${d}"]`);
      if (next.has(d) && !activeDirs.has(d)) {
        input.pressVirtual(d);
        if (btn) btn.classList.add('pressed');
      } else if (!next.has(d) && activeDirs.has(d)) {
        input.releaseVirtual(d);
        if (btn) btn.classList.remove('pressed');
      }
    }
    activeDirs = next;
  };
  const clearDpad = () => {
    for (const d of dirs) {
      input.releaseVirtual(d);
      const btn = dpad.querySelector(`[data-dir="${d}"]`);
      if (btn) btn.classList.remove('pressed');
    }
    activeDirs.clear();
  };
  let pointerId = null;
  dpad.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    pointerId = e.pointerId;
    dpad.setPointerCapture(pointerId);
    updateDpad(e.clientX, e.clientY);
  });
  dpad.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pointerId) return;
    e.preventDefault();
    updateDpad(e.clientX, e.clientY);
  });
  dpad.addEventListener('pointerup', (e) => {
    if (e.pointerId !== pointerId) return;
    pointerId = null;
    clearDpad();
  });
  dpad.addEventListener('pointercancel', () => {
    pointerId = null;
    clearDpad();
  });
}

bindButton(document.getElementById('touch-z'), 'confirm');
bindButton(document.getElementById('touch-x'), 'cancel');
bindButton(document.getElementById('touch-c'), 'menu');

// Tap on canvas to confirm on title/dialogue/ending screens (super friendly!)
canvas.addEventListener('pointerdown', () => {
  audio.unlock();
  if (engine.mode === 'DIALOGUE' || engine.mode === 'ENDING') {
    input.tapVirtual('confirm');
  }
});

window.addEventListener('resize', syncUI);
syncUI();

// Register service worker for offline PWA support
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

// 60 FPS Fixed-clamped Main Loop
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  engine.update(dt, input);
  engine.render();
  input.endFrame();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
