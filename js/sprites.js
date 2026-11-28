// Crisp Pixel-Art Sprites, Character Portraits & Battle Art for UNDERTALE: PURPLE

// Helper to draw crisp pixel blocks on an integer grid
function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

// Draw a pixel grid matrix (each char maps to a color in palette)
export function drawMatrix(ctx, matrix, palette, x, y, scale = 2) {
  for (let r = 0; r < matrix.length; r++) {
    const row = matrix[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === '.' || ch === ' ') continue;
      const col = palette[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x + c * scale), Math.round(y + r * scale), scale, scale);
    }
  }
}

const HEART_GRID = [
  '..XXXX....XXXX..',
  '.XXXXXX..XXXXXX.',
  'XXXXXXXXXXXXXXXX',
  'XXXXXXXXXXXXXXXX',
  'XXXXXXXXXXXXXXXX',
  'XXXXXXXXXXXXXXXX',
  '.XXXXXXXXXXXXXX.',
  '..XXXXXXXXXXXX..',
  '...XXXXXXXXXX...',
  '....XXXXXXXX....',
  '.....XXXXXX.....',
  '......XXXX......',
  '.......XX.......',
];

export function drawHeart(ctx, cx, cy, scale = 1.25, color = '#C84BFF', glow = false) {
  const s = Math.max(1, Math.round(scale));
  const w = 16 * s;
  const h = 13 * s;
  const x0 = Math.round(cx - w / 2);
  const y0 = Math.round(cy - h / 2);

  if (glow) {
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
    ctx.fillStyle = color;
    ctx.fillRect(cx - 3, cy - 3, 6, 6);
    ctx.restore();
  }

  for (let r = 0; r < HEART_GRID.length; r++) {
    const row = HEART_GRID[r];
    for (let c = 0; c < row.length; c++) {
      if (row[c] !== 'X') continue;
      let fill = color;
      if (color === '#C84BFF') {
        if (r <= 2 && ((c >= 2 && c <= 5) || (c >= 10 && c <= 12))) fill = '#F1BFFF';
        else if (r >= 9 || c >= 13) fill = '#9326DB';
      }
      ctx.fillStyle = fill;
      ctx.fillRect(x0 + c * s, y0 + r * s, s, s);
    }
  }
}

export function drawSaveStar(ctx, cx, cy, time) {
  const pulse = 1 + Math.sin(time * 5.5) * 0.14;
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));
  // Glow
  const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 22 * pulse);
  grad.addColorStop(0, 'rgba(255, 240, 120, 0.55)');
  grad.addColorStop(0.5, 'rgba(200, 75, 255, 0.25)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, 22 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // 4-point Undertale golden save star
  const rOut = Math.round(11 * pulse);
  const rIn = Math.round(4 * pulse);
  ctx.fillStyle = '#FFE84D';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? rOut : rIn;
    const px0 = Math.cos(a) * rad;
    const py0 = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px0, py0);
    else ctx.lineTo(px0, py0);
  }
  ctx.closePath();
  ctx.fill();
  px(ctx, -3, -3, 6, 6, '#FFFCE0');
  ctx.restore();
}

