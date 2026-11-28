// UNDERTALE: PURPLE — Exact Authentic Undertale Purple-Soul Battle System
window.UTBattle = (() => {
  // Helper: clean word-wrap supporting both Arabic RTL and English LTR on Canvas2D
  function wrapText(ctx, text, maxWidth) {
    const paragraphs = String(text || '').split('\n');
    const lines = [];
    for (const para of paragraphs) {
      const words = para.split(' ');
      let cur = '';
      for (const w of words) {
        const test = cur ? cur + ' ' + w : w;
        if (ctx.measureText(test).width > maxWidth && cur) {
          lines.push(cur);
          cur = w;
        } else {
          cur = test;
        }
      }
      if (cur || para === '') lines.push(cur);
    }
    return lines;
  }

  function createBattle(enemyId, state, lang, onFinish) {
    const def = UTStory.ENEMIES[enemyId];
    const isAr = () => state.lang === 'ar';
    const ui = () => UTStory.UI[state.lang];

    const b = {
      enemyId,
      def,
      hp: def.hp,
      maxHp: def.hp,
      phase: 1,
      sparePoints: 0,
      turnCount: 0,
      canSpare: false,

      // States: 'menu', 'submenu', 'fight_aim', 'fight_anim', 'message', 'enemy_speech', 'dodge', 'victory', 'spared', 'gameover'
      mode: def.scriptedIntro ? 'enemy_speech' : 'menu',
      btnIndex: 0,      // 0=FIGHT, 1=ACT, 2=ITEM, 3=MERCY
      subType: null,    // 'act', 'item', 'mercy'
      subIndex: 0,

      // Smoothly animated sharp white battle box
      boxW: 576,
      targetBoxW: 576,
      boxY: 246,
      boxH: 142,

      // Narrator text inside battle box
      flavorText: def[state.lang].intro,
      typedChars: 0,
      typeTimer: 0,
      afterMessageFn: null,

      // Enemy speech bubble
      speechText: '',
      speechTyped: 0,
      speechTimer: 0,
      speechDoneWait: 0,

      // FIGHT eye-bar state
      aimPos: 0,       // 0..1
      aimDir: 1,
      aimSpeed: 1.15,
      slashTimer: 0,
      lastDamage: 0,
      enemyShake: 0,
      showEnemyHpTimer: 0,
      dustParticles: [],
      sparedAlpha: 1,

      // Purple Soul Dodge Phase
      rails: 3,
      railIndex: 1,
      soulX: 320,
      soulY: 317,
      prevSoulX: 320,
      prevSoulY: 317,
      soulMoving: false,
      soulTrail: [],
      invTimer: 0,
      dodgeTimer: 0,
      dodgeDuration: 5.2,
      bullets: [],
      warnings: [],
      spawnAccum: 0,
      patternName: 'ink_lanes',

      // Patch scripted intro state
      patchStage: 0, // 0=kindness drops, 1=evil ring, 2=vesper flame rescue!
      vesperFlameX: 660,

      // Game over heart-shatter state
      goTimer: 0,
      goShards: [],
      goCracked: false,
      goShattered: false,

      time: 0,
      finished: false,
    };

    if (def.scriptedIntro) {
      b.speechText = def.speeches[state.lang][0];
      b.targetBoxW = 300;
    }

    UTAudio.playTrack(def.music || 'battle');

    function setBoxMessage(text, nextFn) {
      b.mode = 'message';
      b.targetBoxW = 576;
      b.flavorText = text;
      b.typedChars = 0;
      b.typeTimer = 0;
      b.afterMessageFn = nextFn;
    }

    function startEnemySpeech(overrideText = null) {
      b.mode = 'enemy_speech';
      const list = def.speeches[state.lang];
      b.speechText = overrideText || list[b.turnCount % list.length];
      b.speechTyped = 0;
      b.speechTimer = 0;
      b.speechDoneWait = 0;
      b.targetBoxW = (b.phase === 2) ? 360 : 320;
    }

    function getRailY(idx) {
      const pad = 28;
      const top = b.boxY + pad;
      const bot = b.boxY + b.boxH - pad;
      if (b.rails <= 1) return (top + bot) / 2;
      return top + (idx / (b.rails - 1)) * (bot - top);
    }

    function startDodge() {
      b.mode = 'dodge';
      b.rails = (def.finalBoss && b.phase === 2) ? 4 : 3;
      b.railIndex = Math.floor(b.rails / 2);
      b.soulX = 320;
      b.soulY = getRailY(b.railIndex);
      b.prevSoulX = b.soulX;
      b.prevSoulY = b.soulY;
      b.soulTrail = [];
      b.bullets = [];
      b.warnings = [];
      b.spawnAccum = 0;
      b.dodgeTimer = 0;
      b.dodgeDuration = def.scriptedIntro ? 7.5 : (def.finalBoss ? 6.2 : 5.0);
      const pats = def.patterns;
      b.patternName = pats[b.turnCount % pats.length];
      if (def.finalBoss && b.phase === 2 && b.turnCount % 2 === 1) {
        b.patternName = 'veyl_lasers';
      }
      b.targetBoxW = (b.patternName === 'color_waves' || b.phase === 2) ? 360 : 320;

      if (def.scriptedIntro) {
        b.patchStage = 0;
        // 3 slow white "kindness pellets" descending toward Percy
        for (let i = -1; i <= 1; i++) {
          b.bullets.push({
            kind: 'pellet', x: 320 + i * 38, y: b.boxY + 14,
            vx: -i * 10, vy: 42, r: 6, color: '#ffffff',
          });
        }
      }
    }

    function returnToMenu() {
      b.turnCount++;
      b.mode = 'menu';
      b.subType = null;
      b.targetBoxW = 576;
      b.flavorText = b.canSpare ? def[state.lang].spareReady : def[state.lang].intro;
      b.typedChars = 0;
      b.typeTimer = 0;
    }

    function triggerGameOver() {
      b.mode = 'gameover';
      b.goTimer = 0;
      b.goCracked = false;
      b.goShattered = false;
      b.goShards = [];
      UTAudio.stopMusic();
      UTAudio.sfx.crack();
    }

    function damagePlayer(amount) {
      if (b.invTimer > 0 || b.mode !== 'dodge') return;
      if (def.scriptedIntro) {
        // Patch fakeout hits Percy down to 1 HP then laughs!
        state.hp = 1;
        UTAudio.sfx.hurt();
        b.invTimer = 1.2;
        if (b.patchStage === 0) {
          triggerPatchEvilRing();
        }
        return;
      }
      const armor = UTStory.ITEMS[state.armor] || { def: 5, invBonus: 0.35 };
      const dmg = Math.max(1, Math.round(amount - armor.def * 0.35));
      state.hp = Math.max(0, state.hp - dmg);
      b.invTimer = 0.85 + (armor.invBonus || 0);
      UTAudio.sfx.hurt();
      if (state.hp <= 0) {
        triggerGameOver();
      }
    }

    function triggerPatchEvilRing() {
      b.patchStage = 1;
      b.bullets = [];
      b.speechText = isAr() ? 'أيها الساذج!! هنا إما أن تمحو... أو تُمحى!' : 'YOU IDIOT!! Down here it\'s ERASE or BE ERASED!';
      b.speechTyped = b.speechText.length;
      UTAudio.sfx.slam();
      // Inescapable closing ring of 14 bullets
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        b.bullets.push({
          kind: 'ring',
          cx: b.soulX, cy: b.soulY,
          ang, dist: 118, speed: 34, r: 6, color: '#ffffff',
        });
      }
    }

    function spawnPatternBullets(dt) {
      const boxL = 320 - b.boxW / 2;
      const boxR = 320 + b.boxW / 2;
      b.spawnAccum += dt;

      if (b.patternName === 'patch_trick') {
        if (b.patchStage === 0 && b.dodgeTimer > 2.6) {
          triggerPatchEvilRing();
        }
        if (b.patchStage === 1) {
          let minD = 999;
          for (const bl of b.bullets) {
            if (bl.kind === 'ring') {
              bl.dist = Math.max(24, bl.dist - bl.speed * dt);
              bl.x = bl.cx + Math.cos(bl.ang) * bl.dist;
              bl.y = bl.cy + Math.sin(bl.ang) * bl.dist;
              if (bl.dist < minD) minD = bl.dist;
            }
          }
          if (minD <= 28) {
            // Vesper swoops in with golden lantern flame!
            b.patchStage = 2;
            b.bullets = [];
            b.vesperFlameX = 600;
            state.hp = state.maxHp;
            UTAudio.sfx.heal();
          }
        } else if (b.patchStage === 2) {
          b.vesperFlameX -= 520 * dt;
          if (b.vesperFlameX < 325) {
            b.enemyShake = 0.6;
            UTAudio.sfx.hit();
            b.finished = true;
            onFinish({ outcome: 'patch_rescued' });
          }
        }
        return;
      }

      if (b.patternName === 'ink_lanes') {
        if (b.spawnAccum >= 0.72) {
          b.spawnAccum = 0;
          const rIdx = Math.floor(Math.random() * b.rails);
          const fromLeft = Math.random() < 0.5;
          const ry = getRailY(rIdx);
          b.warnings.push({ x: fromLeft ? boxL + 16 : boxR - 16, y: ry, ttl: 0.42 });
          b.bullets.push({
            kind: 'drop',
            x: fromLeft ? boxL - 14 : boxR + 14,
            y: ry,
            vx: fromLeft ? 168 : -168,
            vy: 0,
            r: 7,
            delay: 0.34,
            color: '#ffffff',
          });
        }
      } else if (b.patternName === 'ink_rain' || b.patternName === 'quill_rain') {
        const rate = b.patternName === 'quill_rain' ? 0.34 : 0.44;
        if (b.spawnAccum >= rate) {
          b.spawnAccum = 0;
          const rx = boxL + 18 + Math.random() * (b.boxW - 36);
          b.bullets.push({
            kind: b.patternName === 'quill_rain' ? 'quill' : 'drop',
            x: rx, y: b.boxY - 10,
            vx: (Math.random() - 0.5) * 35,
            vy: b.patternName === 'quill_rain' ? 148 : 112,
            r: 6,
            color: '#ffffff',
          });
        }
      } else if (b.patternName === 'quill_sweep') {
        if (b.spawnAccum >= 0.58) {
          b.spawnAccum = 0;
          const safeRail = Math.floor(Math.random() * b.rails);
          const fromLeft = (Math.floor(b.dodgeTimer * 2) % 2) === 0;
          for (let i = 0; i < b.rails; i++) {
            if (i === safeRail) continue;
            const ry = getRailY(i);
            b.bullets.push({
              kind: 'quill_h',
              x: fromLeft ? boxL - 12 : boxR + 12,
              y: ry,
              vx: fromLeft ? 182 : -182,
              vy: 0,
              r: 7,
              color: '#ffffff',
            });
          }
        }
      } else if (b.patternName === 'moth_wave') {
        if (b.spawnAccum >= 0.42) {
          b.spawnAccum = 0;
          const fromLeft = Math.random() < 0.5;
          const baseRail = Math.floor(Math.random() * b.rails);
          b.bullets.push({
            kind: 'sine',
            x: fromLeft ? boxL - 8 : boxR + 8,
            y: getRailY(baseRail),
            baseY: getRailY(baseRail),
            vx: fromLeft ? 132 : -132,
            amp: 16,
            freq: 5.5,
            age: 0,
            r: 6,
            color: '#e2a8ff',
          });
        }
      } else if (b.patternName === 'color_waves') {
        if (b.spawnAccum >= 1.05) {
          b.spawnAccum = 0;
          const isCyan = Math.random() < 0.5;
          const fromLeft = Math.random() < 0.5;
          b.bullets.push({
            kind: isCyan ? 'cyan_bar' : 'orange_bar',
            x: fromLeft ? boxL - 10 : boxR + 10,
            y: b.boxY + 4,
            w: 12,
            h: b.boxH - 8,
            vx: fromLeft ? 148 : -148,
            color: isCyan ? '#00e5ff' : '#ff9900',
          });
        }
      } else if (b.patternName === 'pendulum_lanterns') {
        if (b.spawnAccum >= 0.52) {
          b.spawnAccum = 0;
          const rIdx = Math.floor(Math.random() * b.rails);
          const fromLeft = Math.random() < 0.5;
          b.bullets.push({
            kind: 'lantern',
            x: fromLeft ? boxL - 10 : boxR + 10,
            y: getRailY(rIdx),
            vx: fromLeft ? 158 : -158,
            vy: 0,
            r: 8,
            color: '#ffe066',
          });
          if (Math.random() < 0.45) {
            b.bullets.push({
              kind: 'drop',
              x: boxL + 24 + Math.random() * (b.boxW - 48),
              y: b.boxY - 8,
              vx: 0, vy: 118, r: 5, color: '#ffffff',
            });
          }
        }
      } else if (b.patternName === 'veyl_quills' || b.patternName === 'veyl_stars') {
        if (b.spawnAccum >= 0.45) {
          b.spawnAccum = 0;
          const safe = Math.floor(Math.random() * b.rails);
          const dir = Math.random() < 0.5 ? 1 : -1;
          for (let i = 0; i < b.rails; i++) {
            if (i === safe) continue;
            b.bullets.push({
              kind: 'star',
              x: dir > 0 ? boxL - 12 : boxR + 12,
              y: getRailY(i),
              vx: dir * (b.phase === 2 ? 195 : 165),
              vy: 0,
              r: 7,
              color: i % 2 === 0 ? '#ffffff' : '#d870ff',
            });
          }
        }
      } else if (b.patternName === 'veyl_lasers') {
        if (b.spawnAccum >= 0.78) {
          b.spawnAccum = 0;
          const r1 = Math.floor(Math.random() * b.rails);
          const r2 = (r1 + 2) % b.rails;
          for (const ri of [r1, r2]) {
            const ry = getRailY(ri);
            b.warnings.push({ x: 320, y: ry, ttl: 0.48, fullLine: true });
            b.bullets.push({
              kind: 'laser',
              y: ry,
              delay: 0.48,
              ttl: 0.28,
              color: '#e8a8ff',
            });
          }
        }
      }
    }

    function executeFightHit() {
      const dist = Math.abs(b.aimPos - 0.5) * 2; // 0 = perfect center, 1 = edge
      const accuracy = Math.max(0.18, 1 - dist);
      const weapon = UTStory.ITEMS[state.weapon] || { atk: 4 };
      const baseAtk = 6 + (state.lv - 1) * 3 + weapon.atk;
      const dmg = Math.max(4, Math.round(baseAtk * (0.9 + accuracy * 1.45) - def.def * 0.4));
      b.lastDamage = dmg;
      b.hp = Math.max(0, b.hp - dmg);
      b.mode = 'fight_anim';
      b.slashTimer = 0;
      b.enemyShake = 0.55;
      b.showEnemyHpTimer = 1.25;
      UTAudio.sfx.slash();
      setTimeout(() => UTAudio.sfx.hit(), 120);
    }

    function handleConfirm() {
      if (b.mode === 'gameover') {
        if (b.goTimer > 1.8) {
          b.finished = true;
          onFinish({ outcome: 'gameover' });
        }
        return;
      }

      if (b.mode === 'message') {
        if (b.typedChars < b.flavorText.length) {
          b.typedChars = b.flavorText.length;
        } else if (b.afterMessageFn) {
          const fn = b.afterMessageFn;
          b.afterMessageFn = null;
          fn();
        }
        return;
      }

      if (b.mode === 'enemy_speech') {
        if (b.speechTyped < b.speechText.length) {
          b.speechTyped = b.speechText.length;
        } else {
          startDodge();
        }
        return;
      }

      if (b.mode === 'fight_aim') {
        executeFightHit();
        return;
      }

      if (b.mode === 'menu') {
        UTAudio.sfx.select();
        if (b.btnIndex === 0) {
          // FIGHT -> classic Undertale target eye bar!
          b.mode = 'fight_aim';
          b.aimPos = 0.02;
          b.aimDir = 1;
          b.aimSpeed = def.finalBoss ? 1.38 : 1.08;
        } else if (b.btnIndex === 1) {
          b.mode = 'submenu';
          b.subType = 'act';
          b.subIndex = 0;
        } else if (b.btnIndex === 2) {
          if (!state.items.length) {
            setBoxMessage(ui().noItems, () => { b.mode = 'menu'; });
          } else {
            b.mode = 'submenu';
            b.subType = 'item';
            b.subIndex = 0;
          }
        } else if (b.btnIndex === 3) {
          b.mode = 'submenu';
          b.subType = 'mercy';
          b.subIndex = 0;
        }
        return;
      }

      if (b.mode === 'submenu') {
        UTAudio.sfx.select();
        if (b.subType === 'act') {
          const act = def.acts[b.subIndex];
          if (!act) return;
          if (act.heal) {
            state.hp = Math.min(state.maxHp, state.hp + act.heal);
            UTAudio.sfx.heal();
          }
          if (act.spareDelta) {
            b.sparePoints += act.spareDelta;
            if (b.sparePoints >= (def.spareGoal || 1)) {
              b.canSpare = true;
            }
          }
          // Veyl Phase 2 dramatic transition when 2nd ACT lands!
          if (def.finalBoss && b.phase === 1 && b.sparePoints >= 2) {
            b.phase = 2;
            UTAudio.playTrack(def.musicP2 || 'veyl2');
            UTAudio.sfx.slam();
            setBoxMessage(act[state.lang].reply + '\n' + def[state.lang].phase2Banner, () => {
              startEnemySpeech(act.speech ? act.speech[state.lang] : null);
            });
            return;
          }
          setBoxMessage(act[state.lang].reply, () => {
            startEnemySpeech(act.speech ? act.speech[state.lang] : null);
          });
        } else if (b.subType === 'item') {
          const itemId = state.items[b.subIndex];
          const item = UTStory.ITEMS[itemId];
          if (!item) return;
          if (item.type === 'heal') {
            state.items.splice(b.subIndex, 1);
            state.hp = Math.min(state.maxHp, state.hp + item.heal);
            UTAudio.sfx.heal();
            setBoxMessage(ui().healed(item[state.lang].name, item.heal), () => startEnemySpeech());
          } else if (item.type === 'armor') {
            state.items.splice(b.subIndex, 1);
            state.armor = item.id;
            setBoxMessage(ui().equipped(item[state.lang].name), () => startEnemySpeech());
          } else if (item.type === 'weapon') {
            state.items.splice(b.subIndex, 1);
            state.weapon = item.id;
            setBoxMessage(ui().equipped(item[state.lang].name), () => startEnemySpeech());
          }
        } else if (b.subType === 'mercy') {
          if (b.subIndex === 0) {
            // SPARE
            if (b.canSpare || b.hp <= Math.ceil(b.maxHp * 0.22)) {
              b.mode = 'spared';
              UTAudio.sfx.spare();
              UTAudio.stopMusic();
              state.spares++;
              state.gold += def.gold;
              setBoxMessage(ui().wonBattle(0, def.gold), () => {
                b.finished = true;
                onFinish({ outcome: 'spared' });
              });
            } else {
              startEnemySpeech();
            }
          } else if (b.subIndex === 1 && !def.boss) {
            UTAudio.stopMusic();
            setBoxMessage(ui().fledBattle, () => {
              b.finished = true;
              onFinish({ outcome: 'fled' });
            });
          }
        }
      }
    }

    function handleCancel() {
      if (b.mode === 'submenu') {
        UTAudio.sfx.cancel();
        b.mode = 'menu';
        b.subType = null;
      } else if (b.mode === 'message') {
        b.typedChars = b.flavorText.length;
      } else if (b.mode === 'enemy_speech') {
        b.speechTyped = b.speechText.length;
      }
    }

    function handleKey(code) {
      if (code === 'KeyZ' || code === 'Enter' || code === 'Space') {
        handleConfirm();
        return;
      }
      if (code === 'KeyX' || code === 'ShiftLeft' || code === 'ShiftRight' || code === 'Escape') {
        handleCancel();
        return;
      }
      if (b.mode === 'menu') {
        if (code === 'ArrowRight' || code === 'KeyD') {
          b.btnIndex = (b.btnIndex + 1) % 4;
          UTAudio.sfx.move();
        } else if (code === 'ArrowLeft' || code === 'KeyA') {
          b.btnIndex = (b.btnIndex + 3) % 4;
          UTAudio.sfx.move();
        }
      } else if (b.mode === 'submenu') {
        const listLen = b.subType === 'act' ? def.acts.length
          : b.subType === 'item' ? Math.min(6, state.items.length)
          : (def.boss ? 1 : 2);
        if (code === 'ArrowDown' || code === 'KeyS') {
          b.subIndex = (b.subIndex + 1) % listLen;
          UTAudio.sfx.move();
        } else if (code === 'ArrowUp' || code === 'KeyW') {
          b.subIndex = (b.subIndex - 1 + listLen) % listLen;
          UTAudio.sfx.move();
        } else if (code === 'ArrowRight' || code === 'KeyD') {
          if (listLen > 1) { b.subIndex = (b.subIndex + 1) % listLen; UTAudio.sfx.move(); }
        } else if (code === 'ArrowLeft' || code === 'KeyA') {
          if (listLen > 1) { b.subIndex = (b.subIndex - 1 + listLen) % listLen; UTAudio.sfx.move(); }
        }
      } else if (b.mode === 'dodge') {
        if (code === 'ArrowUp' || code === 'KeyW') {
          if (b.railIndex > 0) {
            b.railIndex--;
            b.soulY = getRailY(b.railIndex);
            UTAudio.sfx.rail();
          }
        } else if (code === 'ArrowDown' || code === 'KeyS') {
          if (b.railIndex < b.rails - 1) {
            b.railIndex++;
            b.soulY = getRailY(b.railIndex);
            UTAudio.sfx.rail();
          }
        }
      }
    }

    function update(dt, heldKeys) {
      b.time += dt;
      b.boxW += (b.targetBoxW - b.boxW) * Math.min(1, dt * 12);
      if (b.enemyShake > 0) b.enemyShake = Math.max(0, b.enemyShake - dt);
      if (b.showEnemyHpTimer > 0) b.showEnemyHpTimer = Math.max(0, b.showEnemyHpTimer - dt);
      if (b.invTimer > 0) b.invTimer = Math.max(0, b.invTimer - dt);

      // Typewriter for battle box flavor/message text
      if (b.mode === 'menu' || b.mode === 'message') {
        if (b.typedChars < b.flavorText.length) {
          b.typeTimer += dt;
          while (b.typeTimer >= 0.024 && b.typedChars < b.flavorText.length) {
            b.typeTimer -= 0.024;
            b.typedChars++;
            if (b.typedChars % 2 === 0) UTAudio.sfx.voice('narrator');
          }
        }
      }

      if (b.mode === 'enemy_speech') {
        if (b.speechTyped < b.speechText.length) {
          b.speechTimer += dt;
          while (b.speechTimer >= 0.028 && b.speechTyped < b.speechText.length) {
            b.speechTimer -= 0.028;
            b.speechTyped++;
            if (b.speechTyped % 2 === 0) UTAudio.sfx.voice(def.voice || 'monster');
          }
        } else {
          b.speechDoneWait += dt;
          if (b.speechDoneWait >= 1.35) {
            startDodge();
          }
        }
      }

      if (b.mode === 'fight_aim') {
        b.aimPos += b.aimDir * b.aimSpeed * dt;
        if (b.aimPos >= 1) {
          // Missed!
          b.lastDamage = 0;
          b.mode = 'fight_anim';
          b.slashTimer = 0.5;
          b.showEnemyHpTimer = 0.8;
        }
      }

      if (b.mode === 'fight_anim') {
        b.slashTimer += dt;
        if (b.slashTimer >= 1.15) {
          if (b.hp <= 0) {
            // Defeated enemy -> Undertale dust particles!
            UTAudio.stopMusic();
            state.kills++;
            state.exp += def.exp;
            state.gold += def.gold;
            // Level up check
            const nextLvExp = state.lv * 30;
            if (state.exp >= nextLvExp && state.lv < 10) {
              state.lv++;
              state.maxHp += 4;
              state.hp = state.maxHp;
            }
            for (let i = 0; i < 42; i++) {
              b.dustParticles.push({
                x: 320 + (Math.random() - 0.5) * 120,
                y: 120 + (Math.random() - 0.5) * 120,
                vx: (Math.random() - 0.5) * 55,
                vy: -20 - Math.random() * 65,
                life: 1.0,
              });
            }
            b.mode = 'victory';
            setBoxMessage(ui().wonBattle(def.exp, def.gold), () => {
              b.finished = true;
              onFinish({ outcome: 'killed' });
            });
          } else if (def.finalBoss && b.phase === 1 && b.hp <= b.maxHp * 0.52) {
            b.phase = 2;
            UTAudio.playTrack(def.musicP2 || 'veyl2');
            UTAudio.sfx.slam();
            setBoxMessage(def[state.lang].phase2Banner, () => startEnemySpeech());
          } else {
            startEnemySpeech();
          }
        }
      }

      if (b.dustParticles.length) {
        for (const p of b.dustParticles) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life = Math.max(0, p.life - dt * 0.9);
        }
      }

      if (b.mode === 'spared') {
        b.sparedAlpha = Math.max(0.28, b.sparedAlpha - dt * 1.4);
      }

      if (b.mode === 'dodge') {
        b.dodgeTimer += dt;
        // Horizontal movement along current Purple Thread!
        const speed = 195;
        let dx = 0;
        if (heldKeys.ArrowLeft || heldKeys.KeyA) dx -= 1;
        if (heldKeys.ArrowRight || heldKeys.KeyD) dx += 1;
        b.prevSoulX = b.soulX;
        b.prevSoulY = b.soulY;
        const boxL = 320 - b.boxW / 2 + 16;
        const boxR = 320 + b.boxW / 2 - 16;
        b.soulX = Math.max(boxL, Math.min(boxR, b.soulX + dx * speed * dt));
        b.soulY = getRailY(b.railIndex);
        b.soulMoving = Math.abs(b.soulX - b.prevSoulX) > 0.3 || Math.abs(b.soulY - b.prevSoulY) > 0.3;

        if (b.soulMoving) {
          b.soulTrail.push({ x: b.soulX, y: b.soulY, alpha: 0.45 });
          if (b.soulTrail.length > 6) b.soulTrail.shift();
        }
        for (const tr of b.soulTrail) tr.alpha = Math.max(0, tr.alpha - dt * 2.4);

        // Update lane warnings
        b.warnings = b.warnings.filter(w => { w.ttl -= dt; return w.ttl > 0; });

        // Spawn & update bullets
        spawnPatternBullets(dt);
        for (const bl of b.bullets) {
          if (bl.delay && bl.delay > 0) {
            bl.delay -= dt;
            continue;
          }
          if (bl.kind === 'laser') {
            bl.ttl -= dt;
            if (bl.ttl > 0 && Math.abs(b.soulY - bl.y) < 11) {
              damagePlayer(def.atk);
            }
            continue;
          }
          if (bl.kind === 'sine') {
            bl.age += dt;
            bl.x += bl.vx * dt;
            bl.y = bl.baseY + Math.sin(bl.age * bl.freq) * bl.amp;
          } else if (bl.kind !== 'ring') {
            bl.x += (bl.vx || 0) * dt;
            bl.y += (bl.vy || 0) * dt;
          }
          // Collision check
          if (bl.kind === 'cyan_bar' || bl.kind === 'orange_bar') {
            const hitX = Math.abs(b.soulX - (bl.x + bl.w / 2)) < (bl.w / 2 + 6);
            if (hitX) {
              if (bl.kind === 'cyan_bar' && b.soulMoving) damagePlayer(def.atk);
              if (bl.kind === 'orange_bar' && !b.soulMoving) damagePlayer(def.atk);
            }
          } else {
            const d = Math.hypot(b.soulX - bl.x, b.soulY - bl.y);
            if (d < (bl.r || 6) + 5.5) {
              damagePlayer(def.atk);
            }
          }
        }
        b.bullets = b.bullets.filter(bl => {
          if (bl.kind === 'laser') return (bl.delay > 0 || bl.ttl > 0);
          return bl.x > 60 && bl.x < 580 && bl.y > 190 && bl.y < 430;
        });

        if (!def.scriptedIntro && b.dodgeTimer >= b.dodgeDuration && b.mode === 'dodge') {
          returnToMenu();
        }
      }

      if (b.mode === 'gameover') {
        b.goTimer += dt;
        if (b.goTimer > 0.7 && !b.goCracked) {
          b.goCracked = true;
          UTAudio.sfx.crack();
        }
        if (b.goTimer > 1.35 && !b.goShattered) {
          b.goShattered = true;
          UTAudio.sfx.shatter();
          UTAudio.playTrack('gameover');
          for (let i = 0; i < 6; i++) {
            const ang = (i / 6) * Math.PI * 2 + 0.3;
            b.goShards.push({
              x: b.soulX, y: b.soulY,
              vx: Math.cos(ang) * (70 + Math.random() * 80),
              vy: Math.sin(ang) * (60 + Math.random() * 70) - 65,
            });
          }
        }
        for (const s of b.goShards) {
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.vy += 260 * dt;
        }
      }
    }

    function drawButtonIcon(ctx, idx, x, y, col) {
      ctx.fillStyle = col;
      ctx.strokeStyle = col;
      if (idx === 0) {
        // FIGHT Sword
        ctx.fillRect(x + 2, y + 10, 12, 2);
        ctx.fillRect(x + 6, y + 6, 4, 8);
        ctx.fillRect(x + 9, y + 1, 3, 9);
      } else if (idx === 1) {
        // ACT Soundwaves
        ctx.fillRect(x + 1, y + 5, 4, 6);
        ctx.fillRect(x + 6, y + 3, 2, 10);
        ctx.fillRect(x + 10, y + 1, 2, 14);
      } else if (idx === 2) {
        // ITEM Pouch
        ctx.fillRect(x + 2, y + 4, 12, 10);
        ctx.fillStyle = '#000000';
        ctx.fillRect(x + 5, y + 7, 6, 4);
        ctx.fillStyle = col;
        ctx.fillRect(x + 5, y + 1, 6, 3);
      } else {
        // MERCY Cross/Star
        ctx.fillRect(x + 6, y + 1, 4, 14);
        ctx.fillRect(x + 1, y + 6, 14, 4);
      }
    }

    function draw(ctx) {
      // Pure pitch-black Undertale battle backdrop
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, 640, 480);

      // === GAME OVER SCREEN (Authentic Heart Shatter!) ===
      if (b.mode === 'gameover') {
        if (!b.goShattered) {
          if (!b.goCracked) {
            ctx.drawImage(UTSprites.heart20, b.soulX - 16, b.soulY - 16);
          } else {
            ctx.drawImage(UTSprites.heartLeft, b.soulX - 20, b.soulY - 16);
            ctx.drawImage(UTSprites.heartRight, b.soulX - 12, b.soulY - 16);
          }
        } else {
          ctx.fillStyle = '#c84bff';
          for (const s of b.goShards) {
            ctx.fillRect(Math.round(s.x), Math.round(s.y), 6, 6);
          }
          const alpha = Math.min(1, (b.goTimer - 1.5) * 0.9);
          ctx.save();
          ctx.globalAlpha = Math.max(0, alpha);
          ctx.textAlign = 'center';
          ctx.fillStyle = '#ffffff';
          ctx.font = isAr() ? '900 44px Cairo, sans-serif' : '42px "Press Start 2P", monospace';
          ctx.fillText(ui().gameOver, 320, 150);

          ctx.font = isAr() ? '700 20px Cairo, sans-serif' : '16px "Press Start 2P", monospace';
          ctx.fillStyle = '#e0c8ff';
          ctx.fillText(ui().goLine1, 320, 240);
          ctx.fillStyle = '#ffff00';
          ctx.fillText(ui().goLine2, 320, 282);

          if (b.goTimer > 2.2) {
            ctx.fillStyle = '#ffffff';
            ctx.font = isAr() ? '700 16px Cairo, sans-serif' : '12px "Press Start 2P", monospace';
            ctx.fillText('[ Z ]  ' + ui().goRetry, 320, 380);
          }
          ctx.restore();
        }
        return;
      }

      // === 1. CLASSIC UNDERTALE GREEN WIREFRAME GRID ===
      const gx = 24, gy = 12, gw = 592, gh = 222;
      ctx.save();
      ctx.strokeStyle = (def.finalBoss && b.phase === 2) ? '#5e1a99' : '#006e00';
      ctx.lineWidth = 2;
      ctx.strokeRect(gx, gy, gw, gh);
      ctx.strokeStyle = (def.finalBoss && b.phase === 2) ? '#3c1066' : '#004800';
      ctx.lineWidth = 1;
      for (let x = gx + 37; x < gx + gw; x += 37) {
        ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x, gy + gh); ctx.stroke();
      }
      for (let y = gy + 37; y < gy + gh; y += 37) {
        ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx + gw, y); ctx.stroke();
      }
      // Subtle animated purple aura behind Veyl Phase 2
      if (def.finalBoss && b.phase === 2) {
        const pulse = 0.14 + 0.06 * Math.sin(b.time * 5);
        const grad = ctx.createRadialGradient(320, 122, 20, 320, 122, 165);
        grad.addColorStop(0, `rgba(200, 75, 255, ${pulse + 0.12})`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(gx, gy, gw, gh);
      }
      ctx.restore();

      // === 2. HIGH-DETAIL MONOCHROME B&W MONSTER SPRITE ===
      const sprKey = (def.finalBoss && b.phase === 2 && def.spriteP2) ? def.spriteP2 : def.sprite;
      const spr = UTAssets.get(sprKey);
      if (spr && b.hp > 0) {
        const bob = Math.sin(b.time * (b.phase === 2 ? 4.5 : 2.6)) * 4;
        const shakeX = b.enemyShake > 0 ? Math.sin(b.time * 75) * 10 * b.enemyShake : 0;
        const maxH = def.finalBoss ? 206 : 194;
        const scale = Math.min(1, maxH / spr.height);
        const dw = Math.round(spr.width * scale);
        const dh = Math.round(spr.height * scale);
        const dx = Math.round(320 - dw / 2 + shakeX);
        const dy = Math.round(226 - dh + bob);
        ctx.save();
        if (b.mode === 'spared') ctx.globalAlpha = b.sparedAlpha;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(spr, dx, dy, dw, dh);
        ctx.restore();
      }

      // Dust vaporize particles when defeated
      if (b.dustParticles.length) {
        ctx.fillStyle = '#ffffff';
        for (const p of b.dustParticles) {
          if (p.life <= 0) continue;
          ctx.globalAlpha = p.life;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), 4, 4);
        }
        ctx.globalAlpha = 1;
      }

      // Vesper golden rescue flame in Patch intro
      if (def.scriptedIntro && b.patchStage === 2) {
        ctx.save();
        ctx.fillStyle = '#ffdd55';
        ctx.beginPath();
        ctx.arc(b.vesperFlameX, 130, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(b.vesperFlameX, 130, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Classic Red Diagonal Slash + Transient Enemy HP Bar (ONLY during hit!)
      if (b.mode === 'fight_anim' && b.slashTimer < 0.35 && b.lastDamage > 0) {
        const prog = b.slashTimer / 0.35;
        ctx.save();
        ctx.strokeStyle = '#ff2222';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(265, 65);
        ctx.lineTo(265 + 115 * prog, 65 + 125 * prog);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
      if (b.showEnemyHpTimer > 0) {
        const bw = 136, bh = 16, bx = 320 - bw / 2, by = 18;
        ctx.fillStyle = '#444444';
        ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(bx, by, Math.round(bw * (b.hp / b.maxHp)), bh);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, bw, bh);

        ctx.save();
        ctx.textAlign = 'center';
        ctx.font = 'bold 26px "Press Start 2P", monospace';
        ctx.fillStyle = b.lastDamage > 0 ? '#ff2a2a' : '#cccccc';
        const floatY = by + 46 - Math.sin(Math.min(1, (1.25 - b.showEnemyHpTimer) * 2.5) * Math.PI) * 14;
        ctx.fillText(b.lastDamage > 0 ? String(b.lastDamage) : 'MISS', 320, floatY);
        ctx.restore();
      }

      // === 3. CLASSIC UNDERTALE WHITE MONSTER SPEECH BUBBLE ===
      if ((b.mode === 'enemy_speech' || (def.scriptedIntro && b.patchStage === 1)) && b.speechText) {
        const sbX = 430, sbY = 48, sbW = 178, sbH = 88;
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(sbX, sbY, sbW, sbH);
        // Classic pixel speech tail pointing left to monster
        ctx.beginPath();
        ctx.moveTo(sbX, sbY + 30);
        ctx.lineTo(sbX - 16, sbY + 40);
        ctx.lineTo(sbX, sbY + 50);
        ctx.closePath();
        ctx.fill();

        const shown = b.speechText.slice(0, b.speechTyped);
        ctx.fillStyle = '#000000';
        ctx.font = isAr() ? '700 14px Cairo, sans-serif' : '11px "Press Start 2P", monospace';
        ctx.textAlign = isAr() ? 'right' : 'left';
        ctx.direction = isAr() ? 'rtl' : 'ltr';
        const lines = wrapText(ctx, shown, sbW - 20);
        lines.slice(0, 4).forEach((ln, idx) => {
          const tx = isAr() ? (sbX + sbW - 10) : (sbX + 10);
          ctx.fillText(ln, tx, sbY + 24 + idx * 19);
        });
        ctx.restore();
      }

      // === 4. SHARP 5PX WHITE-BORDERED BATTLE BOX ===
      const bx = Math.round(320 - b.boxW / 2);
      const by = b.boxY;
      const bw = Math.round(b.boxW);
      const bh = b.boxH;
      ctx.fillStyle = '#000000';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.strokeRect(bx, by, bw, bh);

      // Inside Battle Box Content
      ctx.save();
      ctx.beginPath();
      ctx.rect(bx + 3, by + 3, bw - 6, bh - 6);
      ctx.clip();

      if (b.mode === 'menu' || b.mode === 'message' || b.mode === 'victory' || b.mode === 'spared') {
        const shown = b.flavorText.slice(0, b.typedChars);
        ctx.fillStyle = '#ffffff';
        ctx.font = isAr() ? '700 20px Cairo, sans-serif' : '15px "Press Start 2P", monospace';
        ctx.textAlign = isAr() ? 'right' : 'left';
        ctx.direction = isAr() ? 'rtl' : 'ltr';
        const lines = wrapText(ctx, shown, bw - 44);
        lines.slice(0, 4).forEach((ln, idx) => {
          const tx = isAr() ? (bx + bw - 22) : (bx + 22);
          ctx.fillText(ln, tx, by + 38 + idx * 30);
        });
      } else if (b.mode === 'submenu') {
        ctx.font = isAr() ? '700 20px Cairo, sans-serif' : '15px "Press Start 2P", monospace';
        ctx.textAlign = isAr() ? 'right' : 'left';
        ctx.direction = isAr() ? 'rtl' : 'ltr';

        let entries = [];
        if (b.subType === 'act') {
          entries = def.acts.map(a => ({ label: '* ' + a[state.lang].label, color: '#ffffff' }));
        } else if (b.subType === 'item') {
          entries = state.items.slice(0, 6).map(id => {
            const it = UTStory.ITEMS[id];
            return { label: '* ' + (it ? it[state.lang].name : id), color: '#ffffff' };
          });
        } else if (b.subType === 'mercy') {
          entries = [{ label: '* ' + ui().spare, color: b.canSpare ? '#ffff00' : '#ffffff' }];
          if (!def.boss) entries.push({ label: '* ' + ui().flee, color: '#ffffff' });
        }

        entries.forEach((ent, i) => {
          const colIdx = i % 2;
          const rowIdx = Math.floor(i / 2);
          const colW = (bw - 40) / 2;
          const cellX = isAr()
            ? (bx + bw - 28 - colIdx * colW)
            : (bx + 44 + colIdx * colW);
          const cellY = by + 40 + rowIdx * 38;
          if (i === b.subIndex) {
            const hx = isAr() ? (cellX + 6) : (cellX - 24);
            ctx.drawImage(UTSprites.heart16, Math.round(hx), Math.round(cellY - 14));
          }
          ctx.fillStyle = ent.color;
          ctx.fillText(ent.label, cellX, cellY);
        });
      } else if (b.mode === 'fight_aim' || b.mode === 'fight_anim') {
        // === ICONIC UNDERTALE EYE-SHAPED ATTACK RETICLE ===
        const padX = 28;
        const innerW = bw - padX * 2;
        const cy = by + bh / 2;
        // Draw classic Undertale horizontal oval target zones
        const zones = [
          { rx: innerW * 0.49, ry: 48, col: '#881111' },
          { rx: innerW * 0.34, ry: 42, col: '#cc5500' },
          { rx: innerW * 0.19, ry: 36, col: '#dddd00' },
          { rx: innerW * 0.06, ry: 30, col: '#00dd55' },
        ];
        zones.forEach(z => {
          ctx.strokeStyle = z.col;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(320, cy, z.rx, z.ry, 0, 0, Math.PI * 2);
          ctx.stroke();
        });
        // Crosshairs
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx + padX, cy);
        ctx.lineTo(bx + bw - padX, cy);
        ctx.stroke();
        ctx.strokeStyle = '#00ff66';
        ctx.beginPath();
        ctx.moveTo(320, by + 14);
        ctx.lineTo(320, by + bh - 14);
        ctx.stroke();

        // Moving white/black vertical strike bar
        const barX = bx + padX + b.aimPos * innerW;
        const blink = Math.floor(b.time * 18) % 2 === 0;
        ctx.fillStyle = blink ? '#ffffff' : '#222222';
        ctx.fillRect(Math.round(barX - 5), by + 12, 10, bh - 24);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(Math.round(barX - 5), by + 12, 10, bh - 24);
      } else if (b.mode === 'dodge') {
        // === PURPLE SOUL GLOWING SILK THREADS (3 rails, 4 in Veyl P2!) ===
        for (let r = 0; r < b.rails; r++) {
          const ry = Math.round(getRailY(r));
          const active = r === b.railIndex;
          ctx.fillStyle = active ? '#b832ff' : '#6c1fa8';
          ctx.fillRect(bx + 6, ry - 2, bw - 12, 4);
          ctx.fillStyle = active ? '#f0b8ff' : '#9c42e0';
          ctx.fillRect(bx + 6, ry - 1, bw - 12, 2);
          // End anchor pins
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(bx + 6, ry - 3, 4, 6);
          ctx.fillRect(bx + bw - 10, ry - 3, 4, 6);
        }

        // Lane warning telegraphs (`!`)
        for (const w of b.warnings) {
          if (w.fullLine) {
            ctx.fillStyle = 'rgba(255, 60, 220, 0.25)';
            ctx.fillRect(bx + 6, w.y - 8, bw - 12, 16);
          }
          ctx.fillStyle = '#ffff00';
          ctx.font = 'bold 16px "Press Start 2P", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('!', w.x, w.y + 6);
        }

        // Purple Soul ghost trail
        for (const tr of b.soulTrail) {
          ctx.save();
          ctx.globalAlpha = tr.alpha * 0.5;
          ctx.drawImage(UTSprites.heart16, Math.round(tr.x - 8), Math.round(tr.y - 8));
          ctx.restore();
        }

        // Bullets!
        for (const bl of b.bullets) {
          if (bl.delay && bl.delay > 0) continue;
          if (bl.kind === 'laser') {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(bx + 6, bl.y - 7, bw - 12, 14);
            ctx.fillStyle = '#d866ff';
            ctx.fillRect(bx + 6, bl.y - 4, bw - 12, 8);
          } else if (bl.kind === 'cyan_bar' || bl.kind === 'orange_bar') {
            ctx.fillStyle = bl.color;
            ctx.fillRect(Math.round(bl.x), bl.y, bl.w, bl.h);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(Math.round(bl.x + 4), bl.y, 4, bl.h);
          } else if (bl.kind === 'quill' || bl.kind === 'quill_h') {
            ctx.save();
            ctx.translate(Math.round(bl.x), Math.round(bl.y));
            ctx.fillStyle = '#ffffff';
            if (bl.kind === 'quill') {
              ctx.fillRect(-3, -10, 6, 14);
              ctx.fillRect(-1, 4, 2, 7);
            } else {
              ctx.fillRect(-10, -3, 18, 6);
              ctx.fillStyle = '#d870ff';
              ctx.fillRect(-4, -1, 8, 2);
            }
            ctx.restore();
          } else if (bl.kind === 'star') {
            ctx.save();
            ctx.translate(Math.round(bl.x), Math.round(bl.y));
            ctx.fillStyle = bl.color;
            ctx.fillRect(-6, -2, 12, 4);
            ctx.fillRect(-2, -6, 4, 12);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(-2, -2, 4, 4);
            ctx.restore();
          } else {
            ctx.fillStyle = bl.color || '#ffffff';
            ctx.beginPath();
            ctx.arc(Math.round(bl.x), Math.round(bl.y), bl.r || 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(Math.round(bl.x - 2), Math.round(bl.y - 2), 3, 3);
          }
        }

        // Purple Soul Heart (blinks during invulnerability frames!)
        const blinkSkip = b.invTimer > 0 && Math.floor(b.time * 24) % 2 === 0;
        if (!blinkSkip) {
          ctx.drawImage(UTSprites.heart16, Math.round(b.soulX - 8), Math.round(b.soulY - 8));
        }
      }
      ctx.restore();

      // === 5. CLASSIC UNDERTALE HUD STRIP (PERCY   LV 1   HP [YELLOW/RED] 20 / 20) ===
      const hudY = 412;
      ctx.save();
      ctx.direction = 'ltr';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = isAr() ? '800 18px Cairo, sans-serif' : '15px "Press Start 2P", monospace';
      ctx.fillText(ui().heroName, 34, hudY);

      ctx.font = '14px "Press Start 2P", monospace';
      ctx.fillText('LV ' + state.lv, 134, hudY);

      ctx.font = '11px "Press Start 2P", monospace';
      ctx.fillText('HP', 218, hudY - 1);

      const hpBarX = 250, hpBarY = hudY - 16, hpBarW = Math.min(92, state.maxHp * 3.0), hpBarH = 20;
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(hpBarX, hpBarY, hpBarW, hpBarH);
      ctx.fillStyle = '#ffff00';
      ctx.fillRect(hpBarX, hpBarY, Math.round(hpBarW * (state.hp / state.maxHp)), hpBarH);

      ctx.fillStyle = '#ffffff';
      ctx.font = '14px "Press Start 2P", monospace';
      ctx.fillText(`${state.hp}/${state.maxHp}`, hpBarX + hpBarW + 10, hudY);

      // Subtle purple rail hint during dodge
      if (b.mode === 'dodge') {
        ctx.textAlign = 'right';
        ctx.fillStyle = '#c888ff';
        ctx.font = isAr() ? '700 12px Cairo, sans-serif' : '9px "Press Start 2P", monospace';
        ctx.direction = isAr() ? 'rtl' : 'ltr';
        ctx.fillText(ui().railHint, 608, hudY - 1);
      }
      ctx.restore();

      // === 6. CLASSIC 4 SHARP-CORNER ORANGE UNDERTALE ACTION BUTTONS ===
      const labels = [ui().fight, ui().act, ui().item, ui().mercy];
      const btnW = 126, btnH = 42, btnGap = 24, startX = 32, btnY = 428;
      for (let i = 0; i < 4; i++) {
        // In Arabic RTL layout keep iconic left-to-right Undertale visual order OR mirror? Keep classic Undertale 4-button visual order (FIGHT left -> MERCY right) for instant Undertale muscle memory!
        const x = startX + i * (btnW + btnGap);
        const selected = (b.mode === 'menu' || b.mode === 'submenu') && b.btnIndex === i;
        const col = selected ? '#ffff00' : '#ff7f27';

        ctx.fillStyle = '#000000';
        ctx.fillRect(x, btnY, btnW, btnH);
        ctx.strokeStyle = col;
        ctx.lineWidth = 3;
        ctx.strokeRect(x, btnY, btnW, btnH);

        if (selected && b.mode === 'menu') {
          ctx.drawImage(UTSprites.heart16, x + 10, btnY + 13);
        } else {
          drawButtonIcon(ctx, i, x + 10, btnY + 13, col);
        }

        ctx.save();
        ctx.fillStyle = col;
        ctx.textAlign = 'center';
        ctx.font = isAr() ? '900 19px Cairo, sans-serif' : '14px "Press Start 2P", monospace';
        ctx.fillText(labels[i], x + btnW / 2 + 11, btnY + (isAr() ? 28 : 27));
        ctx.restore();
      }
    }

    return {
      update,
      draw,
      handleKey,
      getState: () => b,
      forcePhase2: () => {
        b.phase = 2;
        b.rails = 4;
        UTAudio.playTrack(def.musicP2 || 'veyl2');
      },
      forceDodge: () => startDodge(),
      forceFightAim: () => { b.mode = 'fight_aim'; b.aimPos = 0.48; },
    };
  }

  return { createBattle, wrapText };
})();
