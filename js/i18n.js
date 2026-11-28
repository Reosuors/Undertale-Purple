// Bilingual localization (Arabic & English) for UNDERTALE: PURPLE
export const I18N = {
  en: {
    gameTitle: 'UNDERTALE: PURPLE',
    subtitle: 'THE STORY OF PERSEVERANCE',
    newGame: 'NEW GAME',
    continueGame: 'CONTINUE',
    chapterSelect: 'CHAPTERS',
    langLabel: 'اللغة: العربية',
    langShort: 'عربي',
    pressStart: 'Press Z / Enter or Tap',
    controlsHint: 'ARROWS / WASD: Move   •   Z / ENTER: Confirm   •   X / SHIFT: Cancel   •   C: Menu',
    touchToggleOn: 'Touch Pad: ON',
    touchToggleOff: 'Touch Pad: OFF',
    mute: 'SFX ON',
    muted: 'MUTED',
    back: 'BACK',
    confirm: 'CONFIRM',
    yes: 'YES',
    no: 'NO',
    // Chapters
    ch1Name: 'Ch. 1 — Whispering Archive',
    ch2Name: 'Ch. 2 — Crystal Grotto',
    ch3Name: 'Ch. 3 — Obsidian Sanctum',
    chSelectTitle: 'SELECT CHAPTER',
    chSelectNote: 'Play from Chapter 1 for full story & endings, or jump in:',
    // Menu
    menuItem: 'ITEM',
    menuStat: 'STAT',
    menuNotebook: 'NOTEBOOK',
    menuLang: 'LANGUAGE',
    menuAudio: 'SOUND',
    menuTitle: 'TITLE SCREEN',
    menuEmpty: '* Your pockets are empty.',
    menuUsed: (item, heal) => heal > 0 ? `* You used ${item}. Recovered ${heal} HP!` : `* Equipped ${item}!`,
    menuStatsTitle: 'SOUL OF PERSEVERANCE',
    weapon: 'WEAPON',
    armor: 'ARMOR',
    gold: 'GOLD',
    route: 'PATH',
    sparedCount: 'SPARED',
    defeatedCount: 'DEFEATED',
    routePacifist: 'Perseverance (Merciful)',
    routeNeutral: 'Unwritten (Neutral)',
    routeGenocide: 'Shattered Ink (Ruthless)',
    notebookTitle: "PERCY'S TORN NOTEBOOK",
    notebookEmpty: '* No entries written yet. Inspect tablets & flowers.',
    // Save Modal
    saveTitle: 'SAVE POINT',
    saveBtn: 'SAVE',
    returnBtn: 'RETURN',
    fileSaved: '* File saved.',
    hpRestored: '* HP fully restored.',
    // Battle
    fight: 'FIGHT',
    act: 'ACT',
    item: 'ITEM',
    mercy: 'MERCY',
    spare: 'Spare',
    flee: 'Flee',
    fleeSuccess: '* Escaped along the violet threads...',
    fleeFail: '* The threads bind you here. You cannot flee!',
    criticalHit: 'CRITICAL!',
    miss: 'MISS',
    youWon: (xp, g) => `* YOU WON!\n* You earned ${xp} EXP and ${g} GOLD.`,
    youSpared: (name, g) => `* YOU WON!\n* ${name} was spared. Earned ${g} GOLD!`,
    lvUp: '* Your LV increased! Max HP rose.',
    blueHint: '* CYAN WAVE: Stay still to pass unharmed!',
    purpleHint: '* UP / DOWN: Switch threads   •   LEFT / RIGHT: Glide',
    phase2Alert: '* FOUR THREADS RESONATE! Perseverance surges!',
    // Shop
    shopTitle: "BRAMBLE'S LANTERN SHOP",
    shopBuy: 'BUY',
    shopTalk: 'TALK',
    shopRest: 'REST (FREE)',
    shopExit: 'EXIT',
    shopBought: (n) => `* Thank kindly! Bought ${n}.`,
    shopNoGold: "* Oh dear, not enough Gold for that!",
    shopFull: "* Your pockets are full! Use an item first.",
    shopRested: "* You nap beside Bramble's warm lantern. HP fully restored!",
    shopGreet: "* Welcome, little scholar! Tea, biscuits, or fine tools?",
    // Game Over
    gameOverTitle: 'GAME OVER',
    gameOverQuote: 'Percy! Do not let your story be erased.\nStay perseverant...',
    retryBattle: 'RETRY BATTLE',
    loadSave: 'LOAD LAST SAVE',
    // Endings
    endingPacifistTitle: 'TRUE ENDING — THE PAGE REMEMBERED',
    endingNeutralTitle: 'NEUTRAL ENDING — AN UNFINISHED PAGE',
    endingGenocideTitle: 'DARK ENDING — SHATTERED INK',
    playAgain: 'RETURN TO TITLE',
    creditsMade: 'UNDERTALE: PURPLE — Fan Tribute crafted with Perseverance',
  },
  ar: {
    gameTitle: 'أندرتيل: الروح البنفسجية',
    subtitle: 'قصة روح المثابرة',
    newGame: 'لعبة جديدة',
    continueGame: 'متابعة الحفظ',
    chapterSelect: 'الفصول',
    langLabel: 'Language: English',
    langShort: 'EN',
    pressStart: 'اضغط Z أو المس للبدء',
    controlsHint: 'الأسهم / WASD: حركة   •   Z / Enter: تأكيد   •   X: رجوع   •   C: القائمة',
    touchToggleOn: 'أزرار اللمس: مفعّلة',
    touchToggleOff: 'أزرار اللمس: مخفية',
    mute: 'الصوت: يعمل',
    muted: 'الصوت: صامت',
    back: 'رجوع',
    confirm: 'تأكيد',
    yes: 'نعم',
    no: 'لا',
    // Chapters
    ch1Name: 'الفصل ١ — أرشيف الهمس',
    ch2Name: 'الفصل ٢ — مغارة الكريستال',
    ch3Name: 'الفصل ٣ — حرم الأوبسيديان',
    chSelectTitle: 'اختيار الفصل',
    chSelectNote: 'يُنصح بالبدء من الفصل ١ للقصة الكاملة والنهايات:',
    // Menu
    menuItem: 'الحقيبة',
    menuStat: 'الحالة',
    menuNotebook: 'الدفتر',
    menuLang: 'اللغة',
    menuAudio: 'الصوت',
    menuTitle: 'القائمة الرئيسية',
    menuEmpty: '* حقيبتك فارغة حالياً.',
    menuUsed: (item, heal) => heal > 0 ? `* استخدمت ${item}. استعدت ${heal} نقطة حياة!` : `* تم تجهيز ${item}!`,
    menuStatsTitle: 'روح المثابرة',
    weapon: 'الأداة',
    armor: 'الدرع',
    gold: 'الذهب',
    route: 'المسار',
    sparedCount: 'الرحمة',
    defeatedCount: 'الهزائم',
    routePacifist: 'المثابرة الحقيقية (رحمة)',
    routeNeutral: 'صفحة مفتوحة (محايد)',
    routeGenocide: 'الحبر المحطّم (قوة)',
    notebookTitle: 'دفتر بيرسي الممزق',
    notebookEmpty: '* لم تُكتب ملاحظات بعد. تفحّص الألواح والأزهار.',
    // Save Modal
    saveTitle: 'نجمة الحفظ',
    saveBtn: 'حفظ التقدم',
    returnBtn: 'عودة',
    fileSaved: '* تم حفظ التقدم بنجاح.',
    hpRestored: '* تم استعادة كامل الحياة.',
    // Battle
    fight: 'قتال',
    act: 'تصرف',
    item: 'حقيبة',
    mercy: 'رحمة',
    spare: 'عفو',
    flee: 'هروب',
    fleeSuccess: '* هربتِ بخفة على الخيوط البنفسجية...',
    fleeFail: '* الخيوط تشدّك للمواجهة. لا يمكنك الهروب!',
    criticalHit: 'ضربة حرجة!',
    miss: 'إخفاق',
    youWon: (xp, g) => `* انتصرتِ!\n* حصلتِ على ${xp} خبرة و ${g} ذهب.`,
    youSpared: (name, g) => `* انتهى القتال بسلام!\n* عفوتِ عن ${name} وحصلتِ على ${g} ذهب!`,
    lvUp: '* ارتفع مستواك! زادت نقاط حياتك القصوى.',
    blueHint: '* موجة زرقاء: اثبتي مكانك لتعبر دون أذى!',
    purpleHint: '* فوق/تحت: تبديل الخط   •   يمين/يسار: حركة',
    phase2Alert: '* أربعة خيوط تتوهج! طاقة المثابرة تشتعل!',
    // Shop
    shopTitle: 'متجر فوانيس برامبل',
    shopBuy: 'شراء',
    shopTalk: 'حديث',
    shopRest: 'استراحة (مجاناً)',
    shopExit: 'خروج',
    shopBought: (n) => `* شكراً يا صغيرة! اشتريتِ ${n}.`,
    shopNoGold: '* عذراً، لا تملكين ذهباً كافياً لهذا!',
    shopFull: '* حقيبتك ممتلئة! استخدمي غرضاً أولاً.',
    shopRested: '* استرحتِ قرب فانوس برامبل الدافئ. عادت حياتك كاملة!',
    shopGreet: '* أهلاً بالباحثة الصغيرة! شاي بنفسجي أم أدوات جديدة؟',
    // Game Over
    gameOverTitle: 'انتهت الجولة',
    gameOverQuote: 'بيرسي! لا تدعي قصتكِ تُمحى.\nحافظي على مثابرتكِ...',
    retryBattle: 'إعادة المواجهة',
    loadSave: 'العودة لآخر حفظ',
    // Endings
    endingPacifistTitle: 'النهاية الحقيقية — الصفحة التي لم تُمحَ',
    endingNeutralTitle: 'النهاية المحايدة — صفحة غير مكتملة',
    endingGenocideTitle: 'النهاية المظلمة — الحبر المحطّم',
    playAgain: 'العودة للقائمة الرئيسية',
    creditsMade: 'أندرتيل: الروح البنفسجية — لعبة فانز صُنعت بكل شغف ومثابرة',
  }
};

