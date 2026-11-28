// Story Scripts, Character Dialogues, Enemy Profiles, Notebook Entries & 3 Endings

export const NOTEBOOK_ENTRIES = {
  page1: {
    title: { en: 'I. The Fallen Ink-Garden', ar: '١. حديقة الحبر الساقط' },
    body: {
      en: 'Violet petals broke my fall. My glasses are cracked, and my notebook pages feel strangely warm beneath the mountain.',
      ar: 'أزهار الحبر البنفسجي خففت سقوطي. نظارتي متشققة، وصفحات دفتري تنبض بدفء غريب تحت الجبل.'
    }
  },
  page2: {
    title: { en: 'II. The Whispering Archive', ar: '٢. أرشيف الهمس' },
    body: {
      en: 'Vesper says this wing stores forgotten monster memories. Someone has been erasing the painful ones—quietly, page by page.',
      ar: 'أخبرني فيسبر أن هذا الجناح يحفظ ذكريات الوحوش المنسية. هناك من يمحو الذكريات المؤلمة بصمت، صفحة بعد صفحة.'
    }
  },
  page3: {
    title: { en: 'III. Echoes of the Grotto', ar: '٣. أصداء المغارة' },
    body: {
      en: 'The Echo Flowers remember laughter and tears alike. Even sad memories are how monsters remember who they loved.',
      ar: 'أزهار الصدى تحفظ الضحك والدموع معاً. حتى الذكريات الحزينة هي الطريقة التي يتذكر بها الوحوش من أحبوهم.'
    }
  },
  page4: {
    title: { en: 'IV. Archivist Veyl', ar: '٤. الأرشيفي فيل' },
    body: {
      en: 'Veyl was once the kindest chronicler in the Underground. After losing his sister before the Barrier, he swore to erase all grief—even if it erases love too.',
      ar: 'كان «فيل» يوماً ألطف مؤرخ تحت الأرض. بعد فقدان أخته أمام الحاجز، أقسم أن يمحو كل حزن... حتى لو محا معه المحبة.'
    }
  },
};