// Percy Overworld Sprite (16x22 pixel-art scaled x2 -> 32x44)
export function drawPercy(ctx, cx, cy, dir = 'down', frame = 0) {
  const x = Math.round(cx - 16);
  const y = Math.round(cy - 28);
  const step = frame % 4;
  const bob = (step === 1 || step === 3) ? -2 : 0;
  const legL = step === 1 ? -2 : (step === 3 ? 2 : 0);
  const legR = -legL;

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 12, 11, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  const yy = y + bob;
  // Hair back/top
  px(ctx, x + 6, yy + 2, 20, 14, '#241838');
  px(ctx, x + 4, yy + 6, 24, 12, '#241838');
  px(ctx, x + 8, yy + 0, 16, 4, '#2E1F47');
  // Hair highlight
  px(ctx, x + 8, yy + 3, 6, 2, '#4A3370');

  if (dir !== 'up') {
    // Face
    px(ctx, x + 8, yy + 8, 16, 12, '#F7D7B8');
    // Bangs
    px(ctx, x + 8, yy + 6, 16, 4, '#241838');
    px(ctx, x + 14, yy + 9, 4, 2, '#241838');
    // Cloudy Glasses (iconic Purple Soul item!)
    if (dir === 'down') {
      px(ctx, x + 8, yy + 12, 6, 5, '#D8E8FF');
      px(ctx, x + 18, yy + 12, 6, 5, '#D8E8FF');
      px(ctx, x + 14, yy + 13, 4, 2, '#4C366B');
      // Frames
      px(ctx, x + 8, yy + 11, 6, 1, '#5F438A');
      px(ctx, x + 18, yy + 11, 6, 1, '#5F438A');
      px(ctx, x + 10, yy + 13, 2, 3, '#2B1640');
      px(ctx, x + 20, yy + 13, 2, 3, '#2B1640');
      // Subtle lens gleam
      px(ctx, x + 9, yy + 12, 2, 1, '#FFFFFF');
      px(ctx, x + 19, yy + 12, 2, 1, '#FFFFFF');
    } else if (dir === 'left') {
      px(ctx, x + 8, yy + 12, 6, 5, '#D8E8FF');
      px(ctx, x + 9, yy + 13, 2, 3, '#2B1640');
      px(ctx, x + 8, yy + 11, 6, 1, '#5F438A');
      px(ctx, x + 14, yy + 13, 4, 2, '#4C366B');
    } else if (dir === 'right') {
      px(ctx, x + 18, yy + 12, 6, 5, '#D8E8FF');
      px(ctx, x + 21, yy + 13, 2, 3, '#2B1640');
      px(ctx, x + 18, yy + 11, 6, 1, '#5F438A');
      px(ctx, x + 14, yy + 13, 4, 2, '#4C366B');
    }
  } else {
    // Back of hair + hair ribbon
    px(ctx, x + 6, yy + 8, 20, 12, '#241838');
    px(ctx, x + 11, yy + 15, 10, 3, '#B55CFF');
  }

  // Purple Striped Sweater
  px(ctx, x + 6, yy + 20, 20, 14, '#5B259E');
  px(ctx, x + 6, yy + 24, 20, 3, '#C86BFF');
  px(ctx, x + 6, yy + 29, 20, 2, '#9A3FE0');
  // Arms
  px(ctx, x + 3, yy + 21, 4, 10, '#4E1F8A');
  px(ctx, x + 25, yy + 21, 4, 10, '#4E1F8A');
  // Torn Notebook held at right side!
  if (dir !== 'up') {
    px(ctx, x + 24, yy + 25, 6, 7, '#2A183D');
    px(ctx, x + 25, yy + 26, 4, 5, '#EFE7D6');
    px(ctx, x + 26, yy + 27, 2, 1, '#9E40FF');
  }
  // Boots / Legs
  px(ctx, x + 8, y + 34 + legL, 6, 8, '#201530');
  px(ctx, x + 18, y + 34 + legR, 6, 8, '#201530');
  px(ctx, x + 8, y + 40 + legL, 6, 2, '#473166');
  px(ctx, x + 18, y + 40 + legR, 6, 2, '#473166');
}

