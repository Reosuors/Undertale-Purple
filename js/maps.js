// 12 Interconnected Playable Rooms across 3 Chapters (16x12 grid, 40x40 tiles = 640x480)
// Tile legend:
// '#' = wall, '.' = floor, '=' = carpet/bridge, '~' = water/abyss (blocks), 'B' = bookshelf/crystal pillar,
// 'P' = violet petal bed, 'D' = locked door (opens via flag), 'G' = glowing window/altar

export const TILE = 40;
export const COLS = 16;
export const ROWS = 12;

export const THEMES = {
  archive: {
    wall: '#1E1433', wallTop: '#332257', floor: '#130D21', floorAlt: '#171029',
    carpet: '#4B1F7A', carpetTrim: '#9B4CE8', accent: '#C84BFF', music: 'archive',
    particle: 'rgba(200, 120, 255, 0.55)',
  },
  grotto: {
    wall: '#101D33', wallTop: '#1D375E', floor: '#0B1324', floorAlt: '#0E192E',
    carpet: '#274E75', carpetTrim: '#6CE5FF', accent: '#6CE5FF', music: 'grotto',
    particle: 'rgba(110, 230, 255, 0.55)',
  },
  sanctum: {
    wall: '#1A0C24', wallTop: '#38184D', floor: '#0C0612', floorAlt: '#12091C',
    carpet: '#5A1B75', carpetTrim: '#FFD966', accent: '#FFD966', music: 'sanctum',
    particle: 'rgba(255, 224, 120, 0.55)',
  },
};

