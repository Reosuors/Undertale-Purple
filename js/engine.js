// UNDERTALE: PURPLE — Complete Authentic Undertale Game Engine
window.UTEngine = (() => {
  const SAVE_KEY = 'undertale_purple_v2_save';

  function defaultState(lang = 'ar') {
    return {
      lang,
      room: 'r0_flowers',
      x: 320,
      y: 274,
      dir: 'down',
      lv: 1,
      hp: 20,
      maxHp: 20,
      exp: 0,
      gold: 25,
      kills: 0,
      spares: 0,
      weapon: 'torn_notebook',
      armor: 'cloudy_glasses',
      items: ['violet_tea', 'star_biscuit'],
      notes: [
        {
          ar: 'سقطتُ في جبل إيبوت. نظارتي الضبابية ودفتر الملاحظات الممزق لا يزالان معي.',
          en: 'Fell into Mt. Ebott. Still have my Cloudy Glasses and Torn Notebook.',
        },
      ],
      flags: {},
      lanternSeq: [],
      unlockedChapters: [1, 2, 3],
      playTime: 0,
    };
  }

  function loadSaved() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function persistSave(st) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(st));
    } catch {}
  }

  function createEngine(canvas) {
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    let state = defaultState('ar');
    // Game modes: 'loading', 'intro', 'title', 'chapters', 'overworld', 'encounter_fx', 'battle', 'cmenu', 'save_modal', 'shop', 'ending'
    let mode = 'loading';
    let time = 0;

    // Intro cutscene state
    let introIdx = 0;
    let introTyped = 0;
    let introTypeTimer = 0;
    let introFade = 1; // 1 -> 0 fade in

    // Title & Chapter menus
    let titleIdx = 0;
    let chapIdx = 0;

    // Overworld state
    let walkFrame = 0;
    let walkTimer = 0;
    let roomFade = 0;
    let pendingTransition = null;
    let ambientParticles = [];

    // Dialogue overlay (used in overworld & scripted events)
    let dlgQueue = [];
    let dlgIdx = 0;
    let dlgTyped = 0;
    let dlgTimer = 0;
    let dlgDoneFn = null;

    // Encounter transition animation (`!!` bubble + soul flash)
    let encTimer = 0;
    let encEnemyId = null;
    let encOnFinish = null;

    // Active Battle instance
    let battle = null;

    // C-Menu state
    let cMenuIdx = 0; // 0=ITEM, 1=STAT, 2=BOOK
    let cSubOpen = false;
    let cSubIdx = 0;

    // Save Modal state
    let saveIdx = 0; // 0=Save, 1=Return
    let saveConfirmed = false;

    // Shop state
    let shopSection = 'main'; // 'main', 'buy', 'talk'
    let shopMainIdx = 0;      // 0=Buy, 1=Talk, 2=Exit
    let shopSubIdx = 0;
    let shopMsg = '';

    // Ending state
    let endingData = null;
    let endingIdx = 0;
    let endingTyped = 0;
    let endingTimer = 0;

    const heldKeys = {};

    const isAr = () => state.lang === 'ar';
    const ui = () => UTStory.UI[state.lang];

    function initParticles(kind) {
      ambientParticles = [];
      for (let i = 0; i < 24; i++) {
        ambientParticles.push({
          x: Math.random() * 640,
          y: Math.random() * 480,
          vy: -8 - Math.random() * 14,
          vx: (Math.random() - 0.5) * 10,
          sz: Math.random() < 0.5 ? 2 : 3,
          a: 0.25 + Math.random() * 0.55,
          kind,
        });
      }
    }

    function enterRoom(roomId, tx, ty, dir) {
      const r = UTMaps.ROOMS[roomId];
      if (!r) return;
      state.room = roomId;
      state.x = tx ?? r.spawn.x;
      state.y = ty ?? r.spawn.y;
      state.dir = dir ?? r.spawn.dir;
      initParticles(r.particles || 'violet');
      if (mode === 'overworld') {
        UTAudio.playTrack(r.music || 'ruins');
      }
    }

    function transitionToRoom(roomId, tx, ty, dir) {
      if (pendingTransition) return;
      pendingTransition = { roomId, tx, ty, dir, phase: 'out' };
    }

    function openDialogue(lines, onDone = null) {
      dlgQueue = lines.map(l => typeof l === 'string' ? { ar: l, en: l, voice: 'narrator' } : l);
      dlgIdx = 0;
      dlgTyped = 0;
      dlgTimer = 0;
      dlgDoneFn = onDone;
    }

    function startBattleTransition(enemyId, onFinish) {
      mode = 'encounter_fx';
      encTimer = 0;
      encEnemyId = enemyId;
      encOnFinish = onFinish;
      UTAudio.sfx.encounter();
    }

    function launchBattle(enemyId, onFinish) {
      mode = 'battle';
      battle = UTBattle.createBattle(enemyId, state, state.lang, (res) => {
        battle = null;
        if (res.outcome === 'gameover') {
          const saved = loadSaved();
          if (saved) {
            const keepLang = state.lang;
            state = Object.assign(defaultState(keepLang), saved, { lang: keepLang });
            state.hp = state.maxHp;
          } else {
            state.hp = state.maxHp;
          }
          mode = 'overworld';
          enterRoom(state.room, state.x, state.y, state.dir);
          return;
        }
        mode = 'overworld';
        const r = UTMaps.ROOMS[state.room];
        if (r) UTAudio.playTrack(r.music || 'ruins');
        if (onFinish) onFinish(res);
      });
    }

    function addNote(noteObj) {
      if (!noteObj) return;
      if (!state.notes.some(n => n.en === noteObj.en)) {
        state.notes.push(noteObj);
      }
    }

    // === SCRIPTED STORY EVENTS ===
    function runEvent(name) {
      if (name === 'patchEvent') {
        if (state.flags.patchDone) return;
        openDialogue([
          {
            portrait: 'port_patch', voice: 'patch',
            ar: '* أهلاً! أنا باتش! علامة الكتاب السعيدة!\n* تبدو جديداً تماماً في هذا العالم السفلي، أليس كذلك؟',
            en: '* Howdy! I\'m PATCH! Patch the Bookmark!\n* Golly, you\'re brand new to the Underground, aren\'tcha?',
          },
          {
            portrait: 'port_patch', voice: 'patch',
            ar: '* لا تقلق! سأعلّمك كيف تسير الأمور هنا!\n* انظر إلى قلبك البنفسجي المتلألئ... هذه هي روحك!',
            en: '* Someone ought to teach you how things work down here!\n* See that glowing purple heart? That\'s your SOUL!',
          },
          {
            portrait: 'port_patch', voice: 'patch',
            ar: '* تشارك الوحوش المحبة عبر «قطرات حبر صغيرة لطيفة»!\n* هيا... التقط أكبر قدر ممكن منها!',
            en: '* Down here, kindness is shared through little white "ink-drops"!\n* Go on—catch as many as you can!',
          },
        ], () => {
          startBattleTransition('patch_intro', () => {
            state.flags.patchDone = true;
            state.hp = state.maxHp;
            openDialogue([
              {
                portrait: 'port_vesper', voice: 'vesper',
                ar: '* يا له من مخلوق مشاغب... يضايق طفلاً بريئاً هكذا!\n* لا تخف يا صغيري. أنا فيسبر، أمين هذا الأرشيف.',
                en: '* What a dreadful little trickster, tormenting such a young soul!\n* Do not be afraid, child. I am Vesper, keeper of this Archive.',
              },
              {
                portrait: 'port_vesper', voice: 'vesper',
                ar: '* ما اسمك يا بني؟ ... «بيرسي»؟\n* يا له من اسم رائع... يليق تماماً بروح المثابرة (Perseverance)!',
                en: '* What is your name? ... "Percy"?\n* How fitting—it echoes PERSEVERANCE itself!',
              },
              {
                portrait: 'port_vesper', voice: 'vesper',
                ar: '* تعال معي عبر القوس الشمالي إلى قاعة الأرشيف.\n* وتذكّر: في القتال يمكنك استخدام «تصرف» ثم «رحمة» دون أذى!',
                en: '* Come with me through the north arch into the Archive Hall.\n* Remember: you can always ACT and show MERCY instead of fighting!',
              },
            ]);
          });
        });
      } else if (name === 'quillshadeEvent') {
        if (state.flags.quillshadeDone) {
          openDialogue([
            {
              portrait: 'port_vesper', voice: 'vesper',
              ar: '* البوابة مفتوحة نحو مغارة الكريستال يا بيرسي.\n* احتفظ بدفترك قريباً... ولا تنسَ أبداً من أنت.',
              en: '* The gate to the Crystal Caverns stands open, Percy.\n* Keep your notebook close... and never lose your kindness.',
            },
          ]);
          return;
        }
        openDialogue([
          {
            portrait: 'port_vesper', voice: 'vesper',
            ar: '* أأنت متأكد أنك تريد مغادرة الأرشيف نحو المغارة يا بيرسي؟\n* خلف هذه البوابة يحكم الأرشيفي فيل... وهو يمحو ذكريات كل من يصل إليه.',
            en: '* Are you truly determined to leave the Archive, Percy?\n* Beyond this gate waits Archivist Veyl... who erases memories to erase pain.',
          },
          {
            portrait: 'port_vesper', voice: 'vesper',
            ar: '* إذا كنتَ ستسلك هذا الطريق، عليك أولاً أن تثبت ثباتك أمام حارس البوابة «كويل شيد»!',
            en: '* If you must walk this path, prove your resolve to our gate sentinel—QUILLSHADE!',
          },
        ], () => {
          startBattleTransition('quillshade', (res) => {
            state.flags.quillshadeDone = true;
            state.flags.vesperLeftGate = true;
            addNote({
              ar: 'اجتزت بوابة الأرشيف المظلم بعد مواجهة كويل شيد.',
              en: 'Passed the Great Archive Gate after facing Quillshade.',
            });
            openDialogue([
              {
                portrait: 'port_vesper', voice: 'vesper',
                ar: res.outcome === 'spared'
                  ? '* مذهل يا بيرسي... حتى حارس البوابة احترم رحمتك ومثابرتك.\n* انطلق بسلام نحو مغارة الكريستال. سأصلي لأجلك.'
                  : '* لقد هزمت كويل شيد... أرجوك يا بيرسي، لا تدع القسوة تطفئ قلبك.\n* البوابة مفتوحة أمامك الآن.',
                en: res.outcome === 'spared'
                  ? '* Remarkable, Percy... even the Sentinel bowed to your perseverance.\n* Walk safely into the Crystal Caverns. My lantern will stay lit for you.'
                  : '* You struck down Quillshade... Please, Percy, do not let anger rule your soul.\n* The gate is open.',
              },
            ]);
          });
        });
      } else if (name === 'openShop') {
        mode = 'shop';
        shopSection = 'main';
        shopMainIdx = 0;
        shopSubIdx = 0;
        shopMsg = UTStory.BRAMBLE_SHOP.greeting[state.lang];
        UTAudio.playTrack('shop');
      } else if (name === 'cinderbellEvent') {
        if (state.flags.cinderbellDone) {
          openDialogue([
            {
              portrait: 'port_cinderbell', voice: 'cinderbell',
              ar: '* خيوطك البنفسجية أمتن مما ظننتُ يا بيرسي!\n* قاعة الصفحات غير المكتوبة أمامك شرقاً... حظاً موفقاً!',
              en: '* Your purple threads are tougher than I thought, Percy!\n* The Hall of Unwritten Pages lies east... knock some sense into Veyl for us!',
            },
          ]);
          return;
        }
        openDialogue([
          {
            portrait: 'port_cinderbell', voice: 'cinderbell',
            ar: '* قف عندك أيها الإنسان الصغير! أنا سيندربيل، حارسة الفوانيس!\n* لن أدعك تعبر إلى حرم الأوبسيديان ليمحو فيل روحك!',
            en: '* Hold it right there, human! I\'m Cinderbell, Keeper of the Lanterns!\n* I can\'t let you walk into Veyl\'s Sanctum and get erased!',
          },
          {
            portrait: 'port_cinderbell', voice: 'cinderbell',
            ar: '* آسفة يا بيرسي... لكن إن لم تتراجع، سأضطر لإيقافك بنفسي!',
            en: '* Sorry, kiddo... if you won\'t turn back, I\'ll have to stop you myself!',
          },
        ], () => {
          startBattleTransition('cinderbell', (res) => {
            state.flags.cinderbellDone = true;
            if (res.outcome === 'killed') state.flags.cinderbellKilled = true;
            addNote({
              ar: 'سيندربيل حذرتني من الأرشيفي فيل وفتحت لي الطريق نحو القاعة الكبرى.',
              en: 'Cinderbell warned me about Archivist Veyl and cleared the way east.',
            });
            if (res.outcome !== 'killed') {
              openDialogue([
                {
                  portrait: 'port_cinderbell', voice: 'cinderbell',
                  ar: '* هاه... هاه... أنت لا تستسلم أبداً، أليس كذلك؟\n* حسناً يا بيرسي... خذ هذا الوعد معك. ربما أنت فعلاً من سيعيد لفيل قلبه.',
                  en: '* Huff... you really don\'t give up, do you, Percy?\n* Alright... go east. Maybe you\'re the one who can finally reach Veyl\'s heart.',
                },
              ]);
            }
          });
        });
      } else if (name === 'judgementEvent') {
        if (state.flags.judgementDone) return;
        state.flags.judgementDone = true;
        const lines = state.kills === 0
          ? [
              {
                portrait: 'port_veyl', voice: 'veyl',
                ar: '* لقد وصلت أخيراً إلى قاعة الصفحات غير المكتوبة يا بيرسي.\n* نظرتُ في دفترك... لم تزهق روحاً واحدة طوال رحلتك.',
                en: '* At last you stand in the Hall of Unwritten Pages, Percy.\n* I have read your journey... Not a single monster fell by your hand.',
              },
              {
                portrait: 'port_veyl', voice: 'veyl',
                ar: '* مثابرةٌ نقيّة نادرة... ومع ذلك، الذكريات هي أصل كل ألم في هذا السجن.\n* سأنتظرك في حرم الأوبسيديان بالشرق لنحسم مصير هذه الصفحات.',
                en: '* Pure, unbroken perseverance... Yet memory is the root of every sorrow down here.\n* Meet me in the Obsidian Sanctum to the east. Let us finish this chapter.',
              },
            ]
          : [
              {
                portrait: 'port_veyl', voice: 'veyl',
                ar: '* لقد وصلت إلى قاعة الحكم يا بيرسي.\n* رائحة الغبار والرماد تتبع خطواتك... (LV ' + state.lv + '، قتلى: ' + state.kills + ').',
                en: '* You have reached the Hall of Judgement, Percy.\n* Dust follows your footsteps... (LV ' + state.lv + ', Kills: ' + state.kills + ').',
              },
              {
                portrait: 'port_veyl', voice: 'veyl',
                ar: '* انظر إلى ما تصنعه القسوة. لهذا يجب أن يُمحى كل شيء.\n* تقدّم إلى حرم الأوبسيديان شرقاً.',
                en: '* Behold what cruelty writes. This is why everything must be erased.\n* Step east into the Obsidian Sanctum.',
              },
            ];
        openDialogue(lines);
      } else if (name === 'finalBossEvent') {
        openDialogue([
          {
            portrait: 'port_veyl', voice: 'veyl',
            ar: '* هذا هو الحاجز الأخير يا بيرسي.\n* إن سلّمتني دفترك وروحك البنفسجية، سينعم الجميع بسلام النسيان.',
            en: '* This is the final threshold, Percy.\n* Surrender your notebook and your Purple Soul, and this world will finally know painless silence.',
          },
          {
            portrait: 'port_veyl', voice: 'veyl',
            ar: '* لن أتركك تمرّ... استعد لمواجهة سفر النسيان!',
            en: '* I will not let you pass... Face the Tome of Erasure!',
          },
        ], () => {
          startBattleTransition('veyl', (res) => {
            // Determine one of the 3 true endings!
            let endKey = 'neutral';
            if (res.outcome === 'spared' && state.kills === 0) {
              endKey = 'pacifist';
            } else if (res.outcome === 'killed' && state.kills >= 3) {
              endKey = 'genocide';
            }
            endingData = UTStory.ENDINGS[endKey];
            endingIdx = 0;
            endingTyped = 0;
            endingTimer = 0;
            mode = 'ending';
            UTAudio.playTrack(endKey === 'genocide' ? 'gameover' : 'ending');
          });
        });
      }
    }

    function interactOverworld() {
      const r = UTMaps.ROOMS[state.room];
      if (!r) return;
      const fx = state.x + (state.dir === 'right' ? 28 : state.dir === 'left' ? -28 : 0);
      const fy = state.y + (state.dir === 'down' ? 26 : state.dir === 'up' ? -26 : 0);

      // 1. Save Star
      if (r.saveStar && Math.hypot(fx - r.saveStar.x, fy - r.saveStar.y) < 42) {
        state.hp = state.maxHp;
        UTAudio.sfx.save();
        openDialogue([{ ar: r.saveStar.ar, en: r.saveStar.en, voice: 'narrator' }], () => {
          mode = 'save_modal';
          saveIdx = 0;
          saveConfirmed = false;
        });
        return;
      }

      // 2. NPCs
      for (const npc of (r.npcs || [])) {
        if (npc.showIf && !npc.showIf(state)) continue;
        if (Math.hypot(fx - npc.x, fy - npc.y) < 48) {
          if (npc.onTalk) {
            runEvent(npc.onTalk);
          } else if (npc.dialogue) {
            openDialogue(npc.dialogue);
          }
          return;
        }
      }

      // 3. Lantern Puzzle pedestals
      if (r.puzzle && !state.flags.lanternSolved) {
        for (const l of r.puzzle.lanterns) {
          if (Math.hypot(fx - l.x, fy - l.y) < 42) {
            if (!state.lanternSeq.includes(l.idx)) {
              state.lanternSeq.push(l.idx);
              UTAudio.sfx.select();
              const target = r.puzzle.order;
              let ok = true;
              for (let i = 0; i < state.lanternSeq.length; i++) {
                if (state.lanternSeq[i] !== target[i]) ok = false;
              }
              if (!ok) {
                state.lanternSeq = [];
                UTAudio.sfx.cancel();
                openDialogue([{
                  ar: '* انطفأت الفوانيس... الترتيب غير صحيح.\n* (تذكّر اللوحة: اليسار، ثم اليمين، ثم الوسط!)',
                  en: '* The lanterns flickered out... wrong order.\n* (Remember the plaque: LEFT, then RIGHT, then CENTER!)',
                }]);
              } else if (state.lanternSeq.length === target.length) {
                state.flags.lanternSolved = true;
                UTAudio.sfx.puzzle();
                openDialogue([{
                  ar: '* أضاءت الفوانيس الثلاثة بنور بنفسجي متناغم!\n* هبطت الأشواك وانفتح الطريق نحو بوابة الأرشيف!',
                  en: '* All three violet lanterns blaze in harmony!\n* Click! The spike barrier retracted!',
                }]);
              }
            }
            return;
          }
        }
      }

      // 4. Echo Flowers
      for (const ef of (r.echoFlowers || [])) {
        if (Math.hypot(fx - ef.x, fy - ef.y) < 42) {
          UTAudio.sfx.move();
          if (ef.note) addNote(ef.note);
          openDialogue([{ ar: ef.ar, en: ef.en, voice: 'vesper' }]);
          return;
        }
      }

      // 5. Inspectable props
      for (const pr of (r.props || [])) {
        if (Math.hypot(fx - pr.x, fy - pr.y) < (pr.r || 42)) {
          if (pr.pickupItem) {
            if (state.flags[pr.pickupFlag]) {
              openDialogue([{ ar: '* الطاولة فارغة الآن.', en: '* The desk is empty now.' }]);
            } else if (state.items.length < 8) {
              state.flags[pr.pickupFlag] = true;
              state.items.push(pr.pickupItem);
              UTAudio.sfx.heal();
              openDialogue([{ ar: pr.ar, en: pr.en }]);
            } else {
              openDialogue([{ ar: ui().shopFull, en: ui().shopFull }]);
            }
          } else {
            if (pr.note) addNote(pr.note);
            openDialogue([{ ar: pr.ar, en: pr.en }]);
          }
          return;
        }
      }
    }

    // === INPUT HANDLER ===
    function onKeyDown(code) {
      UTAudio.unlock();
      if (heldKeys[code]) return;
      heldKeys[code] = true;

      if (mode === 'loading') return;

      // Active Dialogue takes priority over overworld
      if (dlgQueue.length > 0) {
        const cur = dlgQueue[dlgIdx];
        const txt = cur[state.lang] || cur.en || '';
        if (code === 'KeyZ' || code === 'Enter' || code === 'Space') {
          if (dlgTyped < txt.length) {
            dlgTyped = txt.length;
          } else {
            dlgIdx++;
            if (dlgIdx >= dlgQueue.length) {
              const fn = dlgDoneFn;
              dlgQueue = [];
              dlgDoneFn = null;
              if (fn) fn();
            } else {
              dlgTyped = 0;
              dlgTimer = 0;
            }
          }
        } else if (code === 'KeyX' || code === 'ShiftLeft' || code === 'ShiftRight') {
          dlgTyped = txt.length;
        }
        return;
      }

      if (mode === 'intro') {
        const panel = UTStory.INTRO_PANELS[introIdx];
        const txt = panel[state.lang];
        if (code === 'KeyX' || code === 'Escape') {
          mode = 'title';
          UTAudio.playTrack('title');
          return;
        }
        if (code === 'KeyZ' || code === 'Enter' || code === 'Space') {
          if (introTyped < txt.length) {
            introTyped = txt.length;
          } else {
            introIdx++;
            if (introIdx >= UTStory.INTRO_PANELS.length) {
              mode = 'title';
              UTAudio.playTrack('title');
            } else {
              introTyped = 0;
              introTypeTimer = 0;
              introFade = 1;
            }
          }
        }
        return;
      }

      if (mode === 'title') {
        const hasSave = !!loadSaved();
        const opts = hasSave
          ? ['continue', 'new', 'chapters', 'lang']
          : ['new', 'chapters', 'lang'];
        if (code === 'ArrowDown' || code === 'KeyS') {
          titleIdx = (titleIdx + 1) % opts.length;
          UTAudio.sfx.move();
        } else if (code === 'ArrowUp' || code === 'KeyW') {
          titleIdx = (titleIdx - 1 + opts.length) % opts.length;
          UTAudio.sfx.move();
        } else if (code === 'KeyZ' || code === 'Enter' || code === 'Space') {
          const pick = opts[titleIdx];
          UTAudio.sfx.select();
          if (pick === 'continue') {
            const saved = loadSaved();
            const keepLang = state.lang;
            state = Object.assign(defaultState(keepLang), saved, { lang: keepLang });
            mode = 'overworld';
            enterRoom(state.room, state.x, state.y, state.dir);
          } else if (pick === 'new') {
            state = defaultState(state.lang);
            mode = 'overworld';
            enterRoom('r0_flowers', 320, 274, 'down');
            openDialogue([{
              ar: '* استيقظتَ على سرير من الأزهار الذهبية الدافئة.\n* تقدّم شمالاً نحو القوس الحجري.',
              en: '* You awaken on a bed of warm golden flowers.\n* Head north toward the stone archway.',
            }]);
          } else if (pick === 'chapters') {
            mode = 'chapters';
            chapIdx = 0;
          } else if (pick === 'lang') {
            toggleLang();
          }
        }
        return;
      }

      if (mode === 'chapters') {
        if (code === 'ArrowDown' || code === 'KeyS') {
          chapIdx = (chapIdx + 1) % 4;
          UTAudio.sfx.move();
        } else if (code === 'ArrowUp' || code === 'KeyW') {
          chapIdx = (chapIdx + 3) % 4;
          UTAudio.sfx.move();
        } else if (code === 'KeyX' || code === 'Escape') {
          mode = 'title';
          UTAudio.sfx.cancel();
        } else if (code === 'KeyZ' || code === 'Enter' || code === 'Space') {
          UTAudio.sfx.select();
          if (chapIdx === 3) { mode = 'title'; return; }
          state = defaultState(state.lang);
          mode = 'overworld';
          if (chapIdx === 0) {
            enterRoom('r0_flowers', 320, 274, 'down');
          } else if (chapIdx === 1) {
            state.flags.patchDone = true;
            state.flags.lanternSolved = true;
            state.flags.quillshadeDone = true;
            state.gold = 85;
            state.items = ['violet_tea', 'star_biscuit', 'pressed_flower'];
            enterRoom('r5_cavern_bridge', 92, 340, 'right');
          } else if (chapIdx === 2) {
            state.flags.patchDone = true;
            state.flags.lanternSolved = true;
            state.flags.quillshadeDone = true;
            state.flags.cinderbellDone = true;
            state.gold = 120;
            state.weapon = 'bound_journal';
            state.armor = 'crystal_specs';
            state.items = ['star_biscuit', 'pressed_flower', 'ink_elixir'];
            enterRoom('r8_judgement_hall', 88, 370, 'right');
          }
        }
        return;
      }

      if (mode === 'battle' && battle) {
        battle.handleKey(code);
        return;
      }

      if (mode === 'cmenu') {
        if (!cSubOpen) {
          if (code === 'ArrowDown' || code === 'KeyS') { cMenuIdx = (cMenuIdx + 1) % 3; UTAudio.sfx.move(); }
          else if (code === 'ArrowUp' || code === 'KeyW') { cMenuIdx = (cMenuIdx + 2) % 3; UTAudio.sfx.move(); }
          else if (code === 'KeyX' || code === 'KeyC' || code === 'Escape') { mode = 'overworld'; UTAudio.sfx.cancel(); }
          else if (code === 'KeyZ' || code === 'Enter' || code === 'Space') {
            cSubOpen = true;
            cSubIdx = 0;
            UTAudio.sfx.select();
          }
        } else {
          if (code === 'KeyX' || code === 'Escape') { cSubOpen = false; UTAudio.sfx.cancel(); }
          else if (cMenuIdx === 0 && state.items.length > 0) {
            if (code === 'ArrowDown' || code === 'KeyS') { cSubIdx = (cSubIdx + 1) % state.items.length; UTAudio.sfx.move(); }
            else if (code === 'ArrowUp' || code === 'KeyW') { cSubIdx = (cSubIdx - 1 + state.items.length) % state.items.length; UTAudio.sfx.move(); }
            else if (code === 'KeyZ' || code === 'Enter' || code === 'Space') {
              const id = state.items[cSubIdx];
              const it = UTStory.ITEMS[id];
              if (it) {
                if (it.type === 'heal') {
                  state.items.splice(cSubIdx, 1);
                  state.hp = Math.min(state.maxHp, state.hp + it.heal);
                  UTAudio.sfx.heal();
                  mode = 'overworld'; cSubOpen = false;
                  openDialogue([{ ar: ui().healed(it.ar.name, it.heal), en: ui().healed(it.en.name, it.heal) }]);
                } else if (it.type === 'weapon') {
                  state.items.splice(cSubIdx, 1);
                  state.weapon = it.id;
                  UTAudio.sfx.select();
                  mode = 'overworld'; cSubOpen = false;
                  openDialogue([{ ar: ui().equipped(it.ar.name), en: ui().equipped(it.en.name) }]);
                } else if (it.type === 'armor') {
                  state.items.splice(cSubIdx, 1);
                  state.armor = it.id;
                  UTAudio.sfx.select();
                  mode = 'overworld'; cSubOpen = false;
                  openDialogue([{ ar: ui().equipped(it.ar.name), en: ui().equipped(it.en.name) }]);
                }
              }
            }
          }
        }
        return;
      }

      if (mode === 'save_modal') {
        if (saveConfirmed) {
          if (code === 'KeyZ' || code === 'Enter' || code === 'KeyX' || code === 'Escape') {
            mode = 'overworld';
          }
          return;
        }
        if (code === 'ArrowLeft' || code === 'ArrowRight' || code === 'KeyA' || code === 'KeyD') {
          saveIdx = 1 - saveIdx;
          UTAudio.sfx.move();
        } else if (code === 'KeyX' || code === 'Escape') {
          mode = 'overworld';
          UTAudio.sfx.cancel();
        } else if (code === 'KeyZ' || code === 'Enter' || code === 'Space') {
          if (saveIdx === 0) {
            persistSave(state);
            saveConfirmed = true;
            UTAudio.sfx.save();
          } else {
            mode = 'overworld';
          }
        }
        return;
      }

      if (mode === 'shop') {
        const shop = UTStory.BRAMBLE_SHOP;
        if (shopSection === 'main') {
          if (code === 'ArrowDown' || code === 'KeyS') { shopMainIdx = (shopMainIdx + 1) % 3; UTAudio.sfx.move(); }
          else if (code === 'ArrowUp' || code === 'KeyW') { shopMainIdx = (shopMainIdx + 2) % 3; UTAudio.sfx.move(); }
          else if (code === 'KeyX' || code === 'Escape') {
            mode = 'overworld';
            UTAudio.playTrack('caverns');
          } else if (code === 'KeyZ' || code === 'Enter' || code === 'Space') {
            UTAudio.sfx.select();
            if (shopMainIdx === 0) { shopSection = 'buy'; shopSubIdx = 0; }
            else if (shopMainIdx === 1) { shopSection = 'talk'; shopSubIdx = 0; }
            else { mode = 'overworld'; UTAudio.playTrack('caverns'); }
          }
        } else if (shopSection === 'buy') {
          if (code === 'ArrowDown' || code === 'KeyS') { shopSubIdx = (shopSubIdx + 1) % shop.items.length; UTAudio.sfx.move(); }
          else if (code === 'ArrowUp' || code === 'KeyW') { shopSubIdx = (shopSubIdx - 1 + shop.items.length) % shop.items.length; UTAudio.sfx.move(); }
          else if (code === 'KeyX' || code === 'Escape') { shopSection = 'main'; UTAudio.sfx.cancel(); }
          else if (code === 'KeyZ' || code === 'Enter' || code === 'Space') {
            const it = UTStory.ITEMS[shop.items[shopSubIdx]];
            if (state.items.length >= 8) {
              shopMsg = ui().shopFull;
              UTAudio.sfx.cancel();
            } else if (state.gold < it.price) {
              shopMsg = ui().shopNoGold;
              UTAudio.sfx.cancel();
            } else {
              state.gold -= it.price;
              state.items.push(it.id);
              shopMsg = ui().shopBought;
              UTAudio.sfx.save();
            }
          }
        } else if (shopSection === 'talk') {
          if (code === 'ArrowDown' || code === 'KeyS') { shopSubIdx = (shopSubIdx + 1) % shop.talks.length; UTAudio.sfx.move(); }
          else if (code === 'ArrowUp' || code === 'KeyW') { shopSubIdx = (shopSubIdx - 1 + shop.talks.length) % shop.talks.length; UTAudio.sfx.move(); }
          else if (code === 'KeyX' || code === 'Escape') { shopSection = 'main'; UTAudio.sfx.cancel(); }
          else if (code === 'KeyZ' || code === 'Enter' || code === 'Space') {
            const topic = shop.talks[shopSubIdx];
            UTAudio.sfx.select();
            openDialogue(topic.lines);
          }
        }
        return;
      }

      if (mode === 'ending') {
        const p = endingData.panels[endingIdx];
        const txt = p[state.lang];
        if (code === 'KeyZ' || code === 'Enter' || code === 'Space') {
          if (endingTyped < txt.length) {
            endingTyped = txt.length;
          } else {
            endingIdx++;
            if (endingIdx >= endingData.panels.length) {
              mode = 'title';
              UTAudio.playTrack('title');
            } else {
              endingTyped = 0;
              endingTimer = 0;
            }
          }
        }
        return;
      }

      if (mode === 'overworld') {
        if (code === 'KeyZ' || code === 'Enter' || code === 'Space') {
          interactOverworld();
        } else if (code === 'KeyC' || code === 'Escape') {
          mode = 'cmenu';
          cMenuIdx = 0;
          cSubOpen = false;
          UTAudio.sfx.select();
        }
      }
    }

    function onKeyUp(code) {
      heldKeys[code] = false;
    }

    function toggleLang() {
      state.lang = state.lang === 'ar' ? 'en' : 'ar';
      document.documentElement.lang = state.lang;
      document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
      const btn = document.getElementById('btn-lang');
      if (btn) btn.textContent = state.lang === 'ar' ? 'EN' : 'AR';
      const lz = document.getElementById('lbl-z');
      const lx = document.getElementById('lbl-x');
      const lc = document.getElementById('lbl-c');
      if (lz) lz.textContent = state.lang === 'ar' ? 'تأكيد' : 'OK';
      if (lx) lx.textContent = state.lang === 'ar' ? 'رجوع' : 'BACK';
      if (lc) lc.textContent = state.lang === 'ar' ? 'قائمة' : 'MENU';
    }

    // === UPDATE LOOP ===
    function update(dt) {
      time += dt;
      state.playTime += dt;

      // Update active dialogue typewriter
      if (dlgQueue.length > 0) {
        const cur = dlgQueue[dlgIdx];
        const txt = cur[state.lang] || cur.en || '';
        if (dlgTyped < txt.length) {
          dlgTimer += dt;
          while (dlgTimer >= 0.025 && dlgTyped < txt.length) {
            dlgTimer -= 0.025;
            dlgTyped++;
            if (dlgTyped % 2 === 0 && txt[dlgTyped - 1] !== ' ') {
              UTAudio.sfx.voice(cur.voice || 'narrator');
            }
          }
        }
        return;
      }

      if (mode === 'intro') {
        introFade = Math.max(0, introFade - dt * 1.6);
        const txt = UTStory.INTRO_PANELS[introIdx][state.lang];
        if (introTyped < txt.length) {
          introTypeTimer += dt;
          while (introTypeTimer >= 0.032 && introTyped < txt.length) {
            introTypeTimer -= 0.032;
            introTyped++;
            if (introTyped % 3 === 0) UTAudio.sfx.voice('narrator');
          }
        }
        return;
      }

      if (mode === 'ending') {
        const txt = endingData.panels[endingIdx][state.lang];
        if (endingTyped < txt.length) {
          endingTimer += dt;
          while (endingTimer >= 0.03 && endingTyped < txt.length) {
            endingTimer -= 0.03;
            endingTyped++;
          }
        }
        return;
      }

      if (mode === 'encounter_fx') {
        encTimer += dt;
        if (encTimer >= 0.65) {
          launchBattle(encEnemyId, encOnFinish);
        }
        return;
      }

      if (mode === 'battle' && battle) {
        battle.update(dt, heldKeys);
        return;
      }

      if (mode === 'overworld') {
        // Ambient dust/ember particles
        for (const p of ambientParticles) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y < -10) { p.y = 490; p.x = Math.random() * 640; }
        }

        // Room fade transition
        if (pendingTransition) {
          if (pendingTransition.phase === 'out') {
            roomFade = Math.min(1, roomFade + dt * 4.5);
            if (roomFade >= 1) {
              enterRoom(pendingTransition.roomId, pendingTransition.tx, pendingTransition.ty, pendingTransition.dir);
              pendingTransition.phase = 'in';
            }
          } else {
            roomFade = Math.max(0, roomFade - dt * 4.5);
            if (roomFade <= 0) pendingTransition = null;
          }
          return;
        }

        // Player movement
        let mx = 0, my = 0;
        if (heldKeys.ArrowLeft || heldKeys.KeyA) mx -= 1;
        if (heldKeys.ArrowRight || heldKeys.KeyD) mx += 1;
        if (heldKeys.ArrowUp || heldKeys.KeyW) my -= 1;
        if (heldKeys.ArrowDown || heldKeys.KeyS) my += 1;

        const r = UTMaps.ROOMS[state.room];
        if (mx !== 0 || my !== 0) {
          if (Math.abs(mx) >= Math.abs(my)) state.dir = mx > 0 ? 'right' : 'left';
          else state.dir = my > 0 ? 'down' : 'up';

          const spd = (heldKeys.ShiftLeft || heldKeys.ShiftRight) ? 185 : 138;
          const nx = state.x + mx * spd * dt;
          const ny = state.y + my * spd * dt;

          const collides = (px, py) => {
            if (px < r.bounds.x1 || px > r.bounds.x2 || py < r.bounds.y1 || py > r.bounds.y2) {
              // Allow entering exit rectangles even if slightly outside bounds
              for (const ex of (r.exits || [])) {
                if (ex.requireFlag && !state.flags[ex.requireFlag]) continue;
                if (px >= ex.x && px <= ex.x + ex.w && py >= ex.y && py <= ex.y + ex.h) return false;
              }
              return true;
            }
            for (const c of (r.colliders || [])) {
              if (px + 12 > c.x && px - 12 < c.x + c.w && py + 6 > c.y && py - 8 < c.y + c.h) return true;
            }
            if (r.puzzle && !state.flags.lanternSolved) {
              if (px > r.puzzle.spikeX && px < r.puzzle.spikeX + r.puzzle.spikeW && py < r.puzzle.spikeY + 14) return true;
            }
            return false;
          };

          if (!collides(nx, state.y)) state.x = nx;
          if (!collides(state.x, ny)) state.y = ny;

          walkTimer += dt;
          if (walkTimer >= 0.14) {
            walkTimer = 0;
            walkFrame = (walkFrame + 1) % 4;
          }
        } else {
          walkFrame = 0;
        }

        // Check room exits
        for (const ex of (r.exits || [])) {
          if (state.x >= ex.x && state.x <= ex.x + ex.w && state.y >= ex.y && state.y <= ex.y + ex.h) {
            if (ex.requireFlag && !state.flags[ex.requireFlag]) {
              state.y += 12;
              openDialogue([{
                ar: '* البوابة مغلقة الآن.',
                en: '* The path ahead is currently sealed.',
              }]);
              return;
            }
            transitionToRoom(ex.target, ex.tx, ex.ty, ex.dir);
            return;
          }
        }

        // Check scripted triggers
        for (const tr of (r.triggers || [])) {
          if (tr.onceFlag && state.flags[tr.onceFlag]) continue;
          if (state.x >= tr.x && state.x <= tr.x + tr.w && state.y >= tr.y && state.y <= tr.y + tr.h) {
            runEvent(tr.action);
            return;
          }
        }

        // Check enemy encounters
        for (const enc of (r.encounters || [])) {
          if (enc.flag && state.flags[enc.flag]) continue;
          if (state.x >= enc.x && state.x <= enc.x + enc.w && state.y >= enc.y && state.y <= enc.y + enc.h) {
            state.flags[enc.flag] = true;
            startBattleTransition(enc.enemy);
            return;
          }
        }
      }
    }

    // === RENDERING HELPERS ===
    function drawUTBox(x, y, w, h) {
      ctx.fillStyle = '#000000';
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.strokeRect(x, y, w, h);
    }

    function drawDialogueBox() {
      const cur = dlgQueue[dlgIdx];
      if (!cur) return;
      // Classic Undertale rule: put dialogue box at TOP if Percy is in bottom half of room!
      const putTop = (mode === 'overworld' && state.y > 305);
      const bx = 32, by = putTop ? 18 : 318, bw = 576, bh = 144;
      drawUTBox(bx, by, bw, bh);

      const portImg = cur.portrait ? UTAssets.get(cur.portrait) : null;
      let textLeft = bx + 22;
      let textRight = bx + bw - 22;
      if (portImg) {
        if (isAr()) {
          ctx.drawImage(portImg, bx + bw - 126, by + 16, 112, 112);
          textRight = bx + bw - 140;
        } else {
          ctx.drawImage(portImg, bx + 14, by + 16, 112, 112);
          textLeft = bx + 140;
        }
      }

      const txt = (cur[state.lang] || cur.en || '').slice(0, dlgTyped);
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.font = isAr() ? '700 20px Cairo, sans-serif' : '15px "Press Start 2P", monospace';
      ctx.textAlign = isAr() ? 'right' : 'left';
      ctx.direction = isAr() ? 'rtl' : 'ltr';
      const maxW = textRight - textLeft;
      const lines = UTBattle.wrapText(ctx, txt, maxW);
      lines.slice(0, 4).forEach((ln, i) => {
        ctx.fillText(ln, isAr() ? textRight : textLeft, by + 40 + i * 29);
      });
      ctx.restore();
    }

    function drawTitleLogo(yCenter) {
      ctx.save();
      ctx.textAlign = 'center';
      // Pure Undertale iconic bold white spaced pixel block title!
      ctx.fillStyle = '#ffffff';
      ctx.font = '46px "Press Start 2P", monospace';
      ctx.fillText('UNDERTALE', 320, yCenter);

      // Subtle purple heart accent centered cleanly below logo!
      ctx.drawImage(UTSprites.heart20, 320 - 16, yCenter + 14);

      ctx.fillStyle = '#d46bff';
      ctx.font = '24px "Press Start 2P", monospace';
      ctx.fillText('PURPLE', 320, yCenter + 80);

      if (isAr()) {
        ctx.fillStyle = '#cccccc';
        ctx.font = '800 18px Cairo, sans-serif';
        ctx.fillText('أندرتيل: قصة روح المثابرة (بيرسي)', 320, yCenter + 114);
      } else {
        ctx.fillStyle = '#aaaaaa';
        ctx.font = '11px "Press Start 2P", monospace';
        ctx.fillText('THE STORY OF PERSEVERANCE', 320, yCenter + 108);
      }
      ctx.restore();
    }

    // === MAIN DRAW ===
    function draw() {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, 640, 480);

      if (mode === 'loading') {
        ctx.fillStyle = '#ffffff';
        ctx.font = '14px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('LOADING...', 320, 240);
        return;
      }

      if (mode === 'intro') {
        const panel = UTStory.INTRO_PANELS[introIdx];
        const img = UTAssets.get(panel.img);
        if (img) {
          ctx.drawImage(img, 120, 38, 400, 266);
          ctx.strokeStyle = '#6e3d14';
          ctx.lineWidth = 4;
          ctx.strokeRect(120, 38, 400, 266);
        }
        // Classic sepia Undertale narration text below panel
        const shown = panel[state.lang].slice(0, introTyped);
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.font = isAr() ? '700 21px Cairo, sans-serif' : '15px "Press Start 2P", monospace';
        ctx.textAlign = isAr() ? 'right' : 'center';
        ctx.direction = isAr() ? 'rtl' : 'ltr';
        const lines = UTBattle.wrapText(ctx, shown, 520);
        lines.forEach((ln, i) => {
          ctx.fillText(ln, isAr() ? 570 : 320, 352 + i * 32);
        });
        ctx.fillStyle = '#666666';
        ctx.font = isAr() ? '700 13px Cairo, sans-serif' : '10px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.direction = 'ltr';
        ctx.direction = isAr() ? 'rtl' : 'ltr';
        ctx.fillText(isAr() ? 'اضغط Z للمتابعة  ·  X للتخطي' : '[Z] CONTINUE   ·   [X] SKIP', 320, 462);
        ctx.restore();

        if (introFade > 0) {
          ctx.fillStyle = `rgba(0,0,0,${introFade})`;
          ctx.fillRect(0, 0, 640, 480);
        }
        return;
      }

      if (mode === 'title') {
        drawTitleLogo(138);
        const hasSave = !!loadSaved();
        const opts = hasSave
          ? [
              { id: 'continue', label: ui().continue },
              { id: 'new', label: ui().newGame },
              { id: 'chapters', label: ui().chapters },
              { id: 'lang', label: ui().langSwitch },
            ]
          : [
              { id: 'new', label: ui().newGame },
              { id: 'chapters', label: ui().chapters },
              { id: 'lang', label: ui().langSwitch },
            ];

        ctx.save();
        ctx.textAlign = 'center';
        ctx.font = isAr() ? '800 22px Cairo, sans-serif' : '17px "Press Start 2P", monospace';
        opts.forEach((o, i) => {
          const y = 304 + i * 40;
          const sel = i === titleIdx;
          ctx.fillStyle = sel ? '#ffff00' : '#ffffff';
          ctx.fillText(o.label, 320, y);
          if (sel) {
            const w = ctx.measureText(o.label).width;
            ctx.drawImage(UTSprites.heart16, Math.round(320 - w / 2 - 28), y - 15);
          }
        });

        ctx.fillStyle = '#666666';
        ctx.font = isAr() ? '700 13px Cairo, sans-serif' : '10px "Press Start 2P", monospace';
        ctx.direction = isAr() ? 'rtl' : 'ltr';
        ctx.fillText(isAr() ? 'Z تأكيد  ·  X رجوع  ·  C القائمة' : '[Z] CONFIRM  ·  [X] BACK  ·  [C] MENU', 320, 466);
        ctx.restore();
        return;
      }

      if (mode === 'chapters') {
        drawTitleLogo(110);
        const list = [...ui().chapterNames, ui().back];
        ctx.save();
        ctx.textAlign = 'center';
        ctx.font = isAr() ? '800 20px Cairo, sans-serif' : '14px "Press Start 2P", monospace';
        list.forEach((lbl, i) => {
          const y = 278 + i * 44;
          const sel = i === chapIdx;
          ctx.fillStyle = sel ? '#ffff00' : '#ffffff';
          ctx.fillText(lbl, 320, y);
          if (sel) {
            const w = ctx.measureText(lbl).width;
            ctx.drawImage(UTSprites.heart16, Math.round(320 - w / 2 - 26), y - 14);
          }
        });
        ctx.restore();
        return;
      }

      if (mode === 'battle' && battle) {
        battle.draw(ctx);
        return;
      }

      if (mode === 'shop') {
        // === AUTHENTIC UNDERTALE SHOP SCREEN ===
        const bg = UTAssets.get('room_shop');
        if (bg) ctx.drawImage(bg, 0, 0, 640, 250, 0, 0, 640, 250);
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(0, 0, 640, 250);
        // Wooden shop counter + big Bramble shopkeeper portrait!
        const port = UTAssets.get('port_bramble');
        if (port) {
          ctx.drawImage(port, 236, 46, 168, 168);
        }
        ctx.fillStyle = '#4e2918';
        ctx.fillRect(0, 204, 640, 44);
        ctx.fillStyle = '#7c4529';
        ctx.fillRect(0, 204, 640, 8);

        // Twin classic Undertale bottom shop boxes
        drawUTBox(10, 252, 412, 218);
        drawUTBox(428, 252, 202, 218);

        const shop = UTStory.BRAMBLE_SHOP;
        // Right box: Main menu + Gold / Bag
        ctx.save();
        const mainLabels = [ui().shopBuy, ui().shopTalk, ui().shopExit];
        ctx.font = isAr() ? '800 20px Cairo, sans-serif' : '15px "Press Start 2P", monospace';
        ctx.textAlign = isAr() ? 'right' : 'left';
        ctx.direction = isAr() ? 'rtl' : 'ltr';
        mainLabels.forEach((lbl, i) => {
          const y = 295 + i * 36;
          const sel = shopSection === 'main' && shopMainIdx === i;
          ctx.fillStyle = sel ? '#ffff00' : '#ffffff';
          ctx.fillText(lbl, isAr() ? 592 : 464, y);
          if (sel) {
            ctx.drawImage(UTSprites.heart16, isAr() ? 600 : 440, y - 14);
          }
        });
        ctx.direction = 'ltr';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#ffff00';
        ctx.font = '13px "Press Start 2P", monospace';
        ctx.fillText(`${state.gold}G`, 448, 434);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(`${state.items.length}/8`, 554, 434);
        ctx.restore();

        // Left box: Greeting OR Buy list OR Talk topics
        ctx.save();
        ctx.textAlign = isAr() ? 'right' : 'left';
        ctx.direction = isAr() ? 'rtl' : 'ltr';
        if (shopSection === 'main') {
          ctx.fillStyle = '#ffffff';
          ctx.font = isAr() ? '700 19px Cairo, sans-serif' : '14px "Press Start 2P", monospace';
          const lines = UTBattle.wrapText(ctx, shopMsg, 370);
          lines.forEach((ln, i) => ctx.fillText(ln, isAr() ? 402 : 30, 294 + i * 30));
        } else if (shopSection === 'buy') {
          ctx.font = isAr() ? '700 17px Cairo, sans-serif' : '12px "Press Start 2P", monospace';
          shop.items.forEach((id, i) => {
            const it = UTStory.ITEMS[id];
            const y = 286 + i * 31;
            const sel = i === shopSubIdx;
            ctx.fillStyle = sel ? '#ffff00' : '#ffffff';
            const line = `${it.price}G - ${it[state.lang].name}`;
            ctx.fillText(line, isAr() ? 388 : 50, y);
            if (sel) ctx.drawImage(UTSprites.heart16, isAr() ? 396 : 26, y - 13);
          });
          const curItem = UTStory.ITEMS[shop.items[shopSubIdx]];
          if (curItem) {
            ctx.fillStyle = '#d4b8ff';
            ctx.font = isAr() ? '700 14px Cairo, sans-serif' : '10px "Press Start 2P", monospace';
            ctx.fillText(curItem[state.lang].desc, isAr() ? 402 : 26, 456);
          }
        } else if (shopSection === 'talk') {
          ctx.font = isAr() ? '700 19px Cairo, sans-serif' : '13px "Press Start 2P", monospace';
          shop.talks.forEach((t, i) => {
            const y = 296 + i * 40;
            const sel = i === shopSubIdx;
            ctx.fillStyle = sel ? '#ffff00' : '#ffffff';
            ctx.fillText(t.title[state.lang], isAr() ? 388 : 52, y);
            if (sel) ctx.drawImage(UTSprites.heart16, isAr() ? 396 : 26, y - 14);
          });
        }
        ctx.restore();

        if (dlgQueue.length > 0) drawDialogueBox();
        return;
      }

      if (mode === 'ending' && endingData) {
        const p = endingData.panels[endingIdx];
        const img = UTAssets.get(p.img);
        if (img) {
          ctx.drawImage(img, 120, 44, 400, 250);
          ctx.strokeStyle = endingData.color;
          ctx.lineWidth = 4;
          ctx.strokeRect(120, 44, 400, 250);
        }
        ctx.save();
        ctx.textAlign = 'center';
        ctx.fillStyle = endingData.color;
        ctx.font = isAr() ? '800 20px Cairo, sans-serif' : '14px "Press Start 2P", monospace';
        ctx.fillText(endingData.title[state.lang], 320, 28);

        const shown = p[state.lang].slice(0, endingTyped);
        ctx.fillStyle = '#ffffff';
        ctx.font = isAr() ? '700 19px Cairo, sans-serif' : '13px "Press Start 2P", monospace';
        ctx.textAlign = isAr() ? 'right' : 'center';
        ctx.direction = isAr() ? 'rtl' : 'ltr';
        const lines = UTBattle.wrapText(ctx, shown, 540);
        lines.forEach((ln, i) => ctx.fillText(ln, isAr() ? 575 : 320, 336 + i * 30));
        ctx.restore();
        return;
      }

      // === OVERWORLD RENDERING (Real 16-bit Pixel Art Room + Y-Sorted Sprites!) ===
      const r = UTMaps.ROOMS[state.room];
      if (r) {
        const bgImg = UTAssets.get(r.bg);
        if (bgImg) ctx.drawImage(bgImg, 0, 0, 640, 480);

        // Spike barrier if puzzle room
        if (r.puzzle) {
          UTSprites.drawSpikes(ctx, r.puzzle.spikeX, r.puzzle.spikeY, r.puzzle.spikeW, !!state.flags.lanternSolved);
        }

        // Save Star
        if (r.saveStar) {
          UTSprites.drawSaveStar(ctx, r.saveStar.x, r.saveStar.y, time);
        }

        // Echo Flowers
        for (const ef of (r.echoFlowers || [])) {
          UTSprites.drawEchoFlower(ctx, ef.x, ef.y, time);
        }

        // Collect Y-sorted drawables (Percy, NPCs, Lanterns)
        const drawables = [];
        if (r.puzzle) {
          for (const l of r.puzzle.lanterns) {
            const lit = !!state.flags.lanternSolved || state.lanternSeq.includes(l.idx);
            drawables.push({ y: l.y, draw: () => UTSprites.drawLantern(ctx, l.x, l.y, lit, time) });
          }
        }
        for (const npc of (r.npcs || [])) {
          if (npc.showIf && !npc.showIf(state)) continue;
          const spr = UTSprites.npcSprites[npc.sprite];
          if (spr) {
            drawables.push({
              y: npc.y,
              draw: () => {
                // Ground shadow
                ctx.fillStyle = 'rgba(0,0,0,0.4)';
                ctx.beginPath();
                ctx.ellipse(npc.x, npc.y + 2, 16, 6, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.drawImage(spr, Math.round(npc.x - spr.width / 2), Math.round(npc.y - spr.height + 4));
              },
            });
          }
        }

        // Percy!
        const pFrames = UTSprites.percyFrames[state.dir] || UTSprites.percyFrames.down;
        const pSpr = pFrames[walkFrame % pFrames.length];
        drawables.push({
          y: state.y,
          draw: () => {
            ctx.fillStyle = 'rgba(0,0,0,0.42)';
            ctx.beginPath();
            ctx.ellipse(state.x, state.y + 2, 14, 5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.drawImage(pSpr, Math.round(state.x - pSpr.width / 2), Math.round(state.y - pSpr.height + 4));
          },
        });

        drawables.sort((a, b) => a.y - b.y);
        for (const d of drawables) d.draw();

        // Judgement Hall Iconic Foreground Silhouette Pillars (Percy walks BEHIND them!)
        if (r.foregroundPillars) {
          ctx.fillStyle = 'rgba(10, 6, 18, 0.92)';
          for (const pil of r.foregroundPillars) {
            ctx.fillRect(pil.x, 0, pil.w, 480);
          }
        }

        // Ambient floating particles
        for (const p of ambientParticles) {
          ctx.fillStyle = p.kind === 'gold' ? `rgba(255, 224, 102, ${p.a})`
            : p.kind === 'cyan' ? `rgba(88, 238, 255, ${p.a})`
            : `rgba(216, 112, 255, ${p.a})`;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), p.sz, p.sz);
        }

        // Encounter `!!` bubble + soul flash
        if (mode === 'encounter_fx') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(state.x - 16, state.y - 76, 32, 24);
          ctx.fillStyle = '#000000';
          ctx.font = 'bold 16px "Press Start 2P", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('!!', state.x, state.y - 58);
          if (encTimer > 0.28) {
            if (Math.floor(encTimer * 24) % 2 === 0) {
              ctx.fillStyle = '#000000';
              ctx.fillRect(0, 0, 640, 480);
              ctx.drawImage(UTSprites.heart16, Math.round(state.x - 8), Math.round(state.y - 24));
            }
          }
        }

        // Room fade
        if (roomFade > 0) {
          ctx.fillStyle = `rgba(0,0,0,${roomFade})`;
          ctx.fillRect(0, 0, 640, 480);
        }
      }

      // === CLASSIC UNDERTALE TWIN-BOX C-MENU ===
      if (mode === 'cmenu') {
        // Top-left stat summary box
        drawUTBox(24, 24, 152, 116);
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.direction = 'ltr';
        ctx.font = isAr() ? '800 18px Cairo, sans-serif' : '14px "Press Start 2P", monospace';
        ctx.fillText(ui().heroName, 38, 52);
        ctx.font = '11px "Press Start 2P", monospace';
        ctx.fillText(`LV  ${state.lv}`, 38, 78);
        ctx.fillText(`HP  ${state.hp}/${state.maxHp}`, 38, 100);
        ctx.fillText(`G   ${state.gold}`, 38, 122);

        // Bottom-left action box (ITEM / STAT / BOOK)
        drawUTBox(24, 152, 152, 142);
        const cLabels = [ui().menuItem, ui().menuStat, ui().menuBook];
        ctx.font = isAr() ? '800 18px Cairo, sans-serif' : '14px "Press Start 2P", monospace';
        cLabels.forEach((lbl, i) => {
          const y = 190 + i * 38;
          ctx.fillStyle = (cMenuIdx === i) ? '#ffff00' : '#ffffff';
          ctx.fillText(lbl, 60, y);
          if (cMenuIdx === i) ctx.drawImage(UTSprites.heart16, 36, y - 14);
        });

        // Right-hand detail box when open
        if (cSubOpen) {
          drawUTBox(188, 24, 424, 340);
          ctx.textAlign = isAr() ? 'right' : 'left';
          ctx.direction = isAr() ? 'rtl' : 'ltr';
          if (cMenuIdx === 0) {
            // ITEMS
            if (!state.items.length) {
              ctx.fillStyle = '#ffffff';
              ctx.font = isAr() ? '700 18px Cairo, sans-serif' : '13px "Press Start 2P", monospace';
              ctx.fillText(ui().noItems, isAr() ? 588 : 212, 68);
            } else {
              ctx.font = isAr() ? '700 18px Cairo, sans-serif' : '13px "Press Start 2P", monospace';
              state.items.forEach((id, i) => {
                const it = UTStory.ITEMS[id];
                const y = 62 + i * 32;
                ctx.fillStyle = i === cSubIdx ? '#ffff00' : '#ffffff';
                ctx.fillText(it ? it[state.lang].name : id, isAr() ? 566 : 238, y);
                if (i === cSubIdx) ctx.drawImage(UTSprites.heart16, isAr() ? 576 : 212, y - 13);
              });
              const cur = UTStory.ITEMS[state.items[cSubIdx]];
              if (cur) {
                ctx.fillStyle = '#d4b8ff';
                ctx.font = isAr() ? '700 15px Cairo, sans-serif' : '10px "Press Start 2P", monospace';
                ctx.fillText(cur[state.lang].desc, isAr() ? 588 : 212, 344);
              }
            }
          } else if (cMenuIdx === 1) {
            // STAT
            const wp = UTStory.ITEMS[state.weapon];
            const ar = UTStory.ITEMS[state.armor];
            ctx.fillStyle = '#ffffff';
            ctx.font = isAr() ? '800 19px Cairo, sans-serif' : '14px "Press Start 2P", monospace';
            const rows = [
              `"${ui().heroName}" — LV ${state.lv}`,
              `HP: ${state.hp} / ${state.maxHp}    EXP: ${state.exp}`,
              `${ui().weapon}: ${wp ? wp[state.lang].name : '-'}`,
              `${ui().armor}: ${ar ? ar[state.lang].name : '-'}`,
              `${ui().spares}: ${state.spares}    ${ui().kills}: ${state.kills}`,
            ];
            rows.forEach((ln, i) => ctx.fillText(ln, isAr() ? 588 : 212, 72 + i * 44));
          } else if (cMenuIdx === 2) {
            // TORN NOTEBOOK LORE LOG
            ctx.fillStyle = '#d870ff';
            ctx.font = isAr() ? '800 18px Cairo, sans-serif' : '13px "Press Start 2P", monospace';
            ctx.fillText(isAr() ? 'دفتر بيرسي الممزق:' : 'PERCY\'S TORN NOTEBOOK:', isAr() ? 588 : 212, 60);
            ctx.fillStyle = '#ffffff';
            ctx.font = isAr() ? '700 15px Cairo, sans-serif' : '11px "Press Start 2P", monospace';
            let ny = 96;
            state.notes.slice(-5).forEach((n) => {
              const lines = UTBattle.wrapText(ctx, '* ' + n[state.lang], 376);
              lines.forEach(ln => { ctx.fillText(ln, isAr() ? 588 : 212, ny); ny += 24; });
              ny += 8;
            });
          }
        }
        ctx.restore();
      }

      // === CLASSIC UNDERTALE SAVE STAR MODAL ===
      if (mode === 'save_modal') {
        drawUTBox(112, 134, 416, 178);
        const rName = UTMaps.ROOMS[state.room]?.name[state.lang] || '';
        ctx.save();
        ctx.fillStyle = saveConfirmed ? '#ffff00' : '#ffffff';
        ctx.font = isAr() ? '800 20px Cairo, sans-serif' : '15px "Press Start 2P", monospace';
        ctx.textAlign = 'left';
        ctx.direction = 'ltr';
        ctx.fillText(ui().heroName, 144, 176);
        ctx.fillText(`LV ${state.lv}`, 340, 176);

        ctx.textAlign = isAr() ? 'right' : 'left';
        ctx.direction = isAr() ? 'rtl' : 'ltr';
        ctx.fillText(rName, isAr() ? 496 : 144, 218);

        if (saveConfirmed) {
          ctx.textAlign = 'center';
          ctx.fillText(ui().savedMsg, 320, 276);
        } else {
          ctx.textAlign = 'left';
          ctx.direction = 'ltr';
          ctx.fillStyle = saveIdx === 0 ? '#ffff00' : '#ffffff';
          ctx.fillText(ui().save, 182, 276);
          if (saveIdx === 0) ctx.drawImage(UTSprites.heart16, 156, 262);

          ctx.fillStyle = saveIdx === 1 ? '#ffff00' : '#ffffff';
          ctx.fillText(ui().returnBtn, 366, 276);
          if (saveIdx === 1) ctx.drawImage(UTSprites.heart16, 340, 262);
        }
        ctx.restore();
      }

      // Active dialogue overlay
      if (dlgQueue.length > 0) {
        drawDialogueBox();
      }
    }

    // Boot assets then launch straight into authentic Sepia Intro Cutscene!
    UTAssets.loadAll().then(() => {
      mode = 'intro';
      introIdx = 0;
      introTyped = 0;
      introFade = 1;
      UTAudio.playTrack('intro');
    });

    // Clean programmatic handle for automated Playwright verification
    window.UT_DEBUG = {
      getMode: () => mode,
      getState: () => state,
      setLang: (l) => { if (state.lang !== l) toggleLang(); },
      goTitle: () => { dlgQueue = []; battle = null; mode = 'title'; UTAudio.playTrack('title'); },
      goIntro: (idx = 0) => {
        dlgQueue = []; battle = null; mode = 'intro';
        introIdx = idx; introTyped = 999; introFade = 0;
      },
      goRoom: (roomId, x, y, dir) => {
        dlgQueue = []; battle = null; mode = 'overworld';
        enterRoom(roomId, x, y, dir);
      },
      showVesperTalk: () => {
        state.flags.patchDone = true;
        dlgQueue = []; battle = null; mode = 'overworld';
        enterRoom('r1_patch', 265, 265, 'left');
        openDialogue([
          {
            portrait: 'port_vesper', voice: 'vesper',
            ar: '* لا تقلق يا بيرسي... اسمك قريب جداً من Perseverance — المثابرة!\n* خيوطك البنفسجية سترشدك في هذا الأرشيف. تذكّر الرحمة دائماً!',
            en: '* Do not fret, Percy... your name echoes PERSEVERANCE itself!\n* Your purple threads will guide you through this Archive.',
          },
        ]);
        dlgTyped = 999;
      },
      startBattle: (enemyId, subMode = 'dodge', phase2 = false) => {
        dlgQueue = [];
        launchBattle(enemyId, () => {});
        if (phase2 && battle) battle.forcePhase2();
        if (subMode === 'dodge' && battle) {
          battle.forceDodge();
        } else if (subMode === 'fight' && battle) {
          battle.forceFightAim();
        }
      },
      openShop: () => {
        dlgQueue = []; battle = null;
        enterRoom('r6_bramble_shop', 320, 290, 'up');
        runEvent('openShop');
      },
      pressKey: (code) => { onKeyDown(code); setTimeout(() => onKeyUp(code), 60); },
    };

    return { update, draw, onKeyDown, onKeyUp, toggleLang };
  }

  return { createEngine };
})();