export const DIALOGUES = {
  intro_wake: [
    { portrait: 'percy_gentle', voice: 'percy', text: { en: '* ...My head hurts. Violet ink-petals broke my fall.', ar: '* ...رأسي يؤلمني. بتلات الحبر البنفسجي خففت سقوطي.' } },
    { portrait: 'percy_determined', voice: 'percy', text: { en: '* My Cloudy Glasses are cracked, and my Torn Notebook is still in my hand. Let\'s see what\'s ahead.', ar: '* نظارتي الضبابية متشققة، لكن دفتري الممزق ما زال بيدي. لنرَ ما ينتظرنا في الأمام.' } },
  ],
  vesper_first: [
    { portrait: 'vesper_neutral', voice: 'vesper', text: { en: '* Hoot...? Oh! By the gilded shelves—a human child!', ar: '* هوو...؟ يا للرفوف المذهّبة! طفل بشري هنا!' } },
    { portrait: 'vesper_warm', voice: 'vesper', text: { en: '* Do not be afraid, little one. I am Vesper, caretaker of the Whispering Archive.', ar: '* لا تخف يا صغيري. أنا «فيسبر»، أمين أرشيف الهمس.' } },
    { portrait: 'vesper_neutral', voice: 'vesper', text: { en: '* Wait—the name written inside your cover... "Percy"? Just like PERSEVERANCE! And look at that violet glow—a PURPLE SOUL!', ar: '* مهلاً—الاسم المكتوب داخل غلاف دفترك... «بيرسي» (Percy)؟ تماماً من كلمة المثابرة (Perseverance)! وانظر لهذا التوهج—روح بنفسجية!' } },
    { portrait: 'vesper_worried', voice: 'vesper', text: { en: '* Listen carefully: when a frightened spirit challenges you here, your soul glides along VIOLET THREADS. Press UP and DOWN to hop between lines!', ar: '* استمع جيداً: حين يواجهك مخلوق خائف هنا، تنزلق روحك على خيوط بنفسجية مضيئة. اضغطي فوق وتحت للقفز بين الخطوط!' } },
    { portrait: 'vesper_warm', voice: 'vesper', text: { en: '* You don\'t have to fight anyone, Percy. Use ACT to understand them—and when their name turns GOLD, you can SPARE them.', ar: '* لستَ مضطراً لقتال أحد يا بيرسي. استخدمي «تصرف» لتفهميهم، وحين يصبح اسمهم ذهبياً يمكنك العفو عنهم.' } },
    { portrait: 'vesper_neutral', voice: 'vesper', text: { en: '* Walk east into the Archive Hall. I will meet you in my study past the Lantern Room!', ar: '* تقدّم شرقاً نحو قاعة الأرشيف. سألقاك في مكتبي بعد غرفة الفوانيس!' } },
  ],
  vesper_first_repeat: [
    { portrait: 'vesper_warm', voice: 'vesper', text: { en: '* Head east through the archway, Percy. And remember—your Torn Notebook keeps every clue you read!', ar: '* اتجهي شرقاً عبر القوس يا بيرسي. وتذكري، دفترك الممزق يحفظ كل دليل تقرئينه!' } },
  ],
  ch1_tablet_1: [
    { portrait: null, voice: 'narrator', text: { en: '* (An ancient obsidian plaque reads:)\n* "THE ARCHIVE HOLDS WHAT THE SURFACE FORGOT. READ WITH PATIENCE, PERSEVERE IN THE DARK."', ar: '* (لوح أوبسيديان قديم يقول:)\n* «الأرشيف يحفظ ما نسيه العالم العلوي. اقرأ بصبر، وثابر وسط الظلام.»' } },
  ],
  ch1_puzzle_clue: [
    { portrait: null, voice: 'narrator', text: { en: '* (Engraved above the three lanterns:)\n* "FIRST, THE VIOLET INK OF MEMORY. SECOND, THE GOLD OF DAWN. THIRD, THE CYAN OF STILL WATER."', ar: '* (نقش فوق الفوانيس الثلاثة:)\n* «أولاً: الحبر البنفسجي للذكرى. ثانياً: ذهب الفجر. ثالثاً: أزرق الماء الساكن.»' } },
  ],
  ch1_puzzle_solved: [
    { portrait: null, voice: 'narrator', text: { en: '* Click! The three lanterns chime in harmony. The sealed north door to Vesper\'s Study slides open!', ar: '* تك! رنّت الفوانيس الثلاثة بتناغم ساحر. انفتح الباب الشمالي المغلق نحو مكتب فيسبر!' } },
  ],
  ch1_puzzle_wrong: [
    { portrait: null, voice: 'narrator', text: { en: '* The lanterns flicker out... Try lighting them in order: Violet (Left) -> Gold (Center) -> Cyan (Right)!', ar: '* انطفأت الفوانيس... جرّبي إشعالها بالترتيب: البنفسجي (يسار) ← الذهبي (وسط) ← الأزرق (يمين)!' } },
  ],
  vesper_study: [
    { portrait: 'vesper_proud', voice: 'vesper', text: { en: '* Splendid work with the lanterns, Percy! Few remember the old color verse.', ar: '* عمل رائع مع الفوانيس يا بيرسي! قليلون من يتذكرون لغز الألوان القديم.' } },
    { portrait: 'vesper_worried', voice: 'vesper', text: { en: '* I must tell you the truth about what lies beyond the Archive Gate... Archivist Veyl.', ar: '* يجب أن أخبرك الحقيقة عمّا ينتظر خلف بوابة الأرشيف... الأرشيفي «فيل».' } },
    { portrait: 'vesper_worried', voice: 'vesper', text: { en: '* He believes grief is what traps monsterkind. So he has begun erasing painful memories from the Underground—and he seeks a Perseverant Soul to seal them forever.', ar: '* يظن أن الحزن هو ما يسجن الوحوش. لذا بدأ يمحو الذكريات المؤلمة من تحت الأرض، ويبحث عن روح مثابرة ليختمها للأبد.' } },
    { portrait: 'vesper_warm', voice: 'vesper', text: { en: '* Please take this warm Violet Tea. Quillshade guards the Archive Gate ahead—listen closely to its strokes!', ar: '* خذي هذا الشاي البنفسجي الدافئ. «كويل شيد» يحرس بوابة الأرشيف أمامك—اصغي لحركة ريشته!' } },
  ],
  vesper_study_repeat: [
    { portrait: 'vesper_warm', voice: 'vesper', text: { en: '* Don\'t forget to touch the Save Star before crossing the Archive Gate, Percy.', ar: '* لا تنسي لمس نجمة الحفظ قبل عبور بوابة الأرشيف يا بيرسي.' } },
  ],
  quillshade_pre: [
    { portrait: 'quillshade', voice: 'quillshade', text: { en: '* HALT, UNCATALOGUED PAGE! None leave the Whispering Archive without Archivist Veyl\'s seal!', ar: '* توقفي أيتها الصفحة غير المفهرسة! لا أحد يغادر أرشيف الهمس دون ختم الأرشيفي فيل!' } },
    { portrait: 'quillshade', voice: 'quillshade', text: { en: '* Your notebook drips with stubborn ink... Let my quills judge your lines!', ar: '* دفترك يقطر بحبر عنيد... فلتَحكم ريشتي على سطورك!' } },
  ],
  quillshade_after_spare: [
    { portrait: 'quillshade', voice: 'quillshade', text: { en: '* ...You wrote my true name back into the margin. Nobody has read me so gently in decades.', ar: '* ...لقد أعدتِ كتابة اسمي الحقيقي في الهامش. لم يقرأني أحد بهذا اللطف منذ عقود.' } },
    { portrait: 'quillshade', voice: 'quillshade', text: { en: '* Pass freely into the Crystal Grotto, child of Perseverance. May your ink never dry.', ar: '* اعبرِي بسلام نحو مغارة الكريستال يا طفلة المثابرة. لا جفّ حبركِ أبداً.' } },
  ],
  quillshade_after_kill: [
    { portrait: null, voice: 'narrator', text: { en: '* Quillshade dissolves into dark smudges across the marble. The gate groans open in cold silence.', ar: '* يتلاشى «كويل شيد» إلى بقع حبر داكنة على الرخام. تنفتح البوابة بصمت بارد.' } },
  ],
  echo_flower_1: [
    { portrait: null, voice: 'narrator', text: { en: '* (The glowing Echo Flower whispers in a soft voice:)\n* "Brother Veyl, promise you\'ll write down how the stars looked when we finally see the sky..."', ar: '* (ت همس زهرة الصدى المضيئة بصوت ناعم:)\n* «أخي فيل، عدني أن تكتب كيف بدت النجوم حين نرى السماء أخيراً...»' } },
  ],
  echo_flower_2: [
    { portrait: null, voice: 'narrator', text: { en: '* (Another Echo Flower shimmers violet:)\n* "If forgetting stopped the ache, why does the library feel so hollow now?"', ar: '* (تتوهج زهرة صدى أخرى باللون البنفسجي:)\n* «إن كان النسيان يوقف الألم، فلماذا تبدو المكتبة فارغة هكذا الآن؟»' } },
  ],
  ch2_switch_solved: [
    { portrait: null, voice: 'narrator', text: { en: '* All three resonance crystals sing! The glowing crystal bridge to Bramble\'s Lantern Shop unlocks!', ar: '* غنّت بلورات الرنين الثلاث معاً! انفتح الجسر البلوري المؤدي لمتجر برامبل!' } },
  ],
  bramble_talk: [
    { portrait: 'bramble_happy', voice: 'bramble', text: { en: '* Heh! Not many travelers make it down to the Crystal Grotto anymore.', ar: '* هيه! قليل من المسافرين يصلون إلى مغارة الكريستال هذه الأيام.' } },
    { portrait: 'bramble_talk', voice: 'bramble', text: { en: '* Cinderbell guards the Clockwork Gate east of here. She\'s loud and dramatic, sure—but she just misses the old lantern festival!', ar: '* «سندربيل» تحرس البوابة الميكانيكية شرقاً. صحيح أنها صاخبة ودرامية، لكنها فقط تشتاق لمهرجان الفوانيس القديم!' } },
  ],
  cinderbell_pre: [
    { portrait: 'cinderbell', voice: 'cinderbell', text: { en: '* DING-DONG! TICK-TOCK! A human with a shining purple soul right on the hour!', ar: '* دنغ-دونغ! تك-توك! بشرية بروح بنفسجية ساطعة تمام الساعة!' } },
    { portrait: 'cinderbell', voice: 'cinderbell', text: { en: '* Keep time with my lantern chime, little scholar—or stay in the Grotto forever!', ar: '* جارِي إيقاع فانوسي يا باحثة صغيرة... أو ابقي في المغارة للأبد!' } },
  ],
  cinderbell_after_spare: [
    { portrait: 'cinderbell', voice: 'cinderbell', text: { en: '* *chime...* Oh! You actually danced to the festival rhythm! My gears haven\'t felt this warm in years!', ar: '* *رنين دافئ...* أوه! لقد رقصتِ على إيقاع المهرجان حقاً! لم تشعر تروسي بهذا الدفء منذ سنوات!' } },
    { portrait: 'cinderbell', voice: 'cinderbell', text: { en: '* Go on up to the Obsidian Sanctum, Percy. Remind Veyl why we light the lanterns in the dark!', ar: '* اصعدي نحو حرم الأوبسيديان يا بيرسي. ذكّري فيل لماذا نشعل الفوانيس في العتمة!' } },
  ],
  cinderbell_after_kill: [
    { portrait: null, voice: 'narrator', text: { en: '* The brass bell falls silent. The gears stop turning. The elevator to the Sanctum opens.', ar: '* سكت الجرس النحاسي وتوقفت التروس عن الدوران. انفتح المصعد نحو الحرم.' } },
  ],
  ch3_tablet_1: [
    { portrait: null, voice: 'narrator', text: { en: '* (A floating golden page whispers:)\n* "Entry 402: Today I erased the memory of the winter we lost Liora. The pain vanished... and so did the sound of her laugh."', ar: '* (صفحة ذهبية طافية تهمس:)\n* «تدوينة ٤٠٢: اليوم محوت ذكرى الشتاء الذي فقدنا فيه ليورا. اختفى الألم... واختفى معه صوت ضحكتها.»' } },
  ],
  ch3_tablet_2: [
    { portrait: null, voice: 'narrator', text: { en: '* (Another unwritten page trembles:)\n* "Entry 999: If I take one Perseverant Soul, I can rewrite the whole Underground without sorrow. Nobody will hurt again."', ar: '* (صفحة أخرى ترتجف:)\n* «تدوينة ٩٩٩: إن حصلت على روح مثابرة واحدة، سأعيد كتابة العالم السفلي بلا حزن. لن يتألم أحد مجدداً.»' } },
  ],
  vesper_balcony_pacifist: [
    { portrait: 'vesper_proud', voice: 'vesper', text: { en: '* You made it all the way here, Percy... without hurting a single soul.', ar: '* لقد وصلتِ إلى هنا يا بيرسي... دون أن تؤذي روحاً واحدة.' } },
    { portrait: 'vesper_warm', voice: 'vesper', text: { en: '* Veyl isn\'t evil—he is terrified of forgetting and terrified of remembering. Show him your Notebook. Show him that Perseverance means carrying both joy and sorrow forward.', ar: '* فيل ليس شريراً—إنه خائف من النسيان وخائف من التذكّر. أريه دفترك. أريه أن المثابرة تعني المضي قدماً بالفرح والحزن معاً.' } },
  ],
  vesper_balcony_neutral: [
    { portrait: 'vesper_worried', voice: 'vesper', text: { en: '* You\'ve reached the Sanctum Core, Percy. Your choices along the way were not easy... some spared, some fallen.', ar: '* وصلتِ إلى قلب الحرم يا بيرسي. خياراتك في الطريق لم تكن سهلة... بعضهم نجا وبعضهم سقط.' } },
    { portrait: 'vesper_neutral', voice: 'vesper', text: { en: '* Archivist Veyl waits just beyond these doors. Decide how your final page will be written.', ar: '* الأرشيفي فيل ينتظر خلف هذه البوابة. قرري كيف ستُكتب صفحتك الأخيرة.' } },
  ],
  vesper_balcony_genocide: [
    { portrait: 'vesper_worried', voice: 'vesper', text: { en: '* ...Percy. The ink on your notebook is no longer violet. It\'s stained with dust.', ar: '* ...بيرسي. الحبر على دفترك لم يعد بنفسجياً. لقد تلطّخ بالغبار.' } },
    { portrait: 'vesper_worried', voice: 'vesper', text: { en: '* Veyl hears what you\'ve done in the Archive and the Grotto. He won\'t hold back a single quill. May mercy still find you...', ar: '* فيل يعلم بما فعلتِه في الأرشيف والمغارة. لن يتهاون بريشة واحدة. أتمنى أن تجدك الرحمة...' } },
  ],
  veyl_pre_normal: [
    { portrait: 'veyl_masked', voice: 'veyl', text: { en: '* So... the little scribe with the Torn Notebook finally steps into the Sanctum Core.', ar: '* إذاً... الكاتبة الصغيرة ذات الدفتر الممزق وصلت أخيراً إلى قلب الحرم.' } },
    { portrait: 'veyl_masked', voice: 'veyl', text: { en: '* For a hundred years I watched monsters weep beneath a stone sky. Memories are chains, child. Let me erase the sorrow—starting with your Soul.', ar: '* لمئة عام شاهدت الوحوش تبكي تحت سماء حجرية. الذكريات قيود يا طفلة. دعيني أمحو الحزن—بدءاً بروحك.' } },
    { portrait: 'veyl_angry', voice: 'veyl', text: { en: '* Ready your violet threads, Percy! Let us see if your Perseverance outlasts the Royal Archive!', ar: '* استعدي لخيوطك البنفسجية يا بيرسي! لنرَ إن كانت مثابرتك تصمد أمام الأرشيف الملكي!' } },
  ],
  veyl_pre_genocide: [
    { portrait: 'veyl_angry', voice: 'veyl', text: { en: '* ...You tore through Quillshade. You silenced Cinderbell. You left nothing but ripped pages behind you.', ar: '* ...مزّقتِ كويل شيد. أسكتّ سندربيل. لم تتركي خلفكِ سوى صفحات ممزقة.' } },
    { portrait: 'veyl_cracked', voice: 'veyl', text: { en: '* If you wish to shatter this Underground, then face the FULL weight of every forgotten chronicle!', ar: '* إن كنتِ تريدين تحطيم هذا العالم السفلي، فواجهي الثقل الكامل لكل سجل منسي!' } },
  ],
};