export const ITEMS = {
  violet_tea: {
    id: 'violet_tea',
    name: { en: 'Violet Tea', ar: 'شاي بنفسجي' },
    desc: { en: 'Warm archive tea. Heals 12 HP.', ar: 'شاي دافئ من الأرشيف. يشفي 12 حياة.' },
    heal: 12,
    price: 15,
    type: 'heal',
  },
  starlight_biscuit: {
    id: 'starlight_biscuit',
    name: { en: 'Starlight Biscuit', ar: 'بسكويت النجوم' },
    desc: { en: 'Crunchy crystal treat. Heals 16 HP.', ar: 'بسكويت مقرمش مضيء. يشفي 16 حياة.' },
    heal: 16,
    price: 25,
    type: 'heal',
  },
  notebook_page: {
    id: 'notebook_page',
    name: { en: 'Notebook Page', ar: 'ورقة من الدفتر' },
    desc: { en: 'A soothing memory. Heals 22 HP.', ar: 'ذكرى مطمئنة. تشفي 22 حياة.' },
    heal: 22,
    price: 38,
    type: 'heal',
  },
  ink_drop: {
    id: 'ink_drop',
    name: { en: 'Luminous Ink', ar: 'قطرة حبر مضيء' },
    desc: { en: 'Pure perseverance elixir. Full HP!', ar: 'إكسير المثابرة النقي. شفاء كامل!' },
    heal: 99,
    price: 55,
    type: 'heal',
  },
  polished_glasses: {
    id: 'polished_glasses',
    name: { en: 'Polished Glasses', ar: 'نظارات مصقولة' },
    desc: { en: 'Armor (+4 DEF, longer shield).', ar: 'درع (+4 دفاع وحماية أطول).' },
    def: 4,
    price: 45,
    type: 'armor',
  },
  gilded_nib: {
    id: 'gilded_nib',
    name: { en: 'Gilded Nib', ar: 'ريشة مذهّبة' },
    desc: { en: 'Weapon (+5 ATK, crisp focus).', ar: 'سلاح (+5 هجوم ودقة أعلى).' },
    atk: 5,
    price: 50,
    type: 'weapon',
  },
};