// Overworld NPC sprites
export function drawNPC(ctx, kind, cx, cy, time) {
  const bob = Math.round(Math.sin(time * 2.8) * 1.5);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 14, 13, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (kind === 'vesper') {
    // Scholarly owl-monster librarian in teal-violet robes & spectacles
    const x = Math.round(cx - 16), y = Math.round(cy - 34 + bob);
    // Robe
    px(ctx, x + 4, y + 20, 24, 24, '#2A2246');
    px(ctx, x + 8, y + 20, 16, 24, '#3D2F69');
    px(ctx, x + 14, y + 22, 4, 20, '#D4AF37'); // gold stole
    // Scarf
    px(ctx, x + 6, y + 18, 20, 5, '#7A3BB8');
    // Owl Head + ear tufts
    px(ctx, x + 5, y + 2, 5, 6, '#C9B9A6');
    px(ctx, x + 22, y + 2, 5, 6, '#C9B9A6');
    px(ctx, x + 6, y + 5, 20, 15, '#E4D8C7');
    px(ctx, x + 8, y + 7, 16, 11, '#F7F0E4');
    // Round spectacles & warm eyes
    px(ctx, x + 8, y + 9, 6, 6, '#231833');
    px(ctx, x + 18, y + 9, 6, 6, '#231833');
    px(ctx, x + 9, y + 10, 4, 4, '#FFE588');
    px(ctx, x + 19, y + 10, 4, 4, '#FFE588');
    px(ctx, x + 10, y + 11, 2, 2, '#1A1026');
    px(ctx, x + 20, y + 11, 2, 2, '#1A1026');
    px(ctx, x + 14, y + 11, 4, 2, '#D4AF37');
    // Beak
    px(ctx, x + 14, y + 14, 4, 3, '#E8A44A');
    // Floating lantern in right wing
    px(ctx, x + 27, y + 22, 6, 9, '#D4AF37');
    px(ctx, x + 28, y + 24, 4, 5, '#D580FF');
  } else if (kind === 'bramble') {
    // Cozy mossy turtle-merchant with glowing backpack
    const x = Math.round(cx - 18), y = Math.round(cy - 26 + bob);
    // Shell
    px(ctx, x + 4, y + 12, 28, 22, '#2B6E5C');
    px(ctx, x + 8, y + 10, 20, 18, '#3B9178');
    px(ctx, x + 12, y + 14, 12, 10, '#6CC4A1');
    // Head
    px(ctx, x + 10, y + 2, 16, 12, '#8AD4A4');
    px(ctx, x + 13, y + 6, 3, 3, '#10211A');
    px(ctx, x + 20, y + 6, 3, 3, '#10211A');
    px(ctx, x + 15, y + 10, 6, 2, '#26543E');
    // Merchant apron & lantern
    px(ctx, x + 10, y + 22, 16, 12, '#B37A3C');
    px(ctx, x + 28, y + 16, 6, 8, '#FFE066');
  } else if (kind === 'quillshade') {
    // Floating ink calligraphy phantom
    const f = Math.round(Math.sin(time * 4.5) * 4);
    const x = Math.round(cx - 16), y = Math.round(cy - 36 + f);
    px(ctx, x + 2, y + 10, 8, 18, '#E6DEFF');
    px(ctx, x + 22, y + 10, 8, 18, '#E6DEFF');
    px(ctx, x + 8, y + 4, 16, 28, '#171024');
    px(ctx, x + 10, y + 6, 12, 22, '#2A1947');
    px(ctx, x + 11, y + 12, 4, 3, '#D77AFF');
    px(ctx, x + 17, y + 12, 4, 3, '#D77AFF');
    px(ctx, x + 13, y + 30, 6, 8, '#C84BFF');
  } else if (kind === 'cinderbell') {
    // Brass clockwork lantern keeper
    const f = Math.round(Math.sin(time * 3.8) * 3);
    const x = Math.round(cx - 16), y = Math.round(cy - 36 + f);
    // Bell-shaped brass torso
    px(ctx, x + 8, y + 14, 16, 22, '#C98A2C');
    px(ctx, x + 5, y + 28, 22, 10, '#E8B34F');
    px(ctx, x + 12, y + 20, 8, 10, '#FFE47A');
    // Head & halo
    px(ctx, x + 10, y + 2, 12, 12, '#FFF1C2');
    px(ctx, x + 12, y + 6, 3, 3, '#331A00');
    px(ctx, x + 17, y + 6, 3, 3, '#331A00');
    px(ctx, x + 6, y - 3, 20, 3, '#FFD24D');
  } else if (kind === 'veyl') {
    // Towering Archivist Veyl with cracked porcelain mask & floating violet aura
    const f = Math.round(Math.sin(time * 3.0) * 3);
    const x = Math.round(cx - 20), y = Math.round(cy - 52 + f);
    // Dark royal cloak
    px(ctx, x + 4, y + 18, 32, 42, '#140C24');
    px(ctx, x + 8, y + 20, 24, 38, '#261442');
    // Gold rune trim
    px(ctx, x + 18, y + 22, 4, 34, '#D4AF37');
    px(ctx, x + 6, y + 20, 28, 4, '#9B42E8');
    // Porcelain mask
    px(ctx, x + 11, y + 2, 18, 18, '#F2EEFF');
    px(ctx, x + 13, y + 8, 5, 3, '#C84BFF');
    px(ctx, x + 22, y + 8, 5, 3, '#C84BFF');
    // Crack on mask
    px(ctx, x + 24, y + 3, 2, 6, '#3B1E66');
    px(ctx, x + 23, y + 8, 2, 4, '#3B1E66');
    // Orbiting page specks
    const ox = Math.cos(time * 2.5) * 24;
    const oy = Math.sin(time * 2.5) * 8;
    px(ctx, cx + ox - 3, cy - 26 + oy, 6, 8, '#EFE6FF');
    px(ctx, cx - ox - 3, cy - 26 - oy, 6, 8, '#EFE6FF');
  }
}

