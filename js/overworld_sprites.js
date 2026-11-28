// UNDERTALE: PURPLE — High-Detail 16-bit Overworld Character Sprites, Purple Heart & Pixel UI Icons
window.UTSprites = (() => {
  // Compile pixel-grid strings into crisp offscreen canvases at exact integer scale
  function makePixelCanvas(rows, palette, scale = 2) {
    const h = rows.length;
    const w = rows[0].length;
    const c = document.createElement('canvas');
    c.width = w * scale;
    c.height = h * scale;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        const col = palette[ch];
        if (!col) continue;
        g.fillStyle = col;
        g.fillRect(x * scale, y * scale, scale, scale);
      }
    }
    return c;
  }

  // === ICONIC 16x16 PURPLE SOUL HEART (Classic Undertale Heart Shape) ===
  const HEART_PAL = {
    'k': '#1a002b',
    'p': '#b832ff',
    'l': '#df8cff',
    'h': '#ffffff',
    'd': '#7a14b8',
  };
  const HEART_ROWS = [
    '................',
    '..kkkk....kkkk..',
    '.kppppk..kppppk.',
    'kphlpppkklpppppk',
    'kphppppkkppppppk',
    'kplppppppppppppk',
    'kpppppppppppppdk',
    'kppppppppppppddk',
    '.kppppppppppddk.',
    '..kppppppppddk..',
    '...kppppppddk...',
    '....kppppddk....',
    '.....kppddk.....',
    '......kpdk......',
    '.......kk.......',
    '................',
  ];
  const heart16 = makePixelCanvas(HEART_ROWS, HEART_PAL, 1);
  const heart20 = makePixelCanvas(HEART_ROWS, HEART_PAL, 2);

  // Cracked heart halves for classic Undertale Game Over
  const HEART_LEFT = HEART_ROWS.map((r, y) => {
    const cut = y % 2 === 0 ? 8 : 7;
    return r.slice(0, cut) + '.'.repeat(16 - cut);
  });
  const HEART_RIGHT = HEART_ROWS.map((r, y) => {
    const cut = y % 2 === 0 ? 8 : 7;
    return '.'.repeat(cut) + r.slice(cut);
  });
  const heartLeft = makePixelCanvas(HEART_LEFT, HEART_PAL, 2);
  const heartRight = makePixelCanvas(HEART_RIGHT, HEART_PAL, 2);

  // === PERCY OVERWORLD SPRITES (19x29 pixel grid scaled x2 = 38x58, exact Frisk/Clover proportions!) ===
  // Dark brown/plum bob hair, round Cloudy Glasses, purple sweater with lavender stripes, dark pants, boots
  const PERCY_PAL = {
    'k': '#140c1c', // crisp pixel outline
    'h': '#3a2233', // dark hair
    'H': '#593650', // hair highlight
    's': '#f8d29c', // warm Undertale skin tone
    'S': '#d9aa73', // skin shade
    'g': '#d8f4ff', // cloudy glasses lens
    'G': '#ffffff', // lens glint
    'f': '#483b68', // glasses frame
    'p': '#6a2ca8', // purple sweater
    'P': '#c978ff', // lavender Undertale stripes!
    'b': '#3b2458', // pants / shorts
    'o': '#2c1733', // boots
    'n': '#e8d8b5', // notebook edge
  };

  const PERCY_DOWN_0 = [
    '.....kkkkkkkkk.....',
    '...kkhhhhhhhhhkk...',
    '..khhHHhhhhhHHhhk..',
    '.khhhhhhhhhhhhhhhk.',
    '.khhhhhkkkkkhhhhhk.',
    '.khhhkkssssskkhhhk.',
    '.khhkssssssssskhhk.',
    '.khhkfffsfsssffhhk.',
    '.khhkfGgfkfGgfkhhk.',
    '.khhkfffsfsssffhhk.',
    '..khkssssSsssskhk..',
    '...kkssssssssskk...',
    '....kkpppppppkk....',
    '...kppPPPPPPPppk...',
    '..kpppppppppppppk..',
    '..kskpPPPPPPPpksk..',
    '..kskpppppppppksk..',
    '..kskppPPPPPPpksk..',
    '..kkkpppppppppkkk..',
    '....kpppppppppk....',
    '....kbbbbbbbbbk....',
    '....kbbbbkbbbbk....',
    '....kbbbbkbbbbk....',
    '....kbbbbkbbbbk....',
    '....kooojkooojk....'.replace(/j/g,'o'),
    '....kooojkooojk....'.replace(/j/g,'o'),
    '....kkkk.kkkkk.....',
  ];
  const PERCY_DOWN_1 = PERCY_DOWN_0.map((r, i) => {
    if (i === 23) return '....kbbbbk...k.....';
    if (i === 24) return '....koooook.kok....';
    if (i === 25) return '....koooook.kkk....';
    if (i === 26) return '....kkkkkk.........';
    return r;
  });
  const PERCY_DOWN_2 = PERCY_DOWN_0.map((r, i) => {
    if (i === 23) return '.....k...kbbbbk....';
    if (i === 24) return '....kok.koooook....';
    if (i === 25) return '....kkk.koooook....';
    if (i === 26) return '.........kkkkkk....';
    return r;
  });

  const PERCY_UP_0 = [
    '.....kkkkkkkkk.....',
    '...kkhhhhhhhhhkk...',
    '..khhHHhhhhhHHhhk..',
    '.khhhhhhhhhhhhhhhk.',
    '.khhhhhhhhhhhhhhhk.',
    '.khhhhhhhhhhhhhhhk.',
    '.khhhhhhhhhhhhhhhk.',
    '.khhhhhhhhhhhhhhhk.',
    '.khhhhhhhhhhhhhhhk.',
    '.khhhhhhhhhhhhhhhk.',
    '..khhhhhhhhhhhhhk..',
    '...kkhhhhhhhhhkk...',
    '....kkpppppppkk....',
    '...kppPPPPPPPppk...',
    '..kpppppppppppppk..',
    '..kskpPPPPPPPpksk..',
    '..kskpppppppppksk..',
    '..kskppPPPPPPpksk..',
    '..kkkpppppppppkkk..',
    '....kpppppppppk....',
    '....kbbbbbbbbbk....',
    '....kbbbbkbbbbk....',
    '....kbbbbkbbbbk....',
    '....kbbbbkbbbbk....',
    '....koooookooook...'.slice(0,19),
    '....koooookooook...'.slice(0,19),
    '....kkkk..kkkk.....',
  ];
  const PERCY_UP_1 = PERCY_UP_0.map((r, i) => {
    if (i === 24) return '....koooook.kok....';
    if (i === 25) return '....koooook.kkk....';
    return r;
  });
  const PERCY_UP_2 = PERCY_UP_0.map((r, i) => {
    if (i === 24) return '....kok.koooook....';
    if (i === 25) return '....kkk.koooook....';
    return r;
  });

  const PERCY_RIGHT_0 = [
    '.....kkkkkkkk......',
    '...kkhhhhhhhhkk....',
    '..khhHHhhhhhhhhk...',
    '.khhhhhhhhhhhhhhk..',
    '.khhhhhhhhhkkkkhk..',
    '.khhhhhhhhksssssk..',
    '.khhhhhhhkssssssk..',
    '.khhhhhhhksssfffk..',
    '.khhhhhhhksssfGgk..',
    '.khhhhhhhksssfffk..',
    '..khhhhhhkssssssk..',
    '...kkhhhhksssskk...',
    '.....kpppppppk.....',
    '....kppPPPPPppk....',
    '....kpppppppppk....',
    '....kppPPPPPppk....',
    '....kppkssspppk....',
    '....kppkssspppk....',
    '....kppkkkkpppk....',
    '....kpppppppppk....',
    '.....kbbbbbbbk.....',
    '.....kbbbbbbbk.....',
    '.....kbbbbbbbk.....',
    '.....kbbbkbbbk.....',
    '.....koookoook.....',
    '.....koookoook.....',
    '.....kkkkkkkkk.....',
  ];
  const PERCY_RIGHT_1 = PERCY_RIGHT_0.map((r, i) => {
    if (i === 23) return '....kbbbk..kbbk....';
    if (i === 24) return '...koook....kook...';
    if (i === 25) return '...koook....kook...';
    if (i === 26) return '...kkkkk....kkkk...';
    return r;
  });
  const PERCY_RIGHT_2 = PERCY_RIGHT_0.map((r, i) => {
    if (i === 23) return '......kbbkkbbk.....';
    if (i === 24) return '.....koookkoook....';
    if (i === 25) return '.....koookkoook....';
    if (i === 26) return '.....kkkkkkkkkk....';
    return r;
  });
  const mirror = (rows) => rows.map(r => r.split('').reverse().join(''));

  const percyFrames = {
    down: [
      makePixelCanvas(PERCY_DOWN_0, PERCY_PAL, 2),
      makePixelCanvas(PERCY_DOWN_1, PERCY_PAL, 2),
      makePixelCanvas(PERCY_DOWN_0, PERCY_PAL, 2),
      makePixelCanvas(PERCY_DOWN_2, PERCY_PAL, 2),
    ],
    up: [
      makePixelCanvas(PERCY_UP_0, PERCY_PAL, 2),
      makePixelCanvas(PERCY_UP_1, PERCY_PAL, 2),
      makePixelCanvas(PERCY_UP_0, PERCY_PAL, 2),
      makePixelCanvas(PERCY_UP_2, PERCY_PAL, 2),
    ],
    right: [
      makePixelCanvas(PERCY_RIGHT_0, PERCY_PAL, 2),
      makePixelCanvas(PERCY_RIGHT_1, PERCY_PAL, 2),
      makePixelCanvas(PERCY_RIGHT_0, PERCY_PAL, 2),
      makePixelCanvas(PERCY_RIGHT_2, PERCY_PAL, 2),
    ],
    left: [
      makePixelCanvas(mirror(PERCY_RIGHT_0), PERCY_PAL, 2),
      makePixelCanvas(mirror(PERCY_RIGHT_1), PERCY_PAL, 2),
      makePixelCanvas(mirror(PERCY_RIGHT_0), PERCY_PAL, 2),
      makePixelCanvas(mirror(PERCY_RIGHT_2), PERCY_PAL, 2),
    ],
  };

  // === VESPER (Kindly Elderly Barn-Owl Librarian Overworld Sprite — Toriel height!) ===
  const VESPER_PAL = {
    'k': '#140c1c',
    'w': '#f4efe6',
    'W': '#d9ceb8',
    'g': '#d8f4ff',
    'f': '#c89b3c',
    'b': '#d48d3b',
    'r': '#4b2a6e',
    'R': '#7c4ab5',
    'y': '#f0c451',
  };
  const vesperSprite = makePixelCanvas([
    '...kk.........kk...',
    '..kwwkk.kkk.kkwwk..',
    '..kwwwwkwwwkwwwwk..',
    '.kwwwwwwwwwwwwwwwk.',
    '.kwwWWwwwwwwwWWwwk.',
    '.kwwffkwwwwwkffwwk.',
    '.kwfggfwkbkwfggfwk.',
    '.kwwffkwbbbwkffwwk.',
    '..kwwwwwwbwwwwwwk..',
    '...kkwwwwwwwwwkk...',
    '....krrrrrrrrrk....',
    '...krryyyyyyyrrk...',
    '..krrRrrrrrrrRrrk..',
    '..krrrRrrrrrRrrrk..',
    '.krrrrrRrrrRrrrrrk.',
    '.krrrrrrRrrRrrrrrk.',
    '.krrrrrrrRRrrrrrrk.',
    '.krrrrrrRyyRrrrrrk.',
    '.krrrrrrRrrRrrrrrk.',
    '.krrrrrrRrrRrrrrrk.',
    '.krrrrrrRrrRrrrrrk.',
    '.krrrrrrRrrRrrrrrk.',
    '..krrrrrrrrrrrrrk..',
    '..krrryyyyyyyrrrk..',
    '..krrrrrrrrrrrrrk..',
    '..kkkkk.....kkkkk..',
    '...kbbk.....kbbk...',
    '...kkkk.....kkkk...',
  ], VESPER_PAL, 2);

  // === PATCH (Origami Flower Bookmark Overworld Sprite — Flowey charm!) ===
  const PATCH_PAL = {
    'k': '#140c1c',
    'w': '#f8f5ec',
    'W': '#d9d0be',
    'p': '#a64dff',
    'g': '#3a9b56',
    'i': '#261433',
  };
  const patchSprite = makePixelCanvas([
    '.....kkk.kkk.....',
    '....kwwwkwwwk....',
    '..kkwwWWwWWwwkk..',
    '.kwwwkwwwwwkwwwk.',
    '.kwWWwkwwwkwWWwk.',
    '.kwwwkwkwkwkwwwk.',
    '..kkwkwkkkwkwkk..',
    '..kwwkwwwwwkwwkp.',
    '...kkwwkkkwwkkpp.',
    '.....kkkkkkk..pp.',
    '.......kgk....pp.',
    '.....kkggkk...pk.',
    '....kggggggk.....',
    '.....kkggkk......',
    '....kkiiiikk.....',
    '...kiiiiiiiiik...',
    '....kkkkkkkkk....',
  ], PATCH_PAL, 2);

  // === BRAMBLE (Plump Toad Merchant Overworld Sprite) ===
  const BRAMBLE_PAL = {
    'k': '#140c1c',
    'g': '#6ca868',
    'G': '#94cc88',
    'c': '#f2e8cc',
    'v': '#783b28',
    'V': '#a3563c',
    'y': '#f0c451',
    'w': '#ffffff',
  };
  const brambleSprite = makePixelCanvas([
    '....kkkk...kkkk....',
    '...kGGgk...kgGGk...',
    '..kGwkGkkkkkGkwGk..',
    '..kgggggggggggggk..',
    '.kgggggkkkkkgggggk.',
    '.kggggkwwkwwkggggk.',
    '.kgggccccccccgggk..',
    '..kggcckkkkkccgk...',
    '...kkcccccccckk....',
    '..kVVVVyyyyVVVVk...',
    '.kVVVVVyyyyVVVVVk..',
    '.kVVvvVVyyVVvvVVk..',
    '.kVVvvVVyyVVvvVVk..',
    '.kVVVVVVyyVVVVVVk..',
    '..kVVVVVyyVVVVVk...',
    '..kVVVVVVVVVVVVk...',
    '...kkkkkkkkkkkk....',
  ], BRAMBLE_PAL, 2);

  // === CINDERBELL (Lantern-Keeper Overworld Sprite) ===
  const CIND_PAL = {
    'k': '#140c1c',
    'w': '#f5f0e8',
    'r': '#a8364e',
    'R': '#d95b72',
    'b': '#3b4a78',
    'B': '#5a72b0',
    'y': '#ffd25a',
    'g': '#88e8ff',
    'o': '#c88038',
  };
  const cinderbellSprite = makePixelCanvas([
    '....kkkkkkkkkkk....',
    '...kbbbbbbbbbbbk...',
    '..kbbkookykoookbk..',
    '..kbbkggkfkggkbbk..'.replace('f','o'),
    '..kbbkwwwwwwwkbbk..',
    '..kbbkwkwkwkwkbbk..',
    '...kkwwwoowwwwkk...',
    '..kRRRRRRRRRRRRRk..',
    '.kRRrrrrrrrrrrRRk..',
    '.krrkbbbbbbbbkrrk..',
    '.krrkbbBbbBbbkrrky.',
    '..kkkbbBbbBbbkkkyyk',
    '....kbbbbbbbbk..kyk',
    '....kbbbbbbbbk..kkk',
    '....kbbBbbBbbk.....',
    '....kbbk..kbbk.....',
    '....kook..kook.....',
    '....kkkk..kkkk.....',
  ], CIND_PAL, 2);

  // === ARCHIVIST VEYL (Imposing Tall Horned Royal Chronicler Overworld Sprite!) ===
  const VEYL_PAL = {
    'k': '#0a0612',
    'h': '#e8dff5',
    'H': '#b8a8d8',
    'c': '#2e1a4a',
    'C': '#533080',
    'p': '#c84bff',
    'y': '#f0c451',
    'w': '#ffffff',
  };
  const veylSprite = makePixelCanvas([
    '..kk...........kk..',
    '.khhk...kkk...khhk.',
    '.khHk.kkccckk.kHhk.',
    '..khhkcccccccchhk..',
    '...kkccccccccckk...',
    '...kcccchhhcccck...',
    '..kccchhkwkhhccck..',
    '..kccchhhhhhhccck..',
    '..kccccchhhccccck..',
    '...kcccyyyyyccck...',
    '..kcccCyyyyyCccck..',
    '.kcccCcccycccCccck.',
    '.kccCccccyccccCcck.',
    '.kccCcccpwpcccCcck.',
    '.kccCccccyccccCcck.',
    '.kccCccccyccccCcck.',
    '.kccCccccyccccCcck.',
    '.kccCccccyccccCcck.',
    '.kccCccccyccccCcck.',
    '.kccCccccyccccCcck.',
    '.kcccCcccycccCccck.',
    '.kccccCccyccCcccck.',
    '.kcccccyyyyyccccck.',
    '.kccccccccccccccck.',
    '..kkkkkkkkkkkkkkk..',
  ], VEYL_PAL, 3);

  // === PERCY PIXEL DIALOGUE PORTRAIT (Drawn crisp monochrome B&W to match our generated portraits!) ===
  const PORT_PAL = { 'k': '#000000', 'w': '#ffffff', 'g': '#aaaaaa' };
  const percyPortrait = makePixelCanvas([
    '........................',
    '........wwwwwwww........',
    '......wwwwwwwwwwww......',
    '.....wwkkkkkkkkkkww.....',
    '....wwkggkkkkkkggkww....',
    '...wwkkkkkkkkkkkkkkww...',
    '...wwkkkwwwwwwwwkkkww...',
    '...wwkkwkkkkkkkkwkkww...',
    '...wwkwwkwwkkwwkwwkww...',
    '...wwkwwkwkwwkwkwwkww...',
    '...wwkwwkwwkkwwkwwkww...',
    '....wwkwkkkkkkkkwkww....',
    '....wwkkwkkkkkkwkkww....',
    '.....wwkkwwkkwwkkww.....',
    '......wwwkkkkkkwww......',
    '......wwkwwwwwwkww......',
    '....wwwkkkkkkkkkwww.....',
    '...wwkkwwwwwwwwwwkww....',
    '..wwkkkkkkkkkkkkkkkkww..',
    '..wwkwwwwwwwwwwwwwwkww..',
    '..wwkkkkkkkkkkkkkkkkww..',
    '..wwkwwwwwwwwwwwwwwkww..',
    '........................',
    '........................',
  ], PORT_PAL, 4);

  // === SAVE STAR (Iconic Undertale 4-point Yellow Sparkle Star!) ===
  function drawSaveStar(ctx, x, y, t) {
    const pulse = Math.sin(t * 5.2);
    const rOuter = 13 + pulse * 2.5;
    const rInner = 4 + pulse * 0.8;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.fillStyle = pulse > 0 ? '#ffff33' : '#ffd500';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const r = i % 2 === 0 ? rOuter : rInner;
      const px = Math.cos(ang) * r;
      const py = Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-2, -2, 4, 4);
    ctx.restore();
  }

  // === VIOLET LANTERN PEDESTAL (for Lantern Puzzle) ===
  function drawLantern(ctx, x, y, lit, t) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    // Stone pedestal
    ctx.fillStyle = '#1c1226';
    ctx.fillRect(-16, -6, 32, 26);
    ctx.fillStyle = '#624080';
    ctx.fillRect(-14, -4, 28, 22);
    ctx.fillStyle = '#8b62b0';
    ctx.fillRect(-14, -4, 28, 5);
    // Lantern frame
    ctx.fillStyle = '#241830';
    ctx.fillRect(-10, -24, 20, 20);
    ctx.fillStyle = lit ? '#d866ff' : '#322444';
    ctx.fillRect(-7, -21, 14, 14);
    if (lit) {
      const flk = Math.sin(t * 10 + x) * 2;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-3, -17 + flk * 0.3, 6, 7);
      ctx.globalAlpha = 0.25 + 0.08 * Math.sin(t * 6);
      ctx.fillStyle = '#c84bff';
      ctx.beginPath();
      ctx.arc(0, -14, 26, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // === SPIKE BARRIER (Drops when puzzle solved) ===
  function drawSpikes(ctx, x, y, w, open) {
    ctx.save();
    for (let sx = x; sx < x + w; sx += 16) {
      if (open) {
        ctx.fillStyle = '#2a1c38';
        ctx.fillRect(sx + 3, y + 6, 10, 6);
      } else {
        ctx.fillStyle = '#1a0f24';
        ctx.fillRect(sx + 1, y - 4, 14, 18);
        ctx.fillStyle = '#c8b8d8';
        ctx.fillRect(sx + 6, y - 8, 4, 16);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(sx + 7, y - 8, 2, 10);
      }
    }
    ctx.restore();
  }

  // === ECHO FLOWER (Glowing Cyan Waterfall Blossom) ===
  function drawEchoFlower(ctx, x, y, t) {
    const glow = 0.5 + 0.5 * Math.sin(t * 3.5 + x * 0.1);
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.fillStyle = '#164d68';
    ctx.fillRect(-2, -6, 4, 14);
    ctx.fillStyle = '#2ee6ff';
    ctx.fillRect(-8, -14, 16, 10);
    ctx.fillStyle = glow > 0.5 ? '#b8f8ff' : '#58eeff';
    ctx.fillRect(-5, -16, 10, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-2, -11, 4, 3);
    ctx.restore();
  }

  return {
    heart16,
    heart20,
    heartLeft,
    heartRight,
    percyFrames,
    npcSprites: {
      vesper: vesperSprite,
      patch: patchSprite,
      bramble: brambleSprite,
      cinderbell: cinderbellSprite,
      veyl: veylSprite,
    },
    percyPortrait,
    drawSaveStar,
    drawLantern,
    drawSpikes,
    drawEchoFlower,
  };
})();