export function getLang() {
  return window.__UTP_LANG || 'ar';
}

export function setLang(l) {
  window.__UTP_LANG = (l === 'en' ? 'en' : 'ar');
  try { localStorage.setItem('utp_lang', window.__UTP_LANG); } catch {}
}

export function t(key, ...args) {
  const lang = getLang();
  const val = (I18N[lang] && I18N[lang][key] !== undefined) ? I18N[lang][key] : I18N.en[key];
  return typeof val === 'function' ? val(...args) : val;
}

export function loc(obj) {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  const lang = getLang();
  return obj[lang] !== undefined ? obj[lang] : (obj.en || '');
}

// Helper: clean word-wrap supporting both Arabic RTL & English LTR on Canvas
export function wrapText(ctx, text, maxWidth) {
  const paragraphs = String(text || '').split('\n');
  const lines = [];
  for (const para of paragraphs) {
    if (!para.trim()) { lines.push(''); continue; }
    const words = para.split(' ');
    let line = '';
    for (const word of words) {
      const test = line ? line + ' ' + word : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

// Draw localized text safely with proper RTL/LTR direction and crisp font
export function drawText(ctx, text, x, y, opts = {}) {
  const lang = opts.lang || getLang();
  const size = opts.size || 16;
  const weight = opts.weight || (lang === 'ar' ? '700' : '700');
  const color = opts.color || '#FFFFFF';
  const align = opts.align || (lang === 'ar' ? 'right' : 'left');
  const font = lang === 'ar'
    ? `${weight} ${size}px "Cairo", "Tajawal", "Noto Sans Arabic", sans-serif`
    : `${weight} ${size}px "Silkscreen", "Courier New", monospace`;

  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = opts.baseline || 'top';
  ctx.direction = lang === 'ar' ? 'rtl' : 'ltr';
  if (opts.shadow) {
    ctx.fillStyle = opts.shadow;
    ctx.fillText(text, x + 2, y + 2);
    ctx.fillStyle = color;
  }
  ctx.fillText(text, x, y);
  ctx.restore();
}
