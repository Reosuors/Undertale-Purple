// UNDERTALE: PURPLE — 9 Interconnected Authentic 16-bit Pixel-Art Rooms Across 3 Chapters
window.UTMaps = (() => {
  // Coordinates are in native 640x480 Undertale viewport space!
  // Percy hitbox is centered at (x, y) around feet (approx 24x16)
  const ROOMS = {
    r0_flowers: {
      id: 'r0_flowers',
      chapter: 1,
      bg: 'room_flowers',
      music: 'ruins',
      name: { ar: 'سرير الأزهار الذهبية', en: 'Golden Flower Bed' },
      spawn: { x: 320, y: 270, dir: 'down' },
      bounds: { x1: 112, y1: 145, x2: 528, y2: 390 },
      colliders: [
        { x: 0, y: 0, w: 272, h: 162 },
        { x: 368, y: 0, w: 272, h: 162 },
      ],
      exits: [
        { x: 280, y: 92, w: 80, h: 58, target: 'r1_patch', tx: 320, ty: 410, dir: 'up' },
      ],
      props: [
        {
          type: 'inspect', x: 320, y: 272, r: 44,
          ar: '* أزهار ذهبية ناعمة امتصّت سقطتك من قمة جبل إيبوت.\n* نظارتك الضبابية لا تزال سليمة، ودفترك الممزق بجانبك.',
          en: '* Soft golden flowers cushioned your fall from Mt. Ebott.\n* Your Cloudy Glasses are intact, and your Torn Notebook lies beside you.',
        },
      ],
      npcs: [],
      particles: 'gold',
    },

    r1_patch: {
      id: 'r1_patch',
      chapter: 1,
      bg: 'room_ruins',
      music: 'ruins',
      name: { ar: 'عتبة الأرشيف', en: 'Archive Threshold' },
      spawn: { x: 320, y: 400, dir: 'up' },
      bounds: { x1: 72, y1: 200, x2: 568, y2: 452 },
      colliders: [
        { x: 0, y: 0, w: 162, h: 205 },
        { x: 245, y: 0, w: 150, h: 205 },
        { x: 478, y: 0, w: 162, h: 205 },
      ],
      exits: [
        { x: 270, y: 438, w: 100, h: 42, target: 'r0_flowers', tx: 320, ty: 168, dir: 'down' },
        { x: 165, y: 158, w: 78, h: 48, target: 'r2_archive_hall', tx: 320, ty: 405, dir: 'up' },
        { x: 398, y: 158, w: 78, h: 48, target: 'r2_archive_hall', tx: 320, ty: 405, dir: 'up' },
      ],
      npcs: [
        {
          id: 'patch_npc', sprite: 'patch', x: 320, y: 268,
          showIf: (s) => !s.flags.patchDone,
          onTalk: 'patchEvent',
        },
        {
          id: 'vesper_intro', sprite: 'vesper', x: 215, y: 242,
          showIf: (s) => !!s.flags.patchDone && !s.flags.vesperLeftGate,
          dialogue: [
            {
              portrait: 'port_vesper', voice: 'vesper',
              ar: '* لا تقلق يا بيرسي... باتش يحاول خداع كل من يسقط هنا.\n* اسمك «بيرسي»... قريب جداً من Perseverance — المثابرة!',
              en: '* Do not fret, young Percy... Patch tries that trick on every newcomer.\n* "Percy"... how fitting for the soul of PERSEVERANCE!',
            },
            {
              portrait: 'port_vesper', voice: 'vesper',
              ar: '* خيوطك البنفسجية تسمح لك بالتنقل بين الأسطر أثناء القتال.\n* تقدّم عبر القوس إلى قاعة الأرشيف، وسأنتظرك عند البوابة!',
              en: '* Your purple threads let you hop cleanly between lines in battle.\n* Step through the arch into the Archive Hall—I will meet you ahead!',
            },
          ],
        },
      ],
      triggers: [
        {
          id: 'auto_patch', x: 200, y: 295, w: 240, h: 40,
          onceFlag: 'patchDone',
          action: 'patchEvent',
        },
      ],
      props: [],
      particles: 'violet',
    },

    r2_archive_hall: {
      id: 'r2_archive_hall',
      chapter: 1,
      bg: 'room_ruins',
      music: 'ruins',
      name: { ar: 'قاعة الأرشيف المظلم', en: 'Dark Archive Hall' },
      spawn: { x: 320, y: 400, dir: 'up' },
      bounds: { x1: 72, y1: 198, x2: 568, y2: 452 },
      colliders: [
        { x: 0, y: 0, w: 162, h: 202 },
        { x: 245, y: 0, w: 150, h: 202 },
        { x: 478, y: 0, w: 162, h: 202 },
      ],
      exits: [
        { x: 270, y: 438, w: 100, h: 42, target: 'r1_patch', tx: 205, ty: 225, dir: 'down' },
        { x: 165, y: 158, w: 78, h: 46, target: 'r3_lantern_puzzle', tx: 320, ty: 405, dir: 'up' },
        { x: 398, y: 158, w: 78, h: 46, target: 'r3_lantern_puzzle', tx: 320, ty: 405, dir: 'up' },
      ],
      saveStar: {
        x: 320, y: 275,
        ar: '* رائحة الرقّ القديم والحبر البنفسجي تعبق في القاعة.\n* معرفة أن نور الفانوس لا ينطفئ تملؤك بـ «المثابرة».',
        en: '* The scent of old parchment and violet ink fills the hall.\n* Knowing the archive still remembers fills you with PERSEVERANCE.',
      },
      npcs: [],
      props: [
        {
          type: 'inspect', x: 96, y: 215, r: 42,
          ar: '* رفّ مليء بمخطوطات قديمة.\n* كُتب على غلاف إحداها: «الرحمة تجعل اسم الوحش يتوهّج باللون الذهبي.»',
          en: '* A towering shelf of dusty folios.\n* One note reads: "When a monster\'s name glows YELLOW, you can SPARE them."',
          note: { ar: 'ملاحظة الأرشيف: عندما يتوهج اسم الوحش بالأصفر يمكنك اختيار الرحمة.', en: 'Archive Note: Yellow monster names can be SPARED.' },
        },
        {
          type: 'inspect', x: 544, y: 215, r: 42,
          ar: '* وجدتَ كوب «شاي البنفسج» دافئاً على الطاولة!',
          en: '* You found a warm cup of Violet Tea left on the desk!',
          pickupItem: 'violet_tea',
          pickupFlag: 'gotTeaR2',
        },
      ],
      encounters: [
        { id: 'enc_inkwisp', x: 165, y: 225, w: 310, h: 55, enemy: 'inkwisp', flag: 'inkwispDone' },
      ],
      particles: 'violet',
    },

    r3_lantern_puzzle: {
      id: 'r3_lantern_puzzle',
      chapter: 1,
      bg: 'room_ruins',
      music: 'ruins',
      name: { ar: 'قاعة الفوانيس الثلاثة', en: 'Hall of Three Lanterns' },
      spawn: { x: 320, y: 405, dir: 'up' },
      bounds: { x1: 72, y1: 198, x2: 568, y2: 452 },
      colliders: [
        { x: 0, y: 0, w: 162, h: 202 },
        { x: 245, y: 0, w: 395, h: 202 },
      ],
      exits: [
        { x: 270, y: 438, w: 100, h: 42, target: 'r2_archive_hall', tx: 205, ty: 225, dir: 'down' },
        { x: 165, y: 158, w: 78, h: 46, target: 'r4_archive_gate', tx: 320, ty: 405, dir: 'up', requireFlag: 'lanternSolved' },
      ],
      puzzle: {
        // Order: Left (0) -> Right (2) -> Center (1)
        order: [0, 2, 1],
        lanterns: [
          { idx: 0, x: 185, y: 310 },
          { idx: 1, x: 320, y: 310 },
          { idx: 2, x: 455, y: 310 },
        ],
        spikeX: 165, spikeY: 196, spikeW: 80,
      },
      props: [
        {
          type: 'inspect', x: 320, y: 224, r: 40,
          ar: '* لوحة حجرية منقوشة:\n* «أشعل اليسار أولاً، ثم اليمين، واختم بالوسط لتفتح البوابة.»',
          en: '* An engraved stone plaque:\n* "Light LEFT first, then RIGHT, and seal with CENTER to drop the spikes."',
        },
      ],
      npcs: [],
      particles: 'violet',
    },

    r4_archive_gate: {
      id: 'r4_archive_gate',
      chapter: 1,
      bg: 'room_ruins',
      music: 'ruins',
      name: { ar: 'بوابة الأرشيف الكبرى', en: 'Great Archive Gate' },
      spawn: { x: 320, y: 405, dir: 'up' },
      bounds: { x1: 72, y1: 198, x2: 568, y2: 452 },
      colliders: [
        { x: 0, y: 0, w: 162, h: 202 },
        { x: 245, y: 0, w: 395, h: 202 },
      ],
      exits: [
        { x: 270, y: 438, w: 100, h: 42, target: 'r3_lantern_puzzle', tx: 205, ty: 228, dir: 'down' },
        { x: 165, y: 158, w: 78, h: 46, target: 'r5_cavern_bridge', tx: 92, ty: 340, dir: 'right', requireFlag: 'quillshadeDone' },
      ],
      npcs: [
        {
          id: 'vesper_gate', sprite: 'vesper', x: 205, y: 248,
          onTalk: 'quillshadeEvent',
        },
      ],
      props: [],
      particles: 'violet',
    },

    r5_cavern_bridge: {
      id: 'r5_cavern_bridge',
      chapter: 2,
      bg: 'room_caverns',
      music: 'caverns',
      name: { ar: 'جسر مغارة الكريستال', en: 'Crystal Cavern Bridge' },
      spawn: { x: 92, y: 340, dir: 'right' },
      bounds: { x1: 42, y1: 210, x2: 598, y2: 420 },
      colliders: [
        // River banks above and below bridge (bridge spans y: 300..372)
        { x: 185, y: 180, w: 270, h: 120 },
        { x: 185, y: 374, w: 270, h: 120 },
      ],
      exits: [
        { x: 20, y: 295, w: 34, h: 80, target: 'r4_archive_gate', tx: 205, ty: 228, dir: 'down' },
        { x: 584, y: 295, w: 48, h: 85, target: 'r6_bramble_shop', tx: 100, ty: 340, dir: 'right' },
      ],
      saveStar: {
        x: 118, y: 268,
        ar: '* هدير الشلال الخفي وبريق الكريستال البنفسجي يملآن الكهف.\n* تشعر بثبات «المثابرة» يضيء خطواتك.',
        en: '* Distant water echoes between violet crystals.\n* The quiet hum of the cavern fills you with PERSEVERANCE.',
      },
      echoFlowers: [
        {
          x: 135, y: 392,
          ar: '* تهمس زهرة الصدى بصوت بعيد:\n* «...لو استطعنا فقط تذكّر لون السماء...»',
          en: '* The Echo Flower whispers softly:\n* "...If only we could remember what the real sky looked like..."',
          note: { ar: 'زهرة الصدى 1: الوحوش تشتاق لتذكّر السماء الحقيقية.', en: 'Echo Flower 1: Monsters long to remember the real sky.' },
        },
        {
          x: 520, y: 258,
          ar: '* تهمس زهرة الصدى بصوت فيل القديم:\n* «يا فيسبر... إذا محوتُ ذكرياتنا، لن يبكي أحد مجدداً...»',
          en: '* The Echo Flower replays an older voice:\n* "Vesper... if I erase our memories, no one will weep again..."',
          note: { ar: 'زهرة الصدى 2: فيل كان صديق فيسبر قبل أن يبدأ محو الذكريات.', en: 'Echo Flower 2: Veyl was Vesper\'s friend before turning to erasure.' },
        },
      ],
      encounters: [
        { id: 'enc_glimmoth', x: 265, y: 300, w: 110, h: 75, enemy: 'glimmoth', flag: 'glimmothDone' },
      ],
      npcs: [],
      props: [],
      particles: 'cyan',
    },

    r6_bramble_shop: {
      id: 'r6_bramble_shop',
      chapter: 2,
      bg: 'room_shop',
      music: 'shop',
      name: { ar: 'متجر برامبل للفوانيس', en: 'Bramble\'s Lantern Outpost' },
      spawn: { x: 100, y: 340, dir: 'right' },
      bounds: { x1: 68, y1: 215, x2: 572, y2: 430 },
      colliders: [
        { x: 0, y: 0, w: 640, h: 212 },
      ],
      exits: [
        { x: 42, y: 295, w: 38, h: 90, target: 'r5_cavern_bridge', tx: 550, ty: 338, dir: 'left' },
        { x: 560, y: 295, w: 48, h: 90, target: 'r7_clockwork_door', tx: 100, ty: 340, dir: 'right' },
      ],
      npcs: [
        {
          id: 'bramble_npc', sprite: 'bramble', x: 320, y: 245,
          onTalk: 'openShop',
        },
      ],
      encounters: [
        { id: 'enc_chime', x: 450, y: 265, w: 80, h: 150, enemy: 'chimeknight', flag: 'chimeDone' },
      ],
      props: [
        {
          type: 'inspect', x: 200, y: 235, r: 36,
          ar: '* لافتة خشبية دافئة: «تحدّث مع برامبل لشراء المؤن وتطوير النظارات والدفتر!»',
          en: '* A cozy wooden sign: "Talk to Bramble to buy snacks, Crystal Specs, and a Bound Journal!"',
        },
      ],
      particles: 'gold',
    },

    r7_clockwork_door: {
      id: 'r7_clockwork_door',
      chapter: 2,
      bg: 'room_caverns',
      music: 'caverns',
      name: { ar: 'معبر الفوانيس', en: 'Lantern Crossing' },
      spawn: { x: 100, y: 340, dir: 'right' },
      bounds: { x1: 42, y1: 215, x2: 598, y2: 420 },
      colliders: [
        { x: 185, y: 180, w: 270, h: 120 },
        { x: 185, y: 374, w: 270, h: 120 },
      ],
      exits: [
        { x: 20, y: 295, w: 34, h: 80, target: 'r6_bramble_shop', tx: 535, ty: 340, dir: 'left' },
        { x: 584, y: 295, w: 48, h: 85, target: 'r8_judgement_hall', tx: 88, ty: 370, dir: 'right', requireFlag: 'cinderbellDone' },
      ],
      npcs: [
        {
          id: 'cinderbell_npc', sprite: 'cinderbell', x: 380, y: 336,
          showIf: (s) => !s.flags.cinderbellKilled,
          onTalk: 'cinderbellEvent',
        },
      ],
      triggers: [
        {
          id: 'auto_cinderbell', x: 300, y: 300, w: 50, h: 75,
          onceFlag: 'cinderbellDone',
          action: 'cinderbellEvent',
        },
      ],
      props: [],
      particles: 'cyan',
    },

    r8_judgement_hall: {
      id: 'r8_judgement_hall',
      chapter: 3,
      bg: 'room_judgement',
      music: 'sanctum',
      name: { ar: 'قاعة الصفحات غير المكتوبة', en: 'Hall of Unwritten Pages' },
      spawn: { x: 88, y: 370, dir: 'right' },
      bounds: { x1: 42, y1: 318, x2: 598, y2: 448 },
      colliders: [
        { x: 0, y: 0, w: 640, h: 315 },
      ],
      exits: [
        { x: 20, y: 325, w: 34, h: 110, target: 'r7_clockwork_door', tx: 545, ty: 338, dir: 'left' },
        { x: 584, y: 325, w: 48, h: 110, target: 'r9_sanctum_core', tx: 320, ty: 418, dir: 'up' },
      ],
      saveStar: {
        x: 156, y: 372,
        ar: '* أشعة الزجاج الملوّن الذهبي والبنفسجي تضيء الرخام الطويل.\n* النهاية قريبة... أنت ممتلئ بـ «المثابرة».',
        en: '* Golden-violet stained glass casts long beams across the marble.\n* The end is near... You are filled with PERSEVERANCE.',
      },
      npcs: [
        {
          id: 'veyl_judge', sprite: 'veyl', x: 430, y: 368,
          showIf: (s) => !s.flags.judgementDone,
          onTalk: 'judgementEvent',
        },
      ],
      triggers: [
        {
          id: 'auto_judge', x: 320, y: 318, w: 45, h: 135,
          onceFlag: 'judgementDone',
          action: 'judgementEvent',
        },
      ],
      foregroundPillars: [],
      props: [],
      particles: 'gold',
    },

    r9_sanctum_core: {
      id: 'r9_sanctum_core',
      chapter: 3,
      bg: 'room_sanctum',
      music: 'sanctum',
      name: { ar: 'حرم الأوبسيديان', en: 'The Obsidian Sanctum' },
      spawn: { x: 320, y: 418, dir: 'up' },
      bounds: { x1: 72, y1: 270, x2: 568, y2: 450 },
      colliders: [
        { x: 0, y: 0, w: 640, h: 266 },
      ],
      exits: [
        { x: 260, y: 438, w: 120, h: 42, target: 'r8_judgement_hall', tx: 545, ty: 372, dir: 'left' },
      ],
      npcs: [
        {
          id: 'veyl_final', sprite: 'veyl', x: 320, y: 306,
          onTalk: 'finalBossEvent',
        },
      ],
      props: [],
      particles: 'violet',
    },
  };

  return { ROOMS };
})();
