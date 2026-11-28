// UNDERTALE: PURPLE — Complete Bilingual Story, Characters, Items, Enemies, Shop & Endings (Arabic + English)
window.UTStory = (() => {
  const UI = {
    ar: {
      titleSub: 'الروح البنفسجية',
      continue: 'متابعة',
      newGame: 'لعبة جديدة',
      chapters: 'الفصول',
      langSwitch: 'English',
      pressZ: 'اضغط Z أو ENTER للمتابعة',
      skipHint: 'X للتخطي',
      back: 'رجوع',
      save: 'حفظ',
      returnBtn: 'عودة',
      savedMsg: 'تم حفظ الملف.',
      hp: 'HP',
      lv: 'LV',
      gold: 'G',
      heroName: 'بيرسي',
      fight: 'قتال',
      act: 'تصرف',
      item: 'حقيبة',
      mercy: 'رحمة',
      spare: 'رحمة',
      flee: 'هروب',
      check: 'فحص',
      menuItem: 'الحقيبة',
      menuStat: 'الحالة',
      menuBook: 'الدفتر',
      menuClose: 'إغلاق',
      weapon: 'السلاح',
      armor: 'الدرع',
      exp: 'EXP',
      nextLv: 'التالي',
      kills: 'القتلى',
      spares: 'الرحمة',
      noItems: '* حقيبتك فارغة.',
      shopBuy: 'شراء',
      shopTalk: 'تحدث',
      shopExit: 'خروج',
      shopFull: '* حقيبتك ممتلئة يا صديقي!',
      shopNoGold: '* لا تملك ذهباً كافياً!',
      shopBought: '* شكراً لك! اعتنِ بنفسك تحت الأرض.',
      gameOver: 'انتهت اللعبة',
      goLine1: 'لا تفقد الأمل يا بيرسي...',
      goLine2: 'تمسّك بمثابرتك!',
      goRetry: 'المثابرة — إعادة من آخر حفظ',
      wonBattle: (xp, g) => `* لقد انتصرت!\n* حصلت على ${xp} EXP و ${g} ذهب.`,
      fledBattle: '* هربت بهدوء...',
      healed: (n, v) => `* استخدمت ${n}.\n* استعدت ${v} نقطة HP!`,
      equipped: (n) => `* ارتديت ${n}.`,
      chapterNames: [
        'الفصل 1: الأرشيف المظلم',
        'الفصل 2: مغارة الكريستال',
        'الفصل 3: قاعة الصفحات غير المكتوبة',
      ],
      railHint: '▲▼ تبديل الخط   ◀▶ حركة',
    },
    en: {
      titleSub: 'PURPLE',
      continue: 'Continue',
      newGame: 'New Game',
      chapters: 'Chapters',
      langSwitch: 'العربية',
      pressZ: 'PRESS Z OR ENTER',
      skipHint: 'X TO SKIP',
      back: 'Back',
      save: 'Save',
      returnBtn: 'Return',
      savedMsg: 'File saved.',
      hp: 'HP',
      lv: 'LV',
      gold: 'G',
      heroName: 'PERCY',
      fight: 'FIGHT',
      act: 'ACT',
      item: 'ITEM',
      mercy: 'MERCY',
      spare: 'Spare',
      flee: 'Flee',
      check: 'Check',
      menuItem: 'ITEM',
      menuStat: 'STAT',
      menuBook: 'BOOK',
      menuClose: 'CLOSE',
      weapon: 'WEAPON',
      armor: 'ARMOR',
      exp: 'EXP',
      nextLv: 'NEXT',
      kills: 'KILLS',
      spares: 'SPARED',
      noItems: '* Your bag is empty.',
      shopBuy: 'Buy',
      shopTalk: 'Talk',
      shopExit: 'Exit',
      shopFull: '* Your pockets are full, kiddo!',
      shopNoGold: '* Not enough Gold for that one!',
      shopBought: '* Pleasure doing business! Stay safe.',
      gameOver: 'GAME OVER',
      goLine1: 'You cannot give up just yet...',
      goLine2: 'Percy! Stay PERSEVERING!',
      goRetry: 'PERSEVERE — Retry from Save',
      wonBattle: (xp, g) => `* YOU WON!\n* You earned ${xp} EXP and ${g} gold.`,
      fledBattle: '* Escaped safely...',
      healed: (n, v) => `* You used the ${n}.\n* Recovered ${v} HP!`,
      equipped: (n) => `* You equipped the ${n}.`,
      chapterNames: [
        'Chapter 1: The Dark Archive',
        'Chapter 2: The Crystal Caverns',
        'Chapter 3: Hall of Unwritten Pages',
      ],
      railHint: 'UP/DOWN: Switch Thread  LEFT/RIGHT: Move',
    },
  };

  // Authentic Undertale Opening Sepia Cutscene (4 real generated sepia pixel-art panels!)
  const INTRO_PANELS = [
    {
      img: 'cutscene_0',
      ar: 'منذ زمن بعيد، حكم الجنسان الأرض:\nالبشر والوحوش.',
      en: 'Long ago, two races ruled over Earth:\nHUMANS and MONSTERS.',
    },
    {
      img: 'cutscene_1',
      ar: 'في يوم ما، اندلعت الحرب بينهما.\nانتصر البشر، وحبسوا الوحوش تحت الأرض بتعويذة سحرية.',
      en: 'One day, war broke out between the two races.\nAfter a long battle, the humans sealed the monsters underground.',
    },
    {
      img: 'cutscene_2',
      ar: 'بعد سنوات طويلة... جبل إيبوت، 20XX.\nصعد طفل هادئ يرتدي نظارات ضبابية ويحمل دفتراً ممزقاً نحو القمة.',
      en: 'Many years later... MT. EBOTT, 20XX.\nA quiet child with cloudy glasses and a torn notebook climbed the peak.',
    },
    {
      img: 'cutscene_3',
      ar: 'تعثّر بيرسي بجذرٍ ملتوٍ عند حافة الكهف...\nوسقط في الجناح المنسي من العالم السفلي.',
      en: 'A twisted vine caught Percy\'s ankle at the rim...\nAnd down into the forgotten Archive they fell.',
    },
  ];

  // Items (Healing & Equippable Upgrades — authentic Undertale items!)
  const ITEMS = {
    violet_tea: {
      id: 'violet_tea', type: 'heal', heal: 10, price: 15,
      ar: { name: 'شاي البنفسج', desc: 'دافئ برائحة الحبر القديم. يعيد 10 HP.' },
      en: { name: 'Violet Tea', desc: 'Warm and fragrant. Restores 10 HP.' },
    },
    star_biscuit: {
      id: 'star_biscuit', type: 'heal', heal: 14, price: 25,
      ar: { name: 'بسكويت النجوم', desc: 'مخبوز على ضوء الكريستال. يعيد 14 HP.' },
      en: { name: 'Star Biscuit', desc: 'Baked by crystal light. Restores 14 HP.' },
    },
    pressed_flower: {
      id: 'pressed_flower', type: 'heal', heal: 18, price: 38,
      ar: { name: 'زهرة مجففة', desc: 'محفوظة بين صفحات قديمة. تعيد 18 HP.' },
      en: { name: 'Pressed Flower', desc: 'Kept between old pages. Restores 18 HP.' },
    },
    ink_elixir: {
      id: 'ink_elixir', type: 'heal', heal: 99, price: 65,
      ar: { name: 'إكسير المثابرة', desc: 'يعيد كل نقاط HP بالكامل!' },
      en: { name: 'Perseverance Tea', desc: 'Fully restores your HP!' },
    },
    cloudy_glasses: {
      id: 'cloudy_glasses', type: 'armor', def: 5, invBonus: 0.35, price: 0,
      ar: { name: 'نظارات ضبابية', desc: 'تمنحك وقت حماية أطول بعد الضربة. (+5 DEF)' },
      en: { name: 'Cloudy Glasses', desc: 'Longer invulnerability frames. (+5 DEF)' },
    },
    crystal_specs: {
      id: 'crystal_specs', type: 'armor', def: 9, invBonus: 0.55, price: 55,
      ar: { name: 'نظارات الكريستال', desc: 'عدسات مصقولة بدقة. (+9 DEF وحماية أطول)' },
      en: { name: 'Crystal Specs', desc: 'Polished cavern lenses. (+9 DEF, longer INV)' },
    },
    torn_notebook: {
      id: 'torn_notebook', type: 'weapon', atk: 4, price: 0,
      ar: { name: 'دفتر ممزق', desc: 'تحتفظ فيه بكل ما لا يُنسى. (+4 ATK)' },
      en: { name: 'Torn Notebook', desc: 'Holds memories you refuse to lose. (+4 ATK)' },
    },
    bound_journal: {
      id: 'bound_journal', type: 'weapon', atk: 9, price: 60,
      ar: { name: 'مجلّد جلدي', desc: 'صفحات متينة بخط ذهبي. (+9 ATK)' },
      en: { name: 'Bound Journal', desc: 'Sturdy gilded pages. (+9 ATK)' },
    },
  };

  // Shop Inventory & Talk Topics for Bramble's Lantern Outpost
  const BRAMBLE_SHOP = {
    items: ['violet_tea', 'star_biscuit', 'pressed_flower', 'crystal_specs', 'bound_journal'],
    greeting: {
      ar: '* أهلاً أهلاً! تفضّل لمتجر برامبل للفوانيس!\n* شو بيلزمك يا بطل؟',
      en: '* Welcome, welcome to Bramble\'s Outpost!\n* What can I get for ya, kiddo?',
    },
    talks: [
      {
        title: { ar: 'عن المغارة', en: 'The Caverns' },
        lines: [
          {
            portrait: 'port_bramble', voice: 'bramble',
            ar: '* هالمغارة تحت شلالات العالم السفلي مباشرة.\n* أزهار الصدى بتحفظ همسات كل حدا مرّ من هون.',
            en: '* These caverns sit right beneath Waterfall.\n* The Echo Flowers keep every whisper that passes through.',
          },
          {
            portrait: 'port_bramble', voice: 'bramble',
            ar: '* إذا وقفت وتسمّعتلها، بتعرف قصص البشر اللي سبقوك.',
            en: '* Stop and listen to \'em sometime. You\'ll hear who came before you.',
          },
        ],
      },
      {
        title: { ar: 'عن الأرشيفي فيل', en: 'Archivist Veyl' },
        lines: [
          {
            portrait: 'port_bramble', voice: 'bramble',
            ar: '* فيل؟ كان أطيب مؤرّخ شفته بحياتي...\n* قبل ما يقتنع إن النسيان أرحم من الذكريات المؤلمة.',
            en: '* Veyl? Used to be the gentlest scholar down here...\n* Before he decided forgetting hurts less than remembering.',
          },
          {
            portrait: 'port_bramble', voice: 'bramble',
            ar: '* لا تحكم عليه بسرعة يا بيرسي. جوا هالعباءة قلب تعبان.',
            en: '* Don\'t judge him too quick, Percy. That cloak hides a tired heart.',
          },
        ],
      },
      {
        title: { ar: 'عن سيندربيل', en: 'Cinderbell' },
        lines: [
          {
            portrait: 'port_bramble', voice: 'bramble',
            ar: '* سيندربيل حارسة الفوانيس قدامك عالجسر.\n* عنيدة شوي بس قلبها ذهب... بتحمي الناس على طريقتها!',
            en: '* Cinderbell guards the crossing ahead.\n* Stubborn bird, heart of gold... she\'s only trying to protect you!',
          },
        ],
      },
    ],
  };

  // === ALL ENEMIES & BOSSES (Authentic Undertale stats, ACT trees, speech bubbles & patterns) ===
  const ENEMIES = {
    patch_intro: {
      id: 'patch_intro',
      sprite: 'spr_patch',
      voice: 'patch',
      boss: true,
      scriptedIntro: true,
      hp: 999, atk: 5, def: 99, exp: 0, gold: 0,
      music: 'ruins',
      ar: { name: 'باتش', intro: '* باتش يبتسم لك بصفاء غريب.', check: '* باتش — ATK 1 DEF 1\n* مجرد علامة كتاب ودودة... أليس كذلك؟' },
      en: { name: 'Patch', intro: '* Patch smiles warmly at you.', check: '* PATCH — ATK 1 DEF 1\n* Just a friendly little bookmark... right?' },
      acts: [],
      speeches: {
        ar: ['التقط «قطرات الحبر اللطيفة» يا صديقي!'],
        en: ['Catch my little "kindness ink-drops", pal!'],
      },
      patterns: ['patch_trick'],
    },

    inkwisp: {
      id: 'inkwisp',
      sprite: 'spr_inkwisp',
      voice: 'monster',
      boss: false,
      hp: 36, atk: 5, def: 1, exp: 14, gold: 18,
      music: 'battle',
      ar: {
        name: 'إنكويسب',
        intro: '* قفزت قارورة الحبر «إنكويسب» أمامك!',
        check: '* إنكويسب — ATK 5 DEF 1\n* قارورة حبر خجولة تخشى أن تُسكب.',
        spareReady: '* إنكويسب يهتز بسعادة. يبدو أنه لا يريد القتال.',
      },
      en: {
        name: 'Inkwisp',
        intro: '* Inkwisp hops out of the shadows!',
        check: '* INKWISP — ATK 5 DEF 1\n* A shy haunted ink-bottle afraid of spilling.',
        spareReady: '* Inkwisp jiggles happily. It doesn\'t want to fight.',
      },
      acts: [
        {
          id: 'check',
          ar: { label: 'فحص', reply: '* إنكويسب — ATK 5 DEF 1\n* قارورة حبر خجولة تحب من يعتني بدفتره.' },
          en: { label: 'Check', reply: '* INKWISP — ATK 5 DEF 1\n* A shy ink-bottle who respects tidy notebooks.' },
          spareDelta: 0,
        },
        {
          id: 'sketch',
          ar: { label: 'ارسمه', reply: '* رسمت صورة لطيفة لإنكويسب في دفترك!\n* احمرّ زجاجه خجلاً وابتسم!' },
          en: { label: 'Sketch', reply: '* You sketch a cute doodle of Inkwisp in your notebook!\n* Its glass blushes with pride!' },
          spareDelta: 1,
          speech: { ar: 'أوه! شكلي حلو بالرسم!', en: 'Ooh! You drew my good side!' },
        },
        {
          id: 'adjust_cork',
          ar: { label: 'عدّل السدادة', reply: '* ثبّتَّ سدادته الفلينية بلطف.\n* لم يعد يخشى الانسكاب!' },
          en: { label: 'Fix Cork', reply: '* You gently straighten its cork hat.\n* It no longer fears spilling!' },
          spareDelta: 1,
          speech: { ar: 'شـ... شكراً يا إنسان!', en: 'Th-thank you, human!' },
        },
      ],
      spareGoal: 1,
      speeches: {
        ar: ['بلوب... لا تسكبني!', 'هل هذا دفتر حقيقي؟', 'حبر... حبر بكل مكان!'],
        en: ['Blub... don\'t spill me!', 'Is that a real notebook?', 'Ink... ink everywhere!'],
      },
      patterns: ['ink_lanes', 'ink_rain'],
    },

    quillshade: {
      id: 'quillshade',
      sprite: 'spr_quillshade',
      voice: 'monster',
      boss: true,
      hp: 82, atk: 7, def: 2, exp: 35, gold: 40,
      music: 'boss',
      ar: {
        name: 'كويل شيد',
        intro: '* حارس بوابة الأرشيف «كويل شيد» يسدّ الطريق!',
        check: '* كويل شيد — ATK 7 DEF 2\n* شبح ريشة خطّاط يختبر مثابرة المسافرين.',
        spareReady: '* كويل شيد يخفض ريشته باحترام.',
      },
      en: {
        name: 'Quillshade',
        intro: '* Archive Sentinel QUILLSHADE blocks the gate!',
        check: '* QUILLSHADE — ATK 7 DEF 2\n* A phantom calligraphy sentinel testing travelers\' resolve.',
        spareReady: '* Quillshade lowers its great quill in quiet respect.',
      },
      acts: [
        {
          id: 'check',
          ar: { label: 'فحص', reply: '* كويل شيد — ATK 7 DEF 2\n* يحرس البوابة منذ عقود ويحترم المثابرة.' },
          en: { label: 'Check', reply: '* QUILLSHADE — ATK 7 DEF 2\n* Guards the gate with honor. Respects true perseverance.' },
          spareDelta: 0,
        },
        {
          id: 'show_book',
          ar: { label: 'أظهر الدفتر', reply: '* رفعت دفترك الممزق أمامه.\n* توقف كويل شيد محدّقاً بخطك الثابت!' },
          en: { label: 'Show Book', reply: '* You hold up your Torn Notebook.\n* Quillshade pauses, studying your steady handwriting!' },
          spareDelta: 1,
          speech: { ar: 'صفحاتك ممزقة... لكنك تكتب رغم ذلك؟', en: 'Torn pages... yet you still write?' },
        },
        {
          id: 'bow',
          ar: { label: 'انحنِ باحترام', reply: '* انحنيت لحارس الأرشيف.\n* اهتزّت ريشته بفخر وهدأ هجومه!' },
          en: { label: 'Bow', reply: '* You offer a respectful scholar\'s bow.\n* Quillshade\'s quill shimmers—its stance softens!' },
          spareDelta: 1,
          speech: { ar: 'أدب نادر في هذه الأعماق...', en: 'Rare courtesy in these depths...' },
        },
      ],
      spareGoal: 2,
      speeches: {
        ar: ['أرني ثبات خيوطك البنفسجية!', 'البوابة لا تُفتح لليائسين!', 'كل سطر له ثمنه!'],
        en: ['Show me the strength of your threads!', 'The gate opens only to the steadfast!', 'Every written line demands resolve!'],
      },
      patterns: ['quill_rain', 'quill_sweep', 'ink_lanes'],
    },

    glimmoth: {
      id: 'glimmoth',
      sprite: 'spr_glimmoth',
      voice: 'monster',
      boss: false,
      hp: 52, atk: 7, def: 2, exp: 20, gold: 26,
      music: 'battle',
      ar: {
        name: 'غليموث',
        intro: '* فراشة الكهف «غليموث» ترفرف حول نظارتك!',
        check: '* غليموث — ATK 7 DEF 2\n* تنجذب لأي ضوء دافئ وتحب الأوشحة الصوفية.',
        spareReady: '* غليموث تدور حولك بسلام وتلمع بلطف.',
      },
      en: {
        name: 'Glimmoth',
        intro: '* Glimmoth flutters toward the glint of your glasses!',
        check: '* GLIMMOTH — ATK 7 DEF 2\n* Drawn to warm light. Very proud of its knit scarf.',
        spareReady: '* Glimmoth circles peacefully, shedding warm sparkles.',
      },
      acts: [
        {
          id: 'check',
          ar: { label: 'فحص', reply: '* غليموث — ATK 7 DEF 2\n* تحب المديح على وشاحها المخطط.' },
          en: { label: 'Check', reply: '* GLIMMOTH — ATK 7 DEF 2\n* Loves compliments on its striped scarf.' },
          spareDelta: 0,
        },
        {
          id: 'compliment',
          ar: { label: 'امدح الوشاح', reply: '* أخبرت غليموث أن وشاحها أنيق جداً!\n* أخذت ترفرف بحماس شديد!' },
          en: { label: 'Praise Scarf', reply: '* You tell Glimmoth its striped scarf is super cozy!\n* It flaps wildly with joy!' },
          spareDelta: 1,
          speech: { ar: 'صنعته بنفسي! شكراً!!', en: 'I knitted it myself! Thank you!!' },
        },
      ],
      spareGoal: 1,
      speeches: {
        ar: ['نظارتك تلمع جداً!', 'أليس الكهف بارداً اليوم؟', 'فلاتر... فلاتر...'],
        en: ['Your glasses are so shiny!', 'Chilly cavern today, huh?', 'Flutter... flutter...'],
      },
      patterns: ['moth_wave', 'ink_rain'],
    },

    chimeknight: {
      id: 'chimeknight',
      sprite: 'spr_chimeknight',
      voice: 'monster',
      boss: false,
      hp: 68, atk: 8, def: 4, exp: 26, gold: 34,
      music: 'battle',
      ar: {
        name: 'فارس الجرس',
        intro: '* فارس الجرس يقرع رمحه برنين مهيب!',
        check: '* فارس الجرس — ATK 8 DEF 4\n* يطلق موجات سماوية (اثبت!) وبرتقالية (تحرّك!).',
        spareReady: '* فارس الجرس يحييك برنين هادئ.',
      },
      en: {
        name: 'Chime-Knight',
        intro: '* Chime-Knight rings its halberd with a noble clang!',
        check: '* CHIME-KNIGHT — ATK 8 DEF 4\n* Uses CYAN waves (stay still!) and ORANGE waves (keep moving!).',
        spareReady: '* Chime-Knight salutes you with a gentle chime.',
      },
      acts: [
        {
          id: 'check',
          ar: { label: 'فحص', reply: '* فارس الجرس — ATK 8 DEF 4\n* الأزرق يعني: لا تتحرك! البرتقالي يعني: تحرّك!' },
          en: { label: 'Check', reply: '* CHIME-KNIGHT — ATK 8 DEF 4\n* CYAN = stand still! ORANGE = keep moving!' },
          spareDelta: 0,
        },
        {
          id: 'hum',
          ar: { label: 'دندن بلحن', reply: '* دندنتَ بنغمة متناغمة مع رنين خوذته.\n* تردد الصدى بجمال داخل المغارة!' },
          en: { label: 'Harmonize', reply: '* You hum in harmony with its bell helmet.\n* A warm chord echoes through the cavern!' },
          spareDelta: 1,
          speech: { ar: 'رنينٌ نقي! يا له من تناغم!', en: 'A pure chime! Splendid harmony!' },
        },
      ],
      spareGoal: 1,
      speeches: {
        ar: ['الأزرق يطلب السكون! البرتقالي يطلب الحركة!', 'رنين الشرف لا يخطئ!', 'تقدّم أيها الفارس الصغير!'],
        en: ['Blue demands stillness! Orange demands motion!', 'The bell of honor tolls true!', 'En garde, little traveler!'],
      },
      patterns: ['color_waves', 'quill_sweep'],
    },

    cinderbell: {
      id: 'cinderbell',
      sprite: 'spr_cinderbell',
      voice: 'cinderbell',
      boss: true,
      hp: 120, atk: 9, def: 3, exp: 55, gold: 65,
      music: 'boss',
      ar: {
        name: 'سيندربيل',
        intro: '* سيندربيل ترفع فانوسها المتوهّج وتقف في طريقك!',
        check: '* سيندربيل — ATK 9 DEF 3\n* حارسة الفوانيس. تحاول إيقافك خوفاً عليك من فيل.',
        spareReady: '* سيندربيل تنزل عصا الفانوس بابتسامة دافئة.',
      },
      en: {
        name: 'Cinderbell',
        intro: '* Cinderbell raises her glowing lantern staff!',
        check: '* CINDERBELL — ATK 9 DEF 3\n* Keeper of the Lanterns. Only trying to keep you safe from Veyl.',
        spareReady: '* Cinderbell lowers her lantern with a warm, relieved smile.',
      },
      acts: [
        {
          id: 'check',
          ar: { label: 'فحص', reply: '* سيندربيل — ATK 9 DEF 3\n* لا تقاتل بدافع الكراهية، بل خوفاً عليك.' },
          en: { label: 'Check', reply: '* CINDERBELL — ATK 9 DEF 3\n* Fights not out of malice, but fear for your safety.' },
          spareDelta: 0,
        },
        {
          id: 'promise',
          ar: { label: 'أعطها وعداً', reply: '* وعدتَ سيندربيل أنك ستعيد لفيل ذكرياته دون أن تستسلم.\n* اتّسعت عيناها خلف النظارات!' },
          en: { label: 'Promise', reply: '* You promise Cinderbell you will reach Veyl\'s heart without giving up.\n* Her eyes widen beneath her goggles!' },
          spareDelta: 1,
          speech: { ar: 'أنت حقاً... مصمّم على إنقاذه؟', en: 'You really... want to save him?' },
        },
        {
          id: 'share_light',
          ar: { label: 'اكتب اسمها', reply: '* كتبتَ «سيندربيل — حارسة الضوء» في دفترك.\n* ضحكت بخجل وارتخى جناحاها!' },
          en: { label: 'Write Name', reply: '* You write "Cinderbell — Keeper of Light" in your notebook.\n* She laughs softly and lowers her guard!' },
          spareDelta: 1,
          speech: { ar: 'يا إلهي... لم يكتب أحد اسمي هكذا من قبل!', en: 'Gosh... nobody\'s ever written me down like that!' },
        },
      ],
      spareGoal: 2,
      speeches: {
        ar: ['لن أسمح لفيل بمحو روحك!', 'إيقاع الفوانيس لا يتوقف!', 'ارجع لمكان آمن يا بيرسي!'],
        en: ['I won\'t let Veyl erase your soul!', 'Keep up with the lantern rhythm!', 'Turn back while it\'s still safe, Percy!'],
      },
      patterns: ['pendulum_lanterns', 'color_waves', 'quill_rain'],
    },

    veyl: {
      id: 'veyl',
      sprite: 'spr_veyl1',
      spriteP2: 'spr_veyl2',
      voice: 'veyl',
      boss: true,
      finalBoss: true,
      hp: 210, atk: 10, def: 5, exp: 0, gold: 0,
      music: 'veyl1',
      musicP2: 'veyl2',
      ar: {
        name: 'الأرشيفي فيل',
        intro: '* الأرشيفي فيل يفتح سفر النسيان.\n* رائحة الرماد والورق القديم تملأ القاعة.',
        check: '* الأرشيفي فيل — ATK 10 DEF 5\n* يحاول محو الألم بمحو الذاكرة نفسها.',
        spareReady: '* يدا فيل ترتجفان... ذكرياته القديمة بدأت تعود.',
        phase2Banner: '* انشقت صفحات السفر! أربع خيوط بنفسجية تتوهّج تحت قدميك!',
      },
      en: {
        name: 'Archivist Veyl',
        intro: '* Archivist Veyl opens the Tome of Erasure.\n* The hall smells of parchment and old starlight.',
        check: '* ARCHIVIST VEYL — ATK 10 DEF 5\n* Tries to erase sorrow by erasing memory itself.',
        spareReady: '* Veyl\'s hands are trembling... his forgotten memories are returning.',
        phase2Banner: '* THE TOME UNLEASHES! Four purple threads blaze across the box!',
      },
      acts: [
        {
          id: 'check',
          ar: { label: 'فحص', reply: '* الأرشيفي فيل — ATK 10 DEF 5\n* يحتاج لمن يذكّره بأن الذكريات تستحق العناء.' },
          en: { label: 'Check', reply: '* ARCHIVIST VEYL — ATK 10 DEF 5\n* Needs someone to remind him why memories are worth keeping.' },
          spareDelta: 0,
        },
        {
          id: 'read_aloud',
          ar: { label: 'اقرأ دفترك', reply: '* قرأتَ بصوت ثابت أسماء كل من قابلتهم:\n* فيسبر... برامبل... سيندربيل...\n* تجمّد فيل في مكانه!' },
          en: { label: 'Read Aloud', reply: '* You read aloud the names in your notebook:\n* Vesper... Bramble... Cinderbell...\n* Veyl freezes!' },
          spareDelta: 1,
          speech: { ar: 'فيسبر...؟ لا، لقد أقفلتُ ذلك الفصل منذ سنين!', en: 'Vesper...? No—I sealed that chapter years ago!' },
        },
        {
          id: 'restore',
          ar: { label: 'أعد الذكرى', reply: '* كتبتَ بحبر بنفسجي مضيء في الهواء:\n* «الألم يزول... لكن الحب الذي صنعه يبقى!»\n* تكسّرت أختام السفر!' },
          en: { label: 'Restore', reply: '* You trace glowing purple script in the air:\n* "Pain fades... but the love that made it stays!"\n* The Tome\'s locks crack!' },
          spareDelta: 1,
          speech: { ar: 'توقف... لماذا تلمع هذه الصفحات من جديد؟!', en: 'Stop... why are the blank pages glowing again?!' },
        },
        {
          id: 'persevere',
          ar: { label: 'ثابر', reply: '* ثبتّ قلبك البنفسجي وسط العاصفة.\n* استعدت 8 HP واشتدّ عزيمتك!' },
          en: { label: 'Persevere', reply: '* You steady your Purple Soul amidst the storm.\n* Recovered 8 HP!' },
          heal: 8,
          spareDelta: 1,
          speech: { ar: 'عنيد... تماماً كروح المثابرة!', en: 'Stubborn... true to Perseverance!' },
        },
      ],
      spareGoal: 3,
      speeches: {
        ar: [
          'دعني أمحو تعبك... النسيان سلام.',
          'كل قصة تنتهي بالفقد. لماذا تتمسك بها؟',
          'أعطني ذلك الدفتر يا بيرسي!',
          'لماذا... لا تنكسر خيوطك؟!',
        ],
        en: [
          'Let me erase your sorrow... forgetting is peace.',
          'Every story ends in loss. Why cling to the ink?',
          'Hand over that notebook, Percy!',
          'Why won\'t your threads break?!',
        ],
      },
      patterns: ['veyl_quills', 'color_waves', 'veyl_stars', 'veyl_lasers'],
    },
  };

  // === THREE TRUE BRANCHING ENDINGS ===
  const ENDINGS = {
    pacifist: {
      title: { ar: 'النهاية الحقيقية: روح المثابرة', en: 'TRUE ENDING: PERSEVERANCE' },
      color: '#d870ff',
      panels: [
        {
          img: 'room_judgement',
          ar: 'تحت ضوء الزجاج الملوّن، أغلق الأرشيفي فيل سفر النسيان إلى الأبد.\nعادت أسماء الوحوش وذكرياتها لتتلألأ في أرشيف العالم السفلي.',
          en: 'Beneath the stained glass, Archivist Veyl closed the Tome of Erasure forever.\nEvery forgotten name shimmered back onto the shelves of the Underground.',
        },
        {
          img: 'room_ruins',
          ar: 'جاء فيسبر وبرامبل وسيندربيل لوداع بيرسي بابتسامات لا تُنسى.\n«يا بيرسي... لم تكن مجرد اسم. كنت الوعد بأن القصة تستحق أن تُكتب.»',
          en: 'Vesper, Bramble, and Cinderbell gathered beneath the violet arches.\n"Percy... you proved every single page is worth remembering."',
        },
        {
          img: 'room_flowers',
          ar: 'بقي دفتر بيرسي الممزق مفتوحاً في قلب الأرشيف كمنارة للقادمين من بعده.\n\nشكراً للعب UNDERTALE: PURPLE!',
          en: 'Percy\'s Torn Notebook remained open in the heart of the Archive,\na beacon for every human who would ever fall after.\n\nThank you for playing UNDERTALE: PURPLE!',
        },
      ],
    },
    neutral: {
      title: { ar: 'النهاية المحايدة: صفحة غير مكتملة', en: 'NEUTRAL ENDING: AN UNFINISHED PAGE' },
      color: '#ffdd66',
      panels: [
        {
          img: 'room_judgement',
          ar: 'انتهت المواجهة في حرم الأوبسيديان وسط صمتٍ ثقيل.\nسقطت صفحات السفر على الرخام كالثلج.',
          en: 'The duel in the Obsidian Sanctum ended in heavy silence.\nLoose pages drifted across the marble like quiet snow.',
        },
        {
          img: 'room_caverns',
          ar: 'أزهار الصدى في المغارة ما زالت تهمس باسم بيرسي...\nبعض الوحوش تبتسم، وبعضها يتساءل إن كان هناك طريق أرحم.',
          en: 'The Echo Flowers in the caverns still whisper Percy\'s name...\nSome smile. Others wonder if a gentler path was possible.',
        },
        {
          img: 'room_flowers',
          ar: 'أحياناً، إعادة المحاولة برحمة تفتح فصلاً لم يُكتب بعد.\n\nشكراً للعب UNDERTALE: PURPLE!',
          en: 'Perhaps one day, trying again without taking a single life\nwill reveal the chapter left unwritten.\n\nThank you for playing UNDERTALE: PURPLE!',
        },
      ],
    },
    genocide: {
      title: { ar: 'النهاية المظلمة: الحبر المحطّم', en: 'SHATTERED INK ENDING' },
      color: '#ff3b3b',
      panels: [
        {
          img: 'room_sanctum',
          ar: 'لم يبقَ أحد ليقرأ الأرشيف.\nتحوّل سفر فيل إلى رمادٍ أسود، وساد الصمت القاعات.',
          en: 'No one remained to read the Archive.\nVeyl\'s Tome turned to cold ash, and silence swallowed the halls.',
        },
        {
          img: 'room_flowers',
          ar: 'حتى أزهار الصدى لم تعد تهمس بشيء.\nلم تبقَ سوى خيوط بنفسجية مكسورة... ودفتر ملطخ بالحبر.',
          en: 'Even the Echo Flowers refuse to speak now.\nOnly snapped purple threads remain... and an ink-stained notebook.',
        },
      ],
    },
  };

  return { UI, INTRO_PANELS, ITEMS, BRAMBLE_SHOP, ENEMIES, ENDINGS };
})();