export const ENEMIES = {
  inkwisp: {
    id: 'inkwisp',
    name: { en: 'Inkwisp', ar: 'طيف الحبر' },
    isBoss: false,
    hp: 36, maxHp: 36, atk: 5, def: 1, xp: 12, gold: 18,
    voice: 'quillshade',
    spareGoal: 2,
    intro: { en: '* Inkwisp spills playfully out of a dusty bookshelf!', ar: '* يقفز «طيف الحبر» بشقاوة من رفّ كتب قديم!' },
    idleTexts: [
      { en: '* Inkwisp doodles tiny stars in the air.', ar: '* يرسم طيف الحبر نجوماً صغيرة في الهواء.' },
      { en: '* Smells like parchment and lavender ink.', ar: '* تفوح رائحة الورق القديم وحبر الخزامى.' },
    ],
    speech: [
      { en: 'Blot! Blot!\nSign here!', ar: 'نقطة حبر!\nوقّعي هنا!' },
      { en: 'Your notebook\nlooks tasty!', ar: 'دفترك يبدو\nشهيّاً جداً!' },
    ],
    acts: [
      {
        id: 'check',
        label: { en: 'Check', ar: 'فحص' },
        effect: 0,
        text: { en: '* INKWISP — ATK 5 DEF 1\n* A mischievous ink spirit who just wants someone to read its doodles.', ar: '* طيف الحبر — هجوم 5، دفاع 1\n* روح حبر مشاغبة تريد فقط من يقرأ رسومها.' }
      },
      {
        id: 'doodle',
        label: { en: 'Sketch Back', ar: 'ارسمي معه' },
        effect: 1,
        text: { en: '* You sketch a glowing violet star in your notebook. Inkwisp giggles with delight!', ar: '* رسمتِ نجمة بنفسجية مضيئة في دفترك. يضحك طيف الحبر بسعادة!' }
      },
      {
        id: 'compliment',
        label: { en: 'Praise Ink', ar: 'امدحي حبره' },
        effect: 1,
        text: { en: '* You admire its shimmering violet swirls. Inkwisp swells with pride!', ar: '* أثنيتِ على دوّامات حبره البنفسجي اللامع. ينتفخ طيف الحبر فخراً!' }
      },
    ],
    patterns: ['ink_lanes', 'ink_rain'],
  },

  quillshade: {
    id: 'quillshade',
    name: { en: 'Quillshade', ar: 'كويل شيد' },
    isBoss: true,
    hp: 95, maxHp: 95, atk: 6, def: 2, xp: 45, gold: 55,
    voice: 'quillshade',
    spareGoal: 3,
    intro: { en: '* Quillshade unfurls wings of living calligraphy! The Archive Gate trembles!', ar: '* ينشر «كويل شيد» أجنحة من الخط الحي! تهتز بوابة الأرشيف!' },
    idleTexts: [
      { en: '* Quillshade traces razor-sharp verses across the dark.', ar: '* يخطّ كويل شيد سطوراً حادة في العتمة.' },
      { en: '* Its gilded nib hums with forgotten poetry.', ar: '* تطنّ ريشته المذهبة بأشعار منسية.' },
    ],
    speech: [
      { en: 'Stay inside\nthe margins!', ar: 'ابقي داخل\nالهوامش!' },
      { en: 'Veyl ordered\nno leaks!', ar: 'أمر فيل\nبكتمان كل سر!' },
      { en: 'Wait... why\nkeep writing?', ar: 'مهلاً... لماذا\nتواصلين الكتابة؟' },
    ],
    acts: [
      {
        id: 'check',
        label: { en: 'Check', ar: 'فحص' },
        effect: 0,
        text: { en: '* QUILLSHADE — ATK 6 DEF 2\n* Guardian of the Archive Gate. Longs for a reader who remembers its true verses.', ar: '* كويل شيد — هجوم 6، دفاع 2\n* حارس بوابة الأرشيف. يتوق لقارئ يتذكر أبياته الحقيقية.' }
      },
      {
        id: 'read',
        label: { en: 'Read Margin', ar: 'اقرئي الهامش' },
        effect: 1,
        text: { en: '* You read the faded poem etched along its feathers. Quillshade pauses, deeply moved!', ar: '* قرأتِ القصيدة الباهتة المنقوشة على ريشه. يتوقف كويل شيد متأثراً!' }
      },
      {
        id: 'write',
        label: { en: 'Write Name', ar: 'اكتبي اسمه' },
        effect: 1,
        text: { en: '* You write "Quillshade" carefully in your Torn Notebook. Its ink begins to shimmer GOLD!', ar: '* كتبتِ اسم «كويل شيد» بعناية في دفترك الممزق. يبدأ حبره بالتوهج بالذهب!' }
      },
      {
        id: 'steady',
        label: { en: 'Persevere', ar: 'ثابري (+دفاع)' },
        effect: 0,
        buffDef: 2,
        text: { en: '* You adjust your Cloudy Glasses and breathe steadily. Defense increased this fight!', ar: '* عدّلتِ نظارتك الضبابية وتنفستِ بثبات. ارتفع دفاعك في هذه المواجهة!' }
      },
    ],
    patterns: ['quill_sweep', 'ink_rain', 'quill_pincer'],
  },

  glimmoth: {
    id: 'glimmoth',
    name: { en: 'Glimmoth', ar: 'فراشة البلور' },
    isBoss: false,
    hp: 50, maxHp: 50, atk: 7, def: 2, xp: 20, gold: 28,
    voice: 'percy',
    spareGoal: 2,
    intro: { en: '* Glimmoth flutters down from a glowing amethyst stalactite!', ar: '* تهبط «فراشة البلور» مرفرفة من سقف المغارة المضيء!' },
    idleTexts: [
      { en: '* Sparkling violet dust drifts through the battle box.', ar: '* يتناثر غبار بنفسجي متلألئ عبر ساحة القتال.' },
      { en: '* Glimmoth is mesmerized by the glint on your glasses.', ar: '* تنبهر فراشة البلور ببريق نظارتك.' },
    ],
    speech: [
      { en: 'Shiny lens!\nPretty light!', ar: 'عدسة لامعة!\nضوء جميل!' },
      { en: 'Flutter!\nSparkle!', ar: 'رفرفة!\nتلألؤ!' },
    ],
    acts: [
      {
        id: 'check',
        label: { en: 'Check', ar: 'فحص' },
        effect: 0,
        text: { en: '* GLIMMOTH — ATK 7 DEF 2\n* Drawn to gentle light and quiet humming.', ar: '* فراشة البلور — هجوم 7، دفاع 2\n* تنجذب للضوء الهادئ والهمهمة اللطيفة.' }
      },
      {
        id: 'glint',
        label: { en: 'Tilt Glasses', ar: 'اعكسي الضوء' },
        effect: 1,
        text: { en: '* You tilt your Cloudy Glasses to cast a rainbow prism! Glimmoth spins happily!', ar: '* أملتِ نظارتك لتعكس قوس ضوء ساحر! تدور فراشة البلور بفرح!' }
      },
      {
        id: 'hum',
        label: { en: 'Hum Softly', ar: 'همهمي بلطف' },
        effect: 1,
        text: { en: '* You hum an echo-flower lullaby. Glimmoth settles down peacefully.', ar: '* همهمتِ بلحن أزهار الصدى. تهدأ فراشة البلور بسلام.' }
      },
    ],
    patterns: ['moth_sine', 'ink_lanes'],
  },

  chime_knight: {
    id: 'chime_knight',
    name: { en: 'Chime-Knight', ar: 'فارس الرنين' },
    isBoss: false,
    hp: 64, maxHp: 64, atk: 8, def: 3, xp: 26, gold: 34,
    voice: 'cinderbell',
    spareGoal: 2,
    intro: { en: '* Chime-Knight strikes its tuning-fork lance with a crisp note!', ar: '* يقرع «فارس الرنين» رمحه الموسيقي بنغمة حادة!' },
    idleTexts: [
      { en: '* Cyan soundwaves echo—remember: STAY STILL for cyan waves!', ar: '* تتردد موجات زرقاء—تذكري: اثبتي مكانك أمام الموجات الزرقاء!' },
      { en: '* Chime-Knight polishes its tiny bell helmet proudly.', ar: '* يلمّع فارس الرنين خوذته الجرسية بفخر.' },
    ],
    speech: [
      { en: 'En garde!\nStay in tune!', ar: 'استعدي!\nحافظي على الإيقاع!' },
      { en: 'Blue waves\nharm only rush!', ar: 'الموجة الزرقاء\nلا تؤذي الساكن!' },
    ],
    acts: [
      {
        id: 'check',
        label: { en: 'Check', ar: 'فحص' },
        effect: 0,
        text: { en: '* CHIME-KNIGHT — ATK 8 DEF 3\n* Uses CYAN soundwaves—stand completely still to pass right through them!', ar: '* فارس الرنين — هجوم 8، دفاع 3\n* يطلق موجات زرقاء—اثبتي مكانك تماماً لتعبر دون أذى!' }
      },
      {
        id: 'salute',
        label: { en: 'Bow Respectfully', ar: 'تحية احترام' },
        effect: 1,
        text: { en: '* You offer a courteous scholar\'s bow. Chime-Knight rings an approving chord!', ar: '* قدّمتِ تحية مهذبة. يرنّ فارس الرنين نغمة احترام!' }
      },
      {
        id: 'tap',
        label: { en: 'Match Tempo', ar: 'جارِي النغمة' },
        effect: 1,
        text: { en: '* You tap your notebook spine in perfect rhythm. Chime-Knight lowers its lance!', ar: '* نقرتِ على دفترك بنفس الإيقاع بدقة. يخفض فارس الرنين رمحه!' }
      },
    ],
    patterns: ['cyan_waves', 'quill_pincer'],
  },

  cinderbell: {
    id: 'cinderbell',
    name: { en: 'Cinderbell', ar: 'سندربيل' },
    isBoss: true,
    hp: 135, maxHp: 135, atk: 9, def: 3, xp: 75, gold: 80,
    voice: 'cinderbell',
    spareGoal: 3,
    intro: { en: '* Cinderbell swings her gilded censer! Brass chimes reverberate through the Grotto!', ar: '* تلوّح «سندربيل» بمبخرتها المذهبة! تدوي الأجراس النحاسية في أرجاء المغارة!' },
    idleTexts: [
      { en: '* Tick... tock... The lantern flame sways across the violet threads.', ar: '* تك... توك... يتأرجح لهب الفانوس فوق الخيوط البنفسجية.' },
      { en: '* Cinderbell\'s halo spins in festive golden rings.', ar: '* تدور هالة سندربيل بحلقات ذهبية احتفالية.' },
    ],
    speech: [
      { en: 'Ring-a-ling!\nLight the dark!', ar: 'رن-رن!\nأضيئوا العتمة!' },
      { en: 'No one comes\nto my festival!', ar: 'لم يعد أحد\nيحضر مهرجاني!' },
      { en: 'Wait... you\nstill remember?!', ar: 'مهلاً... هل ما\nزلتِ تتذكرين؟!' },
    ],
    acts: [
      {
        id: 'check',
        label: { en: 'Check', ar: 'فحص' },
        effect: 0,
        text: { en: '* CINDERBELL — ATK 9 DEF 3\n* Keeper of the Clockwork Gate. Lonely since the lantern festival was forgotten.', ar: '* سندربيل — هجوم 9، دفاع 3\n* حارسة البوابة الميكانيكية. تشعر بالوحدة منذ نسيان مهرجان الفوانيس.' }
      },
      {
        id: 'dance',
        label: { en: 'Step to Chime', ar: 'خطوات الإيقاع' },
        effect: 1,
        text: { en: '* You step gracefully along the threads to her bell rhythm. Cinderbell gasps happily!', ar: '* خطوتِ برشاقة على الخيوط مع رنين جرسها. تشهق سندربيل بفرح!' }
      },
      {
        id: 'lantern',
        label: { en: 'Recall Festival', ar: 'اذكري المهرجان' },
        effect: 1,
        text: { en: '* You read aloud an Echo Flower\'s memory of the Lantern Festival. Warm sparks dance around her!', ar: '* قرأتِ ذكرى مهرجان الفوانيس من زهرة الصدى. تتراقص شرارات دافئة حولها!' }
      },
      {
        id: 'steady',
        label: { en: 'Guard Focus', ar: 'تركيز (+دفاع)' },
        effect: 0,
        buffDef: 2,
        text: { en: '* You steady your stance along the silk threads. Defense boosted!', ar: '* ثبّتِ وقفتك على الخيوط الحريرية. ارتفع دفاعك!' }
      },
    ],
    patterns: ['bell_pendulum', 'cyan_waves', 'lantern_lanes'],
  },

  veyl: {
    id: 'veyl',
    name: { en: 'Archivist Veyl', ar: 'الأرشيفي فيل' },
    isBoss: true,
    isFinalBoss: true,
    hp: 210, maxHp: 210, atk: 10, def: 4, xp: 200, gold: 0,
    voice: 'veyl',
    spareGoal: 5, // 2 in Phase 1 -> triggers Phase 2! Then 3 more in Phase 2 to restore his memory!
    phase2AtActs: 2,
    phase2AtHpRatio: 0.55,
    intro: { en: '* Archivist Veyl spreads twin gilded quills. The Obsidian Sanctum resonates with your Soul!', ar: '* يفتح «الأرشيفي فيل» ريشتيه المذهّبتين. يهتز حرم الأوبسيديان على صدى روحك!' },
    idleTexts: [
      { en: '* Unwritten pages spiral like snow around the Sanctum Core.', ar: '* تدور الصفحات الفارغة كالثلج حول قلب الحرم.' },
      { en: '* Your Torn Notebook glows fiercely in your hand. You feel PERSEVERANT.', ar: '* يتوهج دفترك الممزق بقوة في يدك. تشعرين بالمثابرة.' },
    ],
    speech: [
      { en: 'Forget the ache.\nGive me the page.', ar: 'انسَي الألم.\nأعطني الصفحة.' },
      { en: 'Why cling to\nwhat hurts you?!', ar: 'لماذا تتشبثين\nبما يؤلمكِ؟!' },
      { en: 'My sister\'s laugh...\nI cannot remember...', ar: 'ضحكة أختي...\nلا أستطيع تذكرها...' },
      { en: 'NO! Four threads!\nI will NOT weep!', ar: 'لا! أربعة خيوط!\nلن أبكي مجدداً!' },
      { en: '...Liora...\nThank you, Percy.', ar: '...ليورا...\nشكراً لكِ يا بيرسي.' },
    ],
    acts: [
      {
        id: 'check',
        label: { en: 'Check', ar: 'فحص' },
        effect: 0,
        text: { en: '* ARCHIVIST VEYL — ATK 10 DEF 4\n* He tried to erase sorrow, and lost the ones he loved. Restore his memories with ACT!', ar: '* الأرشيفي فيل — هجوم 10، دفاع 4\n* حاول محو الحزن فأضاع ذكرى من أحب. استعيدي ذكرياته عبر «تصرف»!' }
      },
      {
        id: 'share_page',
        label: { en: 'Share Echoes', ar: 'شاركي الأصداء' },
        effect: 1,
        text: { en: '* You read the Echo Flower\'s vow aloud. Veyl\'s porcelain mask trembles with a hairline crack...', ar: '* قرأتِ وعد زهرة الصدى بصوت عالٍ. يرتجف قناع فيل ويظهر فيه شقّ دقيق...' }
      },
      {
        id: 'restore',
        label: { en: 'Restore Memory', ar: 'استعادة الذكرى' },
        effect: 1,
        healSelf: 4,
        text: { en: '* You hold up your Torn Notebook—violet light floods the hall! Veyl hears Liora\'s laugh again (+4 HP)!', ar: '* رفعتِ دفترك الممزق فغمر الضوء البنفسجي القاعة! يسمع فيل ضحكة أخته ليورا مجدداً (+4 حياة)!' }
      },
      {
        id: 'persevere',
        label: { en: 'Persevere!', ar: 'مثابرة! (+شفاء)' },
        effect: 0,
        healSelf: 8,
        buffDef: 2,
        text: { en: '* Your Purple Soul shines brighter across every thread! Restored 8 HP and raised DEF!', ar: '* تشتعل روحك البنفسجية عبر كل الخيوط! استعدتِ 8 حياة وارتفع دفاعك!' }
      },
    ],
    patternsPhase1: ['veyl_quills', 'quill_sweep', 'cyan_waves'],
    patternsPhase2: ['veyl_starburst', 'veyl_beams', 'veyl_quills', 'bell_pendulum'],
  },
};