// Dialogue Box Portraits (drawn inside 88x88 framed box, crisp Undertale aesthetic)
export function drawPortrait(ctx, id, x, y, size = 84, talkFrame = 0) {
  ctx.save();
  // Dark portrait frame
  px(ctx, x, y, size, size, '#080510');
  ctx.strokeStyle = '#6A4C93';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);

  const cx = x + size / 2;
  const cy = y + size / 2;
  const mouthOpen = talkFrame % 2 === 1;

  if (id.startsWith('vesper')) {
    const mood = id.split('_')[1] || 'neutral';
    // Owl portrait (B&W + subtle gold/violet Undertale accent)
    px(ctx, cx - 26, cy - 30, 10, 14, '#FFFFFF');
    px(ctx, cx + 16, cy - 30, 10, 14, '#FFFFFF');
    px(ctx, cx - 24, cy - 22, 48, 44, '#FFFFFF');
    px(ctx, cx - 20, cy - 18, 40, 36, '#0E091A');
    // Owl facial disc
    px(ctx, cx - 18, cy - 14, 36, 26, '#EAE2F8');
    // Round spectacles
    ctx.strokeStyle = '#160E26';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx - 17, cy - 11, 14, 13);
    ctx.strokeRect(cx + 3, cy - 11, 14, 13);
    px(ctx, cx - 3, cy - 6, 6, 3, '#160E26');
    // Eyes by mood
    if (mood === 'warm' || mood === 'proud') {
      px(ctx, cx - 14, cy - 5, 8, 3, '#160E26');
      px(ctx, cx + 6, cy - 5, 8, 3, '#160E26');
    } else if (mood === 'worried') {
      px(ctx, cx - 13, cy - 8, 5, 6, '#160E26');
      px(ctx, cx + 8, cy - 8, 5, 6, '#160E26');
      px(ctx, cx - 15, cy - 14, 9, 2, '#160E26');
      px(ctx, cx + 6, cy - 14, 9, 2, '#160E26');
    } else {
      px(ctx, cx - 13, cy - 8, 6, 6, '#160E26');
      px(ctx, cx + 7, cy - 8, 6, 6, '#160E26');
      px(ctx, cx - 12, cy - 7, 2, 2, '#C84BFF');
      px(ctx, cx + 8, cy - 7, 2, 2, '#C84BFF');
    }
    // Beak
    px(ctx, cx - 4, cy + 3, 8, mouthOpen ? 9 : 6, '#160E26');
    px(ctx, cx - 2, cy + 4, 4, 3, '#FFD966');
    // Collar
    px(ctx, cx - 26, cy + 22, 52, 16, '#FFFFFF');
    px(ctx, cx - 22, cy + 25, 44, 13, '#3B2366');
  } else if (id.startsWith('bramble')) {
    // Cozy turtle merchant portrait
    px(ctx, cx - 28, cy + 10, 56, 28, '#FFFFFF');
    px(ctx, cx - 24, cy + 14, 48, 22, '#1F4D3F');
    px(ctx, cx - 20, cy - 22, 40, 36, '#FFFFFF');
    px(ctx, cx - 16, cy - 18, 32, 28, '#0D1F1A');
    px(ctx, cx - 14, cy - 15, 28, 22, '#B6F2D4');
    // Happy eyes
    px(ctx, cx - 10, cy - 8, 6, 5, '#0D1F1A');
    px(ctx, cx + 4, cy - 8, 6, 5, '#0D1F1A');
    // Smile
    px(ctx, cx - 8, cy + 1, 16, mouthOpen ? 6 : 3, '#0D1F1A');
    // Tiny hat
    px(ctx, cx - 16, cy - 28, 32, 7, '#FFD966');
    px(ctx, cx - 10, cy - 34, 20, 6, '#E6AC2E');
  } else if (id.startsWith('veyl')) {
    const mood = id.split('_')[1] || 'masked';
    // Cloaked hood
    px(ctx, cx - 32, cy - 34, 64, 72, '#1C0E33');
    px(ctx, cx - 28, cy - 30, 56, 66, '#090412');
    if (mood === 'unmasked') {
      // Gentle remorseful chronicler face beneath mask
      px(ctx, cx - 18, cy - 20, 36, 40, '#D9CCF0');
      px(ctx, cx - 12, cy - 6, 8, 4, '#241242');
      px(ctx, cx + 4, cy - 6, 8, 4, '#241242');
      px(ctx, cx - 10, cy - 12, 8, 2, '#4A2B7D');
      px(ctx, cx + 2, cy - 12, 8, 2, '#4A2B7D');
      px(ctx, cx - 6, cy + 8, 12, mouthOpen ? 5 : 2, '#241242');
    } else {
      // Porcelain mask
      px(ctx, cx - 20, cy - 22, 40, 44, '#F4F0FF');
      px(ctx, cx - 16, cy - 18, 32, 36, '#FFFFFF');
      // Glowing violet eyes
      const eyeH = mood === 'angry' ? 4 : 6;
      px(ctx, cx - 13, cy - 6, 10, eyeH, '#160829');
      px(ctx, cx + 3, cy - 6, 10, eyeH, '#160829');
      px(ctx, cx - 10, cy - 5, 5, eyeH - 2, mood === 'angry' ? '#FF4DF0' : '#C84BFF');
      px(ctx, cx + 5, cy - 5, 5, eyeH - 2, mood === 'angry' ? '#FF4DF0' : '#C84BFF');
      // Fracture crack
      px(ctx, cx + 9, cy - 22, 3, 14, '#2E1652');
      px(ctx, cx + 6, cy - 10, 4, 8, '#2E1652');
      if (mood === 'cracked') {
        px(ctx, cx - 14, cy + 2, 12, 3, '#2E1652');
        px(ctx, cx - 4, cy + 4, 3, 14, '#2E1652');
      }
      // Subtle mouth slit
      px(ctx, cx - 6, cy + 11, 12, mouthOpen ? 5 : 2, '#2E1652');
    }
  } else if (id.startsWith('percy')) {
    // Percy portrait
    px(ctx, cx - 24, cy - 28, 48, 52, '#2B1B45');
    px(ctx, cx - 18, cy - 14, 36, 32, '#F7D7B8');
    // Bangs
    px(ctx, cx - 20, cy - 24, 40, 14, '#2B1B45');
    // Cloudy glasses
    px(ctx, cx - 16, cy - 6, 13, 10, '#DDEEFF');
    px(ctx, cx + 3, cy - 6, 13, 10, '#DDEEFF');
    ctx.strokeStyle = '#4B3275';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 16, cy - 6, 13, 10);
    ctx.strokeRect(cx + 3, cy - 6, 13, 10);
    px(ctx, cx - 3, cy - 2, 6, 2, '#4B3275');
    px(ctx, cx - 11, cy - 3, 4, 5, '#241242');
    px(ctx, cx + 7, cy - 3, 4, 5, '#241242');
    // Smile/determined mouth
    px(ctx, cx - 4, cy + 10, 8, mouthOpen ? 4 : 2, '#7A4C43');
    // Purple sweater collar
    px(ctx, cx - 22, cy + 20, 44, 18, '#6B2BB5');
    px(ctx, cx - 22, cy + 26, 44, 4, '#CC75FF');
  } else {
    // Default boss/enemy portrait (Quillshade / Cinderbell)
    const accent = id === 'cinderbell' ? '#FFD966' : '#C84BFF';
    px(ctx, cx - 22, cy - 22, 44, 44, '#FFFFFF');
    px(ctx, cx - 18, cy - 18, 36, 36, '#10081F');
    px(ctx, cx - 12, cy - 6, 8, 6, accent);
    px(ctx, cx + 4, cy - 6, 8, 6, accent);
    px(ctx, cx - 8, cy + 8, 16, mouthOpen ? 6 : 3, '#FFFFFF');
  }
  ctx.restore();
}

