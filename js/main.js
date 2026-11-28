// UNDERTALE: PURPLE — Bootstrap, Keyboard & Touch Controller Wiring
(() => {
  const canvas = document.getElementById('game');
  const shell = document.getElementById('ut-shell');
  const controls = document.getElementById('ut-controls');
  const btnLang = document.getElementById('btn-lang');
  const btnAudio = document.getElementById('btn-audio');
  const btnPad = document.getElementById('btn-pad');

  const engine = UTEngine.createEngine(canvas);

  // Keyboard controls
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) {
      e.preventDefault();
    }
    engine.onKeyDown(e.code);
  });
  window.addEventListener('keyup', (e) => engine.onKeyUp(e.code));

  // Utility buttons
  btnLang.addEventListener('click', () => {
    UTAudio.unlock();
    engine.toggleLang();
    canvas.focus();
  });
  btnAudio.addEventListener('click', () => {
    UTAudio.unlock();
    const m = UTAudio.toggleMute();
    btnAudio.textContent = m ? '🔇' : '🔊';
    canvas.focus();
  });

  // Auto-detect mobile / narrow touch screen for retro Undertale controller dock
  function setPadVisible(show) {
    controls.classList.toggle('hidden', !show);
    shell.classList.toggle('has-controls', show);
    btnPad.classList.toggle('active', show);
  }
  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || window.innerWidth <= 760;
  setPadVisible(isTouchDevice);

  btnPad.addEventListener('click', () => {
    setPadVisible(controls.classList.contains('hidden'));
    canvas.focus();
  });

  // Bind touch / pointer buttons with multi-touch support
  document.querySelectorAll('[data-key]').forEach((btn) => {
    const code = btn.getAttribute('data-key');
    const press = (e) => {
      e.preventDefault();
      UTAudio.unlock();
      btn.classList.add('pressed');
      engine.onKeyDown(code);
    };
    const release = (e) => {
      e.preventDefault();
      btn.classList.remove('pressed');
      engine.onKeyUp(code);
    };
    btn.addEventListener('pointerdown', press);
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('pointerleave', release);
  });

  // Also tapping directly on the canvas advances intro/dialogue/title cleanly on mobile!
  canvas.addEventListener('pointerdown', () => {
    UTAudio.unlock();
    canvas.focus();
    const m = window.UT_DEBUG?.getMode?.();
    if (m === 'intro' || m === 'ending') {
      engine.onKeyDown('KeyZ');
      setTimeout(() => engine.onKeyUp('KeyZ'), 60);
    }
  });

  // Fixed-capped 60fps loop
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    engine.update(dt);
    engine.draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