export const ROOMS = {
  // ==================== CHAPTER 1: WHISPERING ARCHIVE ====================
  ch1_garden: {
    id: 'ch1_garden', chapter: 1, theme: 'archive',
    name: { en: 'Fallen Ink-Garden', ar: 'حديقة الحبر الساقط' },
    grid: [
      '################',
      '#BB..GGGGGG..BB#',
      '#B............B#',
      '#...PPP........#',
      '#..PPPPP.......#',
      '#..PPPPP=======.',
      '#..PPPPP=======.',
      '#...PPP........#',
      '#B............B#',
      '#BB..........BB#',
      '################',
      '################',
    ],
    exits: [
      { x: 15, y: 5, to: 'ch1_hall', spawnX: 1.5, spawnY: 5.5 },
      { x: 15, y: 6, to: 'ch1_hall', spawnX: 1.5, spawnY: 6.5 },
    ],
    objects: [
      { id: 'vesper_1', type: 'npc', sprite: 'vesper', x: 10.5, y: 5.8,
        onInteract: { kind: 'vesper_first' } },
      { id: 'tablet_garden', type: 'tablet', x: 7.5, y: 2.3,
        dialogue: 'ch1_tablet_1', notebook: 'page1' },
    ],
  },

  ch1_hall: {
    id: 'ch1_hall', chapter: 1, theme: 'archive',
    name: { en: 'Archive Entry Hall', ar: 'قاعة الأرشيف الكبرى' },
    grid: [
      '################',
      '#BBBB..GG..BBBB#',
      '#B............B#',
      '#..BB......BB..#',
      '#..............#',
      '.==============.',
      '.==============.',
      '#..............#',
      '#..BB......BB..#',
      '#B............B#',
      '################',
      '################',
    ],
    exits: [
      { x: 0, y: 5, to: 'ch1_garden', spawnX: 13.8, spawnY: 5.5 },
      { x: 0, y: 6, to: 'ch1_garden', spawnX: 13.8, spawnY: 6.5 },
      { x: 15, y: 5, to: 'ch1_puzzle', spawnX: 1.5, spawnY: 5.5 },
      { x: 15, y: 6, to: 'ch1_puzzle', spawnX: 1.5, spawnY: 6.5 },
    ],
    objects: [
      { id: 'save_1', type: 'save', x: 4.5, y: 3.5,
        flavor: { en: '* Quiet bookshelves stretch into the dark.\n* Reading every spine fills you with PERSEVERANCE.', ar: '* رفوف الكتب الهادئة تمتد في العتمة.\n* قراءة عناوينها تملؤكِ بالمثابرة.' } },
      { id: 'enc_inkwisp', type: 'enemy_wander', enemyId: 'inkwisp', flag: 'done_inkwisp', x: 11.0, y: 5.8 },
    ],
  },

  ch1_puzzle: {
    id: 'ch1_puzzle', chapter: 1, theme: 'archive',
    name: { en: 'Lantern Puzzle Room', ar: 'غرفة لغز الفوانيس' },
    grid: [
      '#######DD#######',
      '#BB...====...BB#',
      '#..............#',
      '#..............#',
      '#..............#',
      '.========......#',
      '.========......#',
      '#..............#',
      '#..............#',
      '#BB..........BB#',
      '################',
      '################',
    ],
    doorFlag: 'ch1_lantern_solved',
    exits: [
      { x: 0, y: 5, to: 'ch1_hall', spawnX: 13.8, spawnY: 5.5 },
      { x: 0, y: 6, to: 'ch1_hall', spawnX: 13.8, spawnY: 6.5 },
      { x: 7, y: 0, to: 'ch1_study', spawnX: 7.5, spawnY: 9.2, requireFlag: 'ch1_lantern_solved' },
      { x: 8, y: 0, to: 'ch1_study', spawnX: 8.5, spawnY: 9.2, requireFlag: 'ch1_lantern_solved' },
    ],
    objects: [
      { id: 'puzzle_clue', type: 'tablet', x: 5.5, y: 2.3, dialogue: 'ch1_puzzle_clue' },
      { id: 'lantern_0', type: 'lantern', order: 0, color: '#C84BFF', label: { en: 'Violet', ar: 'بنفسجي' }, x: 5.0, y: 5.5 },
      { id: 'lantern_1', type: 'lantern', order: 1, color: '#FFD966', label: { en: 'Gold', ar: 'ذهبي' }, x: 8.5, y: 5.5 },
      { id: 'lantern_2', type: 'lantern', order: 2, color: '#6CE5FF', label: { en: 'Cyan', ar: 'أزرق' }, x: 12.0, y: 5.5 },
    ],
  },

  ch1_study: {
    id: 'ch1_study', chapter: 1, theme: 'archive',
    name: { en: "Vesper's Study", ar: 'مكتب فيسبر' },
    grid: [
      '################',
      '#BBBB..GG..BBBB#',
      '#B............B#',
      '#..............#',
      '#..............#',
      '#.......=======.',
      '#.......=======.',
      '#......==......#',
      '#......==......#',
      '#BB....==....BB#',
      '#######..#######',
      '################',
    ],
    exits: [
      { x: 7, y: 10, to: 'ch1_puzzle', spawnX: 7.5, spawnY: 1.8 },
      { x: 8, y: 10, to: 'ch1_puzzle', spawnX: 8.5, spawnY: 1.8 },
      { x: 15, y: 5, to: 'ch1_gate', spawnX: 1.5, spawnY: 5.5 },
      { x: 15, y: 6, to: 'ch1_gate', spawnX: 1.5, spawnY: 6.5 },
    ],
    objects: [
      { id: 'vesper_study', type: 'npc', sprite: 'vesper', x: 6.5, y: 4.0, onInteract: { kind: 'vesper_study' } },
      { id: 'save_2', type: 'save', x: 11.5, y: 3.5,
        flavor: { en: '* The aroma of Violet Tea warms your cracked glasses.\n* You feel ready for what waits at the Gate.', ar: '* رائحة الشاي البنفسجي تدفئ نظارتك المتشققة.\n* تشعرين بالاستعداد لما ينتظر عند البوابة.' } },
    ],
  },

  ch1_gate: {
    id: 'ch1_gate', chapter: 1, theme: 'archive',
    name: { en: 'The Archive Gate', ar: 'بوابة الأرشيف' },
    grid: [
      '################',
      '#BB..GGGGGG..BB#',
      '#..............#',
      '#..............#',
      '#..............#',
      '.==============D',
      '.==============D',
      '#..............#',
      '#..............#',
      '#BB..........BB#',
      '################',
      '################',
    ],
    doorFlag: 'boss_quillshade_done',
    exits: [
      { x: 0, y: 5, to: 'ch1_study', spawnX: 13.8, spawnY: 5.5 },
      { x: 0, y: 6, to: 'ch1_study', spawnX: 13.8, spawnY: 6.5 },
      { x: 15, y: 5, to: 'ch2_bridge', spawnX: 1.5, spawnY: 5.5, requireFlag: 'boss_quillshade_done' },
      { x: 15, y: 6, to: 'ch2_bridge', spawnX: 1.5, spawnY: 6.5, requireFlag: 'boss_quillshade_done' },
    ],
    objects: [
      { id: 'boss_quillshade', type: 'boss_npc', sprite: 'quillshade', enemyId: 'quillshade',
        flag: 'boss_quillshade_done', preDialogue: 'quillshade_pre',
        afterSpare: 'quillshade_after_spare', afterKill: 'quillshade_after_kill',
        x: 11.0, y: 5.8 },
    ],
  },

  // ==================== CHAPTER 2: CRYSTAL GROTTO ====================
  ch2_bridge: {
    id: 'ch2_bridge', chapter: 2, theme: 'grotto',
    name: { en: 'Crystal Grotto Bridge', ar: 'جسر مغارة الكريستال' },
    grid: [
      '################',
      '#~~BBBBBBBBBB~~#',
      '#~~~~~~~~~~~~~~#',
      '#~~..........~~#',
      '#~~..........~~#',
      '.==============.',
      '.==============.',
      '#~~..........~~#',
      '#~~..........~~#',
      '#~~~~~~~~~~~~~~#',
      '################',
      '################',
    ],
    exits: [
      { x: 0, y: 5, to: 'ch1_gate', spawnX: 13.8, spawnY: 5.5 },
      { x: 0, y: 6, to: 'ch1_gate', spawnX: 13.8, spawnY: 6.5 },
      { x: 15, y: 5, to: 'ch2_echo', spawnX: 1.5, spawnY: 5.5 },
      { x: 15, y: 6, to: 'ch2_echo', spawnX: 1.5, spawnY: 6.5 },
    ],
    objects: [
      { id: 'enc_glimmoth', type: 'enemy_wander', enemyId: 'glimmoth', flag: 'done_glimmoth', x: 9.5, y: 5.8 },
    ],
  },

  ch2_echo: {
    id: 'ch2_echo', chapter: 2, theme: 'grotto',
    name: { en: 'Echo-Flower Corridor', ar: 'ممر أزهار الصدى' },
    grid: [
      '################',
      '#BB..GGGGGG..BB#',
      '#..............#',
      '#..............#',
      '#..............#',
      '.==============D',
      '.==============D',
      '#..............#',
      '#..............#',
      '#BB..........BB#',
      '################',
      '################',
    ],
    doorFlag: 'ch2_crystals_solved',
    exits: [
      { x: 0, y: 5, to: 'ch2_bridge', spawnX: 13.8, spawnY: 5.5 },
      { x: 0, y: 6, to: 'ch2_bridge', spawnX: 13.8, spawnY: 6.5 },
      { x: 15, y: 5, to: 'ch2_shop', spawnX: 1.5, spawnY: 5.5, requireFlag: 'ch2_crystals_solved' },
      { x: 15, y: 6, to: 'ch2_shop', spawnX: 1.5, spawnY: 6.5, requireFlag: 'ch2_crystals_solved' },
    ],
    objects: [
      { id: 'echo_1', type: 'echo_flower', x: 4.5, y: 3.0, dialogue: 'echo_flower_1', notebook: 'page3' },
      { id: 'echo_2', type: 'echo_flower', x: 11.5, y: 8.3, dialogue: 'echo_flower_2' },
      { id: 'crystal_sw_0', type: 'crystal_switch', idx: 0, x: 4.0, y: 8.2 },
      { id: 'crystal_sw_1', type: 'crystal_switch', idx: 1, x: 8.0, y: 2.8 },
      { id: 'crystal_sw_2', type: 'crystal_switch', idx: 2, x: 12.2, y: 3.2 },
      { id: 'enc_chime', type: 'enemy_wander', enemyId: 'chime_knight', flag: 'done_chime', x: 8.5, y: 6.0 },
    ],
  },

  ch2_shop: {
    id: 'ch2_shop', chapter: 2, theme: 'grotto',
    name: { en: "Bramble's Lantern Shop", ar: 'متجر فوانيس برامبل' },
    grid: [
      '################',
      '#BBBB..GG..BBBB#',
      '#..............#',
      '#..............#',
      '#..............#',
      '.==============.',
      '.==============.',
      '#..............#',
      '#..............#',
      '#BB..........BB#',
      '################',
      '################',
    ],
    exits: [
      { x: 0, y: 5, to: 'ch2_echo', spawnX: 13.8, spawnY: 5.5 },
      { x: 0, y: 6, to: 'ch2_echo', spawnX: 13.8, spawnY: 6.5 },
      { x: 15, y: 5, to: 'ch2_gate', spawnX: 1.5, spawnY: 5.5 },
      { x: 15, y: 6, to: 'ch2_gate', spawnX: 1.5, spawnY: 6.5 },
    ],
    objects: [
      { id: 'bramble_shop', type: 'npc', sprite: 'bramble', x: 7.8, y: 3.4, onInteract: { kind: 'shop' } },
      { id: 'save_3', type: 'save', x: 12.2, y: 3.5,
        flavor: { en: '* Glowing lanterns sway gently over Bramble\'s counter.\n* Knowing kindness thrives down here fills you with PERSEVERANCE.', ar: '* تتأرجح الفوانيس المضيئة فوق متجر برامبل.\n* معرفة أن اللطف ما زال حياً هنا تملؤكِ بالمثابرة.' } },
    ],
  },

  ch2_gate: {
    id: 'ch2_gate', chapter: 2, theme: 'grotto',
    name: { en: 'Clockwork Gate', ar: 'البوابة الميكانيكية' },
    grid: [
      '################',
      '#BB..GGGGGG..BB#',
      '#..............#',
      '#..............#',
      '#..............#',
      '.==============D',
      '.==============D',
      '#..............#',
      '#..............#',
      '#BB..........BB#',
      '################',
      '################',
    ],
    doorFlag: 'boss_cinderbell_done',
    exits: [
      { x: 0, y: 5, to: 'ch2_shop', spawnX: 13.8, spawnY: 5.5 },
      { x: 0, y: 6, to: 'ch2_shop', spawnX: 13.8, spawnY: 6.5 },
      { x: 15, y: 5, to: 'ch3_hall', spawnX: 1.5, spawnY: 5.5, requireFlag: 'boss_cinderbell_done' },
      { x: 15, y: 6, to: 'ch3_hall', spawnX: 1.5, spawnY: 6.5, requireFlag: 'boss_cinderbell_done' },
    ],
    objects: [
      { id: 'boss_cinderbell', type: 'boss_npc', sprite: 'cinderbell', enemyId: 'cinderbell',
        flag: 'boss_cinderbell_done', preDialogue: 'cinderbell_pre',
        afterSpare: 'cinderbell_after_spare', afterKill: 'cinderbell_after_kill',
        x: 10.8, y: 5.8 },
    ],
  },

  // ==================== CHAPTER 3: OBSIDIAN SANCTUM ====================
  ch3_hall: {
    id: 'ch3_hall', chapter: 3, theme: 'sanctum',
    name: { en: 'Hall of Unwritten Pages', ar: 'قاعة الصفحات غير المكتوبة' },
    grid: [
      '################',
      '#BB.GG.GG.GG.BB#',
      '#..............#',
      '#..............#',
      '#..............#',
      '.==============.',
      '.==============.',
      '#..............#',
      '#..............#',
      '#BB..........BB#',
      '################',
      '################',
    ],
    exits: [
      { x: 0, y: 5, to: 'ch2_gate', spawnX: 13.8, spawnY: 5.5 },
      { x: 0, y: 6, to: 'ch2_gate', spawnX: 13.8, spawnY: 6.5 },
      { x: 15, y: 5, to: 'ch3_balcony', spawnX: 1.5, spawnY: 5.5 },
      { x: 15, y: 6, to: 'ch3_balcony', spawnX: 1.5, spawnY: 6.5 },
    ],
    objects: [
      { id: 'tablet_3_1', type: 'tablet', x: 5.5, y: 3.0, dialogue: 'ch3_tablet_1', notebook: 'page4' },
      { id: 'tablet_3_2', type: 'tablet', x: 10.5, y: 3.0, dialogue: 'ch3_tablet_2' },
      { id: 'save_4', type: 'save', x: 8.0, y: 8.2,
        flavor: { en: '* Golden light pours through stained violet glass.\n* The final page awaits. You are filled with PERSEVERANCE.', ar: '* ينسكب الضوء الذهبي عبر الزجاج البنفسجي الملوّن.\n* الصفحة الأخيرة تنتظر. تمتلئين بالمثابرة.' } },
    ],
  },

  ch3_balcony: {
    id: 'ch3_balcony', chapter: 3, theme: 'sanctum',
    name: { en: 'Judgment Balcony', ar: 'شرفة الحكم' },
    grid: [
      '################',
      '#GGGGGGGGGGGGGG#',
      '#..............#',
      '#..BB......BB..#',
      '#..............#',
      '.==============.',
      '.==============.',
      '#..............#',
      '#..BB......BB..#',
      '#..............#',
      '################',
      '################',
    ],
    exits: [
      { x: 0, y: 5, to: 'ch3_hall', spawnX: 13.8, spawnY: 5.5 },
      { x: 0, y: 6, to: 'ch3_hall', spawnX: 13.8, spawnY: 6.5 },
      { x: 15, y: 5, to: 'ch3_core', spawnX: 1.5, spawnY: 5.5 },
      { x: 15, y: 6, to: 'ch3_core', spawnX: 1.5, spawnY: 6.5 },
    ],
    objects: [
      { id: 'vesper_final', type: 'npc', sprite: 'vesper', x: 8.0, y: 4.4, onInteract: { kind: 'vesper_balcony' } },
    ],
  },

  ch3_core: {
    id: 'ch3_core', chapter: 3, theme: 'sanctum',
    name: { en: 'The Sanctum Core', ar: 'قلب الحرم' },
    grid: [
      '################',
      '#BB.GGGGGGGG.BB#',
      '#..............#',
      '#..............#',
      '#..............#',
      '.============..#',
      '.============..#',
      '#..............#',
      '#..............#',
      '#BB..........BB#',
      '################',
      '################',
    ],
    exits: [
      { x: 0, y: 5, to: 'ch3_balcony', spawnX: 13.8, spawnY: 5.5 },
      { x: 0, y: 6, to: 'ch3_balcony', spawnX: 13.8, spawnY: 6.5 },
    ],
    objects: [
      { id: 'boss_veyl', type: 'boss_npc', sprite: 'veyl', enemyId: 'veyl',
        flag: 'boss_veyl_done', x: 11.2, y: 5.8 },
    ],
  },
};

export function isTileSolid(room, col, row, flags) {
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return true;
  const ch = room.grid[row][col];
  if (ch === '#' || ch === 'B' || ch === '~' || ch === 'G') return true;
  if (ch === 'D') {
    return !(room.doorFlag && flags[room.doorFlag]);
  }
  return false;
}