// Battle Sprites — Large expressive Undertale-style B&W + violet/gold highlights
export function drawBattleEnemy(ctx, enemyId, cx, cy, time, opts = {}) {
  const { hurtTimer = 0, spareable = false, phase = 1, alpha = 1 } = opts;
  ctx.save();
  ctx.globalAlpha = alpha;

  const shakeX = hurtTimer > 0 ? Math.round(Math.sin(hurtTimer * 55) * 10) : 0;
  const bob = Math.round(Math.sin(time * (phase === 2 ? 5.5 : 3.2)) * 5);
  const x = Math.round(cx + shakeX);
  const y = Math.round(cy + bob);

  // Subtle aura behind bosses or spareable enemies
  if (spareable) {
    const g = ctx.createRadialGradient(x, y, 8, x, y, 76);
    g.addColorStop(0, 'rgba(255, 224, 90, 0.30)');
    g.addColorStop(1, 'rgba(255, 224, 90, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 76, 0, Math.PI * 2);
    ctx.fill();
  } else if (enemyId === 'veyl') {
    const g = ctx.createRadialGradient(x, y, 10, x, y, phase === 2 ? 125 : 92);
    g.addColorStop(0, phase === 2 ? 'rgba(200, 75, 255, 0.42)' : 'rgba(140, 50, 220, 0.28)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, phase === 2 ? 125 : 92, 0, Math.PI * 2);
    ctx.fill();
  }

  const lineCol = hurtTimer > 0 ? '#FF5577' : (spareable ? '#FFE866' : '#FFFFFF');
  const accent = spareable ? '#FFE866' : '#C84BFF';

  if (enemyId === 'inkwisp') {
    // Mischievous floating ink-bottle spirit
    // Cork / nib ears
    px(ctx, x - 22, y - 52, 10, 18, lineCol);
    px(ctx, x + 12, y - 52, 10, 18, lineCol);
    // Bottle neck
    px(ctx, x - 18, y - 38, 36, 12, lineCol);
    px(ctx, x - 14, y - 34, 28, 8, '#090612');
    // Round glass body
    px(ctx, x - 34, y - 26, 68, 56, lineCol);
    px(ctx, x - 28, y - 20, 56, 44, '#090612');
    // Swirling violet ink inside
    const wave = Math.round(Math.sin(time * 5) * 3);
    px(ctx, x - 26, y - 4 + wave, 52, 26 - wave, accent);
    // Expressive glowing eyes
    px(ctx, x - 18, y - 14, 10, 10, '#FFFFFF');
    px(ctx, x + 8, y - 14, 10, 10, '#FFFFFF');
    px(ctx, x - 14, y - 10, 5, 5, '#090612');
    px(ctx, x + 10, y - 10, 5, 5, '#090612');
    // Dripping ink tail
    px(ctx, x - 12, y + 30, 8, 12 + (wave > 0 ? 4 : 0), lineCol);
    px(ctx, x + 6, y + 30, 8, 10 - (wave > 0 ? 3 : 0), lineCol);
  } else if (enemyId === 'quillshade') {
    // Chapter 1 Boss: Living Calligraphy Phantom
    const wingFlap = Math.round(Math.sin(time * 4.2) * 8);
    // Sweeping Quill-Feather Wings
    for (let i = 0; i < 4; i++) {
      px(ctx, x - 78 + i * 8, y - 28 + i * 11 + wingFlap, 36 - i * 4, 8, lineCol);
      px(ctx, x + 42 + i * 2, y - 28 + i * 11 + wingFlap, 36 - i * 4, 8, lineCol);
    }
    // Hooded calligraphic mantle
    px(ctx, x - 30, y - 54, 60, 88, lineCol);
    px(ctx, x - 24, y - 48, 48, 76, '#090612');
    // Inner face mask & glowing eyes
    px(ctx, x - 18, y - 40, 36, 28, lineCol);
    px(ctx, x - 14, y - 36, 28, 20, '#090612');
    px(ctx, x - 11, y - 30, 8, 6, accent);
    px(ctx, x + 3, y - 30, 8, 6, accent);
    // Golden fountain-nib chest crest
    px(ctx, x - 6, y - 6, 12, 24, '#FFD966');
    px(ctx, x - 2, y + 18, 4, 10, '#FFD966');
    px(ctx, x - 2, y + 2, 4, 6, '#090612');
    // Floating ink drops
    for (let i = 0; i < 3; i++) {
      const a = time * 2.4 + i * 2.1;
      px(ctx, x + Math.cos(a) * 58 - 4, y + Math.sin(a) * 22 - 4, 8, 8, accent);
    }
  } else if (enemyId === 'glimmoth') {
    // Crystal Grotto glowing cave moth
    const flap = Math.round(Math.sin(time * 8) * 10);
    // Translucent crystal wings
    px(ctx, x - 68, y - 32 + flap, 52, 40, lineCol);
    px(ctx, x + 16, y - 32 + flap, 52, 40, lineCol);
    px(ctx, x - 60, y - 24 + flap, 38, 24, '#1D1236');
    px(ctx, x + 22, y - 24 + flap, 38, 24, '#1D1236');
    // Wing crystal spots
    px(ctx, x - 48, y - 16 + flap, 14, 10, '#6CE5FF');
    px(ctx, x + 34, y - 16 + flap, 14, 10, '#6CE5FF');
    // Fluffy moth body
    px(ctx, x - 16, y - 36, 32, 66, lineCol);
    px(ctx, x - 12, y - 30, 24, 54, '#100820');
    // Cute antennae
    px(ctx, x - 14, y - 54, 4, 18, accent);
    px(ctx, x + 10, y - 54, 4, 18, accent);
    px(ctx, x - 18, y - 58, 10, 6, '#6CE5FF');
    px(ctx, x + 8, y - 58, 10, 6, '#6CE5FF');
    // Big bright eyes
    px(ctx, x - 10, y - 22, 8, 8, '#FFFFFF');
    px(ctx, x + 2, y - 22, 8, 8, '#FFFFFF');
  } else if (enemyId === 'chime_knight') {
    // Miniature bell-armored sentinel with tuning-fork lance
    // Bell helmet
    px(ctx, x - 24, y - 52, 48, 36, lineCol);
    px(ctx, x - 28, y - 20, 56, 8, lineCol);
    px(ctx, x - 18, y - 46, 36, 24, '#100820');
    // Visor glow
    px(ctx, x - 12, y - 36, 24, 6, '#6CE5FF');
    // Armored torso + shield
    px(ctx, x - 22, y - 12, 44, 42, lineCol);
    px(ctx, x - 16, y - 6, 32, 30, '#120A24');
    px(ctx, x - 6, y + 2, 12, 14, accent);
    // Tuning-fork lance on right
    const lanceBob = Math.round(Math.sin(time * 5) * 4);
    px(ctx, x + 36, y - 44 + lanceBob, 6, 76, lineCol);
    px(ctx, x + 28, y - 62 + lanceBob, 6, 22, '#6CE5FF');
    px(ctx, x + 44, y - 62 + lanceBob, 6, 22, '#6CE5FF');
    px(ctx, x + 28, y - 44 + lanceBob, 22, 6, '#6CE5FF');
  } else if (enemyId === 'cinderbell') {
    // Chapter 2 Boss: Clockwork Lantern-Keeper
    const swing = Math.round(Math.sin(time * 4.5) * 14);
    // Ticking Halo Ring
    ctx.strokeStyle = '#FFD966';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y - 34, 34, 0, Math.PI * 2);
    ctx.stroke();
    // Clockwork ticks around halo
    for (let i = 0; i < 8; i++) {
      const a = time * 0.8 + (i * Math.PI) / 4;
      px(ctx, x + Math.cos(a) * 34 - 2, y - 34 + Math.sin(a) * 34 - 2, 5, 5, '#FFE880');
    }
    // Bell-shaped lantern body
    px(ctx, x - 26, y - 46, 52, 30, lineCol);
    px(ctx, x - 20, y - 40, 40, 20, '#120820');
    px(ctx, x - 12, y - 34, 7, 7, '#FFD966');
    px(ctx, x + 5, y - 34, 7, 7, '#FFD966');
    // Brass bell skirt
    px(ctx, x - 34, y - 14, 68, 44, lineCol);
    px(ctx, x - 44, y + 22, 88, 12, '#FFD966');
    px(ctx, x - 26, y - 8, 52, 30, '#160B28');
    // Inner lantern flame
    px(ctx, x - 10, y - 2, 20, 20, '#FF9E3D');
    px(ctx, x - 5, y + 3, 10, 12, '#FFF299');
    // Swinging Censer Chain
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 36, y - 8);
    ctx.lineTo(x + 54 + swing, y + 22);
    ctx.stroke();
    px(ctx, x + 46 + swing, y + 18, 16, 18, '#FFD966');
    px(ctx, x + 50 + swing, y + 22, 8, 10, accent);
  } else if (enemyId === 'veyl') {
    // FINAL BOSS: ARCHIVIST VEYL (Phase 1 & Phase 2 Transformation!)
    if (phase === 2) {
      // Luminous Unwritten Page Wings!
      const wf = Math.round(Math.sin(time * 6) * 8);
      for (let i = 0; i < 5; i++) {
        const len = 72 - i * 8;
        const wy = y - 48 + i * 14 + wf;
        px(ctx, x - 36 - len, wy, len, 9, i % 2 === 0 ? '#E3A8FF' : '#FFFFFF');
        px(ctx, x + 36, wy, len, 9, i % 2 === 0 ? '#E3A8FF' : '#FFFFFF');
      }
      // Orbiting 4-thread resonance halo
      ctx.strokeStyle = '#C84BFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y - 10, 95, 22, Math.sin(time) * 0.15, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Grand Royal Mantle & Shoulders
    px(ctx, x - 48, y - 22, 96, 68, lineCol);
    px(ctx, x - 42, y - 16, 84, 58, '#0D061A');
    // Shoulder pauldrons
    px(ctx, x - 56, y - 24, 20, 16, lineCol);
    px(ctx, x + 36, y - 24, 20, 16, lineCol);
    // Gold Chronicler Stole + Soul Emblem
    px(ctx, x - 12, y - 16, 24, 56, '#D4AF37');
    px(ctx, x - 8, y - 12, 16, 48, '#1A0C30');
    drawHeart(ctx, x, y + 8, 1, phase === 2 ? '#FF6BFF' : '#C84BFF', phase === 2);

    // Tall Hood + Porcelain Mask
    px(ctx, x - 28, y - 72, 56, 52, lineCol);
    px(ctx, x - 22, y - 66, 44, 42, '#0A0514');
    // Mask face
    px(ctx, x - 18, y - 60, 36, 34, '#FFFFFF');
    // Mask crack (wider in Phase 2!)
    px(ctx, x + 6, y - 60, 3, 14, '#120820');
    if (phase === 2) {
      px(ctx, x - 14, y - 42, 16, 3, '#120820');
      px(ctx, x - 2, y - 44, 4, 18, '#120820');
    }
    // Piercing violet eyes
    px(ctx, x - 13, y - 48, 10, 6, '#120820');
    px(ctx, x + 3, y - 48, 10, 6, '#120820');
    px(ctx, x - 10, y - 47, 5, 4, phase === 2 ? '#FF55FF' : '#C84BFF');
    px(ctx, x + 5, y - 47, 5, 4, phase === 2 ? '#FF55FF' : '#C84BFF');

    // Twin Floating Gilded Quills
    const q1 = Math.round(Math.sin(time * 4) * 10);
    const q2 = Math.round(Math.cos(time * 4) * 10);
    px(ctx, x - 72, y - 34 + q1, 8, 42, '#FFD966');
    px(ctx, x - 76, y - 44 + q1, 16, 14, '#FFFFFF');
    px(ctx, x + 64, y - 34 + q2, 8, 42, '#FFD966');
    px(ctx, x + 60, y - 44 + q2, 16, 14, '#FFFFFF');

    // Orbiting Unwritten Pages
    const pages = phase === 2 ? 6 : 4;
    for (let i = 0; i < pages; i++) {
      const a = time * (phase === 2 ? 2.4 : 1.5) + (i * Math.PI * 2) / pages;
      const ox = Math.cos(a) * (phase === 2 ? 84 : 68);
      const oy = Math.sin(a) * 20;
      px(ctx, x + ox - 5, y - 10 + oy - 6, 10, 12, '#F2E8FF');
      px(ctx, x + ox - 3, y - 10 + oy - 2, 6, 2, accent);
    }
  }
  ctx.restore();
}