export const ENDINGS = {
  pacifist: {
    id: 'pacifist',
    titleKey: 'endingPacifistTitle',
    bgTop: '#160B2E',
    bgBot: '#391D6E',
    accent: '#FFD966',
    slides: [
      {
        portrait: 'veyl_unmasked',
        text: {
          en: '* Archivist Veyl removes his cracked porcelain mask, tears shining like violet starlight.\n* "Her laugh... I remember the sound of her laugh again. Thank you, Percy."',
          ar: '* ينزع الأرشيفي فيل قناعه المتشقق، والدموع تلمع كضوء النجوم البنفسجي.\n* «ضحكتها... أتذكر صوت ضحكتها من جديد. شكراً لكِ يا بيرسي.»'
        }
      },
      {
        portrait: 'vesper_proud',
        text: {
          en: '* Vesper, Quillshade, Bramble, and Cinderbell gather beneath the glowing Sanctum windows.\n* Across the Whispering Archive, thousands of forgotten pages bloom back with warm golden ink.',
          ar: '* يجتمع فيسبر وكويل شيد وبرامبل وسندربيل تحت نوافذ الحرم المضيئة.\n* وفي أرجاء أرشيف الهمس، تزهر آلاف الصفحات المنسية بحبر ذهبي دافئ من جديد.'
        }
      },
      {
        portrait: 'percy_gentle',
        text: {
          en: '* Years later, when another child falls into the Underground, they find a Torn Notebook and Cloudy Glasses—\n* Still humming with the kindness and PERSEVERANCE of Percy.',
          ar: '* وبعد سنوات، حين يسقط طفل آخر تحت الأرض، سيجد دفتراً ممزقاً ونظارات ضبابية—\n* ما زالت تنبض بلطف ومثابرة «بيرسي» إلى الأبد.'
        }
      },
    ]
  },
  neutral: {
    id: 'neutral',
    titleKey: 'endingNeutralTitle',
    bgTop: '#0E0B1A',
    bgBot: '#241B3B',
    accent: '#C84BFF',
    slides: [
      {
        portrait: 'veyl_cracked',
        text: {
          en: '* Archivist Veyl kneels amidst drifting parchment.\n* "Perhaps... a story cannot be purely joy, nor purely dust. Go on, child of Perseverance."',
          ar: '* يجثو الأرشيفي فيل وسط الأوراق المتساقطة.\n* «لعل القصة لا يمكن أن تكون فرحاً خالصاً ولا غباراً خالصاً. امضِ في طريقك يا طفلة المثابرة.»'
        }
      },
      {
        portrait: 'vesper_worried',
        text: {
          en: '* Some lanterns burn bright in the Grotto, while a few shelves in the Archive remain quiet.\n* Vesper keeps a bookmark waiting—hoping one day every monster will be spared.',
          ar: '* بعض الفوانيس ما زالت مضيئة في المغارة، بينما صمتت بضعة رفوف في الأرشيف.\n* يحتفظ فيسبر بعلامة كتاب منتظراً—على أمل أن ينجو الجميع في رحلة قادمة.'
        }
      },
      {
        portrait: 'percy_determined',
        text: {
          en: '* Your journey ends on an unfinished page... Yet your Purple Soul lingers in the Archive.\n* (Tip: Spare every monster & boss to unlock the True Perseverance Ending!)',
          ar: '* تنتهي رحلتكِ عند صفحة لم تكتمل بعد... لكن روحكِ البنفسجية تبقى في ذاكرة الأرشيف.\n* (تلميح: اعفِ عن كل الوحوش والزعماء لفتح نهاية المثابرة الحقيقية!)'
        }
      },
    ]
  },
  genocide: {
    id: 'genocide',
    titleKey: 'endingGenocideTitle',
    bgTop: '#08030A',
    bgBot: '#26081A',
    accent: '#FF4477',
    slides: [
      {
        portrait: 'veyl_cracked',
        text: {
          en: '* Veyl\'s porcelain mask shatters completely onto the obsidian floor.\n* "...You didn\'t come to remember us. You came to close the book forever."',
          ar: '* يتحطم قناع فيل تماماً فوق أرضية الأوبسيديان.\n* «...لم تأتِ لتتذكرينا. جئتِ لتغلقي الكتاب للأبد.»'
        }
      },
      {
        portrait: null,
        text: {
          en: '* Silence falls over the Whispering Archive. No echo flowers sing in the Crystal Grotto.\n* Only black ink drips from a Torn Notebook with no names left inside.',
          ar: '* يخيّم الصمت التام على أرشيف الهمس. لم تعد أزهار الصدى تغني في مغارة الكريستال.\n* وحده الحبر الأسود يقطر من دفتر ممزق لم يبقَ فيه أي اسم.'
        }
      },
      {
        portrait: 'percy_determined',
        text: {
          en: '* DARK ENDING — SHATTERED INK.\n* Yet even torn pages can be rewritten... if you choose mercy next time.',
          ar: '* النهاية المظلمة — الحبر المحطّم.\n* لكن حتى الصفحات الممزقة يمكن إعادة كتابتها... إن اخترتِ الرحمة في المرة القادمة.'
        }
      },
    ]
  }
};
