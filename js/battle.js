// Authentic Undertale Purple Soul Battle Engine (3-Thread & 4-Thread Boss Phase 2)
import { audio } from './audio.js';
import { t, loc, getLang, ITEMS, wrapText, drawText } from './i18n.js';
import { drawHeart, drawBattleEnemy } from './sprites.js';
import { ENEMIES } from './story.js';

const BOX_Y = 230;
const BOX_H = 148;
const WIDE_W = 572;

export class BattleSystem {
  constructor(engine) {
    this.engine = engine;
    this.active = false;
  }

  start(enemyId, onComplete) {
    const template = ENEMIES[enemyId];
    if (!template) return;

    this.active = true;
    this.onComplete = onComplete;
    this.enemyId = enemyId;
    this.enemy = {
      ...template,
      hp: template.hp,
      maxHp: template.maxHp,
    };
    this.isGenocideVeyl = (enemyId === 'veyl' && this.engine.getRoute() === 'genocide');
    if (this.isGenocideVeyl) {
      this.enemy.maxHp = 260;
      this.enemy.hp = 260;
      this.enemy.atk = 12;
    }

    this.phase = 1; // 1 = 3 threads, 2 = 4 threads (Final Boss Veyl!)
    this.threadCount = 3;
    this.spareProgress = 0;
    this.spareable = false;
    this.tempDefBuff = 0;
    this.turnCount = 0;

    // UI State machine:
    // 'MAIN_MENU' | 'SUB_ACT' | 'SUB_ITEM' | 'SUB_MERCY' | 'FIGHT_BAR' | 'FIGHT_ANIM' | 'ACTION_TEXT' | 'ENEMY_TALK' | 'DODGE' | 'RESULT'
    this.state = 'MAIN_MENU';
    this.mainIdx = 0; // 0=FIGHT, 1=ACT, 2=ITEM, 3=MERCY
    this.subIdx = 0;
    this.boxW = WIDE_W;
    this.targetBoxW = WIDE_W;

    this.flavorText = loc(this.enemy.intro);
    this.typedChars = 0;
    this.typeTimer = 0;
    this.speechText = '';
    this.speechTimer = 0;

    // Fight timing bar
    this.fightCursor = 0; // 0..1 across wide box
    this.fightDir = 1;
    this.slashTimer = 0;
    this.lastDamage = 0;
    this.lastCrit = false;
    this.enemyHurtTimer = 0;
    this.enemyAlpha = 1;
    this.outcome = null; // 'spared' | 'killed' | 'fled'

    // Purple Soul dodge state
    this.lane = 1; // 0..threadCount-1
    this.soulX = 320;
    this.soulY = this._laneY(1);
    this.soulTargetY = this.soulY;
    this.soulMoving = false;
    this.soulTrail = [];
    this.invuln = 0;
    this.screenShake = 0;
    this.flashAlpha = 0;

    this.bullets = [];
    this.telegraphs = [];
    this.dodgeTimer = 0;
    this.dodgeDuration = 6.2;
    this.spawnTimer = 0;
    this.patternName = 'ink_lanes';
    this.patternStep = 0;
    this.showCyanHint = false;

    // Music
    if (enemyId === 'veyl') audio.playTrack('final');
    else if (this.enemy.isBoss) audio.playTrack('boss');
    else audio.playTrack('battle');
  }

  _laneY(laneIdx) {
    const count = this.threadCount;
    const pad = count === 4 ? 22 : 28;
    const span = BOX_H - pad * 2;
    return BOX_Y + pad + (span / (count - 1)) * laneIdx;
  }

  _boxRect() {
    const w = Math.round(this.boxW);
    return { x: Math.round(320 - w / 2), y: BOX_Y, w, h: BOX_H };
  }

  _checkPhase2() {
    if (this.enemyId !== 'veyl' || this.phase === 2) return false;
    const hpTrigger = this.enemy.hp <= this.enemy.maxHp * (this.enemy.phase2AtHpRatio || 0.55);
    const actTrigger = this.spareProgress >= (this.enemy.phase2AtActs || 2);
    if (hpTrigger || actTrigger) {
      this.phase = 2;
      this.threadCount = 4;
      this.lane = 1;
      this.flashAlpha = 0.85;
      this.screenShake = 0.45;
      audio.sfx('puzzle');
      audio.playTrack('final2');
      return true;
    }
    return false;
  }

  update(dt, input) {
    this.boxW += (this.targetBoxW - this.boxW) * Math.min(1, dt * 14);
    if (this.enemyHurtTimer > 0) this.enemyHurtTimer = Math.max(0, this.enemyHurtTimer - dt);
    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt);
    if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.2);
    if (this.invuln > 0) this.invuln = Math.max(0, this.invuln - dt);

    // Typewriter advance
    if (this.state === 'MAIN_MENU' || this.state === 'ACTION_TEXT' || this.state === 'RESULT') {
      if (this.typedChars < this.flavorText.length) {
        this.typeTimer += dt;
        while (this.typeTimer >= 0.018 && this.typedChars < this.flavorText.length) {
          this.typeTimer -= 0.018;
          this.typedChars++;
          if (this.typedChars % 3 === 0) audio.sfx('blip', 'narrator');
        }
      }
    }

    if (this.state === 'MAIN_MENU') {
      this.targetBoxW = WIDE_W;
      const isAr = getLang() === 'ar';
      if (input.justPressed('left')) {
        this.mainIdx = (this.mainIdx + (isAr ? 1 : 3)) % 4;
        audio.sfx('select');
      } else if (input.justPressed('right')) {
        this.mainIdx = (this.mainIdx + (isAr ? 3 : 1)) % 4;
        audio.sfx('select');
      } else if (input.justPressed('confirm')) {
        audio.sfx('confirm');
        this.subIdx = 0;
        if (this.mainIdx === 0) {
          this.state = 'FIGHT_BAR';
          this.fightCursor = 0.02;
          this.fightDir = 1;
        } else if (this.mainIdx === 1) {
          this.state = 'SUB_ACT';
        } else if (this.mainIdx === 2) {
          if (this.engine.state.inventory.length === 0) {
            this._showActionText(t('menuEmpty'), 'MAIN_MENU');
          } else {
            this.state = 'SUB_ITEM';
          }
        } else if (this.mainIdx === 3) {
          this.state = 'SUB_MERCY';
        }
      }
    } else if (this.state === 'SUB_ACT') {
      const acts = this.enemy.acts;
      this._handleGridMenu(input, acts.length, () => {
        const act = acts[this.subIdx];
        audio.sfx('confirm');
        if (act.effect && !this.isGenocideVeyl) {
          this.spareProgress += act.effect;
        }
        if (act.buffDef) this.tempDefBuff += act.buffDef;
        if (act.healSelf) {
          this.engine.healPlayer(act.healSelf);
          audio.sfx('heal');
        }
        let msg = loc(act.text);
        if (this._checkPhase2()) {
          msg += '\n' + t('phase2Alert');
        }
        if (!this.isGenocideVeyl && this.spareProgress >= this.enemy.spareGoal) {
          this.spareable = true;
        }
        this._showActionText(msg, 'ENEMY_TALK');
      });
    } else if (this.state === 'SUB_ITEM') {
      const inv = this.engine.state.inventory;
      this._handleGridMenu(input, inv.length, () => {
        const itemId = inv[this.subIdx];
        const def = ITEMS[itemId];
        if (!def) return;
        audio.sfx('heal');
        inv.splice(this.subIdx, 1);
        if (def.type === 'heal') {
          const healed = this.engine.healPlayer(def.heal);
          this._showActionText(t('menuUsed', loc(def.name), healed), 'ENEMY_TALK');
        } else {
          this.engine.equipItem(itemId);
          this._showActionText(t('menuUsed', loc(def.name), 0), 'ENEMY_TALK');
        }
      });
    } else if (this.state === 'SUB_MERCY') {
      const count = 2; // Spare, Flee
      this._handleGridMenu(input, count, () => {
        if (this.subIdx === 0) {
          if (this.spareable) {
            audio.sfx('spare');
            this.outcome = 'spared';
            this.enemyAlpha = 0.45;
            this.engine.state.gold += this.enemy.gold;
            this.engine.state.spared++;
            this._showResult(t('youSpared', loc(this.enemy.name), this.enemy.gold));
          } else {
            audio.sfx('select');
            const hint = getLang() === 'ar'
              ? '* لم يهدأ بعد! استخدمي «تصرف» حتى يصبح اسمه ذهبياً.'
              : '* Not ready to spare yet! Use ACT until its name glows GOLD.';
            this._showActionText(hint, 'ENEMY_TALK');
          }
        } else {
          if (this.enemy.isBoss) {
            audio.sfx('cancel');
            this._showActionText(t('fleeFail'), 'ENEMY_TALK');
          } else {
            audio.sfx('spare');
            this.outcome = 'fled';
            this._showResult(t('fleeSuccess'));
          }
        }
      });
    } else if (this.state === 'FIGHT_BAR') {
      const speed = this.phase === 2 ? 1.15 : 0.92;
      this.fightCursor += dt * speed * this.fightDir;
      if (this.fightCursor >= 1.0) {
        // Missed!
        this.lastDamage = 0;
        this.lastCrit = false;
        this.slashTimer = 0.75;
        this.state = 'FIGHT_ANIM';
      } else if (input.justPressed('confirm')) {
        const dist = Math.abs(this.fightCursor - 0.5); // 0 = dead center
        const accuracy = Math.max(0.25, 1 - dist * 1.85);
        const atk = this.engine.getAtk();
        const base = Math.max(4, atk * 2.4 - this.enemy.def * 0.8);
        this.lastCrit = dist < 0.065;
        this.lastDamage = Math.max(3, Math.round(base * accuracy * (this.lastCrit ? 1.45 : 1)));
        this.enemy.hp = Math.max(0, this.enemy.hp - this.lastDamage);
        this.enemyHurtTimer = 0.55;
        this.screenShake = this.lastCrit ? 0.28 : 0.14;
        this.slashTimer = 0.85;
        audio.sfx('slash');
        setTimeout(() => audio.sfx('enemyHit'), 110);
        this.state = 'FIGHT_ANIM';
      } else if (input.justPressed('cancel')) {
        audio.sfx('cancel');
        this.state = 'MAIN_MENU';
      }
    } else if (this.state === 'FIGHT_ANIM') {
      this.slashTimer -= dt;
      if (this.slashTimer <= 0) {
        if (this.enemy.hp <= 0) {
          this.outcome = 'killed';
          this.enemyAlpha = 0;
          this.engine.state.gold += this.enemy.gold;
          this.engine.state.defeated++;
          const leveled = this.engine.gainXp(this.enemy.xp);
          let res = t('youWon', this.enemy.xp, this.enemy.gold);
          if (leveled) res += '\n' + t('lvUp');
          this._showResult(res);
        } else {
          if (this._checkPhase2()) {
            this._showActionText(t('phase2Alert'), 'ENEMY_TALK');
          } else {
            this._startEnemyTalk();
          }
        }
      }
    } else if (this.state === 'ACTION_TEXT') {
      if (input.justPressed('confirm') || input.justPressed('cancel')) {
        if (this.typedChars < this.flavorText.length) {
          this.typedChars = this.flavorText.length;
        } else {
          audio.sfx('select');
          if (this.nextAfterText === 'ENEMY_TALK') this._startEnemyTalk();
          else {
            this.state = 'MAIN_MENU';
            this._pickIdleFlavor();
          }
        }
      }
    } else if (this.state === 'ENEMY_TALK') {
      this.speechTimer -= dt;
      if (this.speechTimer <= 0 || input.justPressed('confirm')) {
        this._startDodge();
      }
    } else if (this.state === 'DODGE') {
      this._updateDodge(dt, input);
    } else if (this.state === 'RESULT') {
      if (input.justPressed('confirm') || input.justPressed('cancel')) {
        if (this.typedChars < this.flavorText.length) {
          this.typedChars = this.flavorText.length;
        } else {
          this.active = false;
          audio.sfx('confirm');
          if (this.onComplete) this.onComplete(this.outcome);
        }
      }
    }
  }

  _handleGridMenu(input, count, onSelect) {
    if (input.justPressed('cancel')) {
      audio.sfx('cancel');
      this.state = 'MAIN_MENU';
      return;
    }
    if (input.justPressed('right') && this.subIdx + 1 < count) {
      this.subIdx++; audio.sfx('select');
    } else if (input.justPressed('left') && this.subIdx - 1 >= 0) {
      this.subIdx--; audio.sfx('select');
    } else if (input.justPressed('down') && this.subIdx + 2 < count) {
      this.subIdx += 2; audio.sfx('select');
    } else if (input.justPressed('up') && this.subIdx - 2 >= 0) {
      this.subIdx -= 2; audio.sfx('select');
    } else if (input.justPressed('confirm')) {
      onSelect();
    }
  }

  _showActionText(msg, nextState) {
    this.flavorText = msg;
    this.typedChars = 0;
    this.typeTimer = 0;
    this.nextAfterText = nextState;
    this.state = 'ACTION_TEXT';
  }

  _showResult(msg) {
    this.flavorText = msg;
    this.typedChars = 0;
    this.typeTimer = 0;
    this.state = 'RESULT';
    this.targetBoxW = WIDE_W;
  }

  _pickIdleFlavor() {
    if (this.spareable) {
      this.flavorText = getLang() === 'ar'
        ? `* اسم «${loc(this.enemy.name)}» يتوهج بالذهب! يمكنك العفو عنه الآن.`
        : `* ${loc(this.enemy.name)}'s name glows GOLD! You can SPARE now.`;
    } else {
      const list = this.enemy.idleTexts;
      this.flavorText = loc(list[this.turnCount % list.length]);
    }
    this.typedChars = 0;
    this.typeTimer = 0;
  }

  _startEnemyTalk() {
    this.state = 'ENEMY_TALK';
    const speeches = this.enemy.speech;
    let idx = this.turnCount % speeches.length;
    if (this.enemyId === 'veyl') {
      if (this.spareable) idx = 4;
      else if (this.phase === 2) idx = 3;
      else idx = Math.min(2, this.turnCount % 3);
    }
    this.speechText = loc(speeches[idx]);
    this.speechTimer = 1.65;
    audio.sfx('blip', this.enemy.voice);
  }

  _startDodge() {
    this.state = 'DODGE';
    this.targetBoxW = this.phase === 2 ? 380 : 330;
    this.bullets = [];
    this.telegraphs = [];
    this.soulTrail = [];
    this.lane = Math.min(this.lane, this.threadCount - 1);
    this.soulX = 320;
    this.soulY = this._laneY(this.lane);
    this.soulTargetY = this.soulY;
    this.dodgeTimer = 0;
    this.spawnTimer = 0.25;
    this.patternStep = 0;

    // Pick pattern for this enemy & phase
    let pool = this.enemy.patterns;
    if (this.enemyId === 'veyl') {
      pool = this.phase === 2 ? this.enemy.patternsPhase2 : this.enemy.patternsPhase1;
    }
    this.patternName = pool[this.turnCount % pool.length];
    this.dodgeDuration = this.phase === 2 ? 7.2 : (this.enemy.isBoss ? 6.4 : 5.4);
    this.showCyanHint = (this.patternName === 'cyan_waves');
  }

  _updateDodge(dt, input) {
    this.dodgeTimer += dt;
    const rect = this._boxRect();

    // Purple Soul Movement along horizontal glowing threads!
    const moveSpeed = 225;
    let moved = false;
    if (input.isDown('left')) { this.soulX -= moveSpeed * dt; moved = true; }
    if (input.isDown('right')) { this.soulX += moveSpeed * dt; moved = true; }
    this.soulX = Math.max(rect.x + 18, Math.min(rect.x + rect.w - 18, this.soulX));

    if (input.justPressed('up') && this.lane > 0) {
      this.soulTrail.push({ x: this.soulX, y: this.soulY, alpha: 0.7 });
      this.lane--;
      this.soulTargetY = this._laneY(this.lane);
      audio.sfx('threadSnap');
      moved = true;
    } else if (input.justPressed('down') && this.lane < this.threadCount - 1) {
      this.soulTrail.push({ x: this.soulX, y: this.soulY, alpha: 0.7 });
      this.lane++;
      this.soulTargetY = this._laneY(this.lane);
      audio.sfx('threadSnap');
      moved = true;
    }

    const prevY = this.soulY;
    this.soulY += (this.soulTargetY - this.soulY) * Math.min(1, dt * 26);
    if (Math.abs(this.soulY - prevY) > 1.2) moved = true;
    this.soulMoving = moved;

    // Update trail
    for (let i = this.soulTrail.length - 1; i >= 0; i--) {
      this.soulTrail[i].alpha -= dt * 3.5;
      if (this.soulTrail[i].alpha <= 0) this.soulTrail.splice(i, 1);
    }

    // Spawn pattern bullets
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.dodgeTimer < this.dodgeDuration - 0.7) {
      this._spawnPatternWave(rect);
    }

    // Update telegraphs -> convert into active beams when ready
    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const tg = this.telegraphs[i];
      tg.timer -= dt;
      if (tg.timer <= 0) {
        if (tg.onFire) tg.onFire();
        this.telegraphs.splice(i, 1);
      }
    }

    // Update bullets & check collisions
    const hitRadius = 8;
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.age = (b.age || 0) + dt;
      if (b.kind === 'sine') {
        b.x += b.vx * dt;
        b.y = b.baseY + Math.sin(b.age * b.freq + b.phase) * b.amp;
      } else if (b.kind === 'pendulum') {
        b.angle += b.angSpeed * dt;
        b.x = b.cx + Math.sin(b.angle) * b.len;
        b.y = b.cy + Math.cos(b.angle) * (b.len * 0.62);
      } else if (b.kind === 'beam') {
        b.life -= dt;
      } else {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
      }

      // Collision check
      let hit = false;
      if (b.kind === 'beam') {
        if (Math.abs(this.soulY - b.y) < b.halfH + hitRadius && this.soulX >= rect.x && this.soulX <= rect.x + rect.w) {
          hit = true;
        }
      } else if (b.kind === 'cyan_bar') {
        // Cyan bar spans box height; harms ONLY if player is moving!
        if (this.soulMoving && Math.abs(this.soulX - b.x) < b.halfW + hitRadius) {
          hit = true;
        }
      } else {
        const dx = this.soulX - b.x;
        const dy = this.soulY - b.y;
        const r = (b.r || 7) + hitRadius;
        if (dx * dx + dy * dy < r * r) hit = true;
      }

      if (hit && this.invuln <= 0) {
        this._damagePlayer();
        if (b.kind !== 'beam' && b.kind !== 'cyan_bar') this.bullets.splice(i, 1);
        continue;
      }

      // Cull expired / out-of-bounds
      if (b.kind === 'beam' && b.life <= 0) {
        this.bullets.splice(i, 1);
      } else if (b.kind === 'pendulum' && b.age > 3.6) {
        this.bullets.splice(i, 1);
      } else if (b.x < rect.x - 60 || b.x > rect.x + rect.w + 60 || b.y < rect.y - 60 || b.y > rect.y + rect.h + 60) {
        this.bullets.splice(i, 1);
      }
    }

    if (this.dodgeTimer >= this.dodgeDuration) {
      this.bullets = [];
      this.telegraphs = [];
      this.turnCount++;
      this.state = 'MAIN_MENU';
      this.targetBoxW = WIDE_W;
      this.showCyanHint = false;
      this._pickIdleFlavor();
    }
  }

  _damagePlayer() {
    const def = this.engine.getDef() + this.tempDefBuff;
    const raw = Math.max(2, Math.round(this.enemy.atk - def * 0.45));
    this.engine.state.hp = Math.max(0, this.engine.state.hp - raw);
    // Torn Notebook & Polished Glasses give generous invulnerability frames!
    this.invuln = this.engine.state.armor === 'polished_glasses' ? 1.45 : 1.15;
    this.screenShake = 0.22;
    audio.sfx('hit');
    if (this.engine.state.hp <= 0) {
      this.active = false;
      this.engine.triggerGameOver(this.enemyId, this.onComplete);
    }
  }

  _spawnPatternWave(rect) {
    const step = this.patternStep++;
    const fast = this.isGenocideVeyl ? 1.22 : (this.phase === 2 ? 1.12 : 1.0);
    const lanes = this.threadCount;

    switch (this.patternName) {
      case 'ink_lanes': {
        this.spawnTimer = 0.72 / fast;
        const safe = step % lanes;
        const fromLeft = step % 2 === 0;
        for (let l = 0; l < lanes; l++) {
          if (l === safe) continue;
          const y = this._laneY(l);
          this.bullets.push({
            kind: 'orb', x: fromLeft ? rect.x - 8 : rect.x + rect.w + 8, y,
            vx: (fromLeft ? 165 : -165) * fast, vy: 0, r: 8, color: '#FFFFFF', outline: '#C84BFF'
          });
        }
        break;
      }
      case 'ink_rain': {
        this.spawnTimer = 0.36 / fast;
        const rx = rect.x + 24 + Math.random() * (rect.w - 48);
        this.bullets.push({
          kind: 'nib', x: rx, y: rect.y - 10,
          vx: (Math.random() - 0.5) * 28, vy: 145 * fast, r: 7, color: '#E8D4FF', outline: '#9B42E8'
        });
        break;
      }
      case 'quill_sweep': {
        this.spawnTimer = 0.92 / fast;
        const safe = Math.floor(Math.random() * lanes);
        const fromLeft = step % 2 === 0;
        for (let l = 0; l < lanes; l++) {
          if (l === safe) continue;
          const y = this._laneY(l);
          this.telegraphs.push({
            type: 'lane_arrow', y, fromLeft, timer: 0.32,
            onFire: () => {
              this.bullets.push({
                kind: 'quill', x: fromLeft ? rect.x - 10 : rect.x + rect.w + 10, y,
                vx: (fromLeft ? 230 : -230) * fast, vy: 0, r: 8, color: '#FFD966', outline: '#FFFFFF'
              });
            }
          });
        }
        break;
      }
      case 'quill_pincer': {
        this.spawnTimer = 0.78 / fast;
        const lane = step % lanes;
        const y = this._laneY(lane);
        this.bullets.push({ kind: 'quill', x: rect.x - 8, y, vx: 195 * fast, vy: 0, r: 7, color: '#FFFFFF', outline: '#C84BFF' });
        this.bullets.push({ kind: 'quill', x: rect.x + rect.w + 8, y, vx: -195 * fast, vy: 0, r: 7, color: '#FFFFFF', outline: '#C84BFF' });
        const dropX = rect.x + 40 + ((step * 67) % (rect.w - 80));
        this.bullets.push({ kind: 'nib', x: dropX, y: rect.y - 8, vx: 0, vy: 150 * fast, r: 7, color: '#FFD966' });
        break;
      }
      case 'moth_sine': {
        this.spawnTimer = 0.56 / fast;
        const fromLeft = step % 2 === 0;
        const baseY = this._laneY(step % lanes);
        this.bullets.push({
          kind: 'sine', x: fromLeft ? rect.x - 8 : rect.x + rect.w + 8, y: baseY, baseY,
          vx: (fromLeft ? 150 : -150) * fast, amp: 24, freq: 5.5, phase: step,
          r: 7, color: '#8EF2FF', outline: '#C84BFF'
        });
        break;
      }
      case 'cyan_waves': {
        this.spawnTimer = 1.05 / fast;
        const fromLeft = step % 2 === 0;
        this.bullets.push({
          kind: 'cyan_bar', x: fromLeft ? rect.x - 6 : rect.x + rect.w + 6, y: rect.y + rect.h / 2,
          vx: (fromLeft ? 180 : -180) * fast, vy: 0, halfW: 6, color: '#45E6FF'
        });
        // Add a single dodgeable white orb on non-center lane every other wave
        if (step % 2 === 1) {
          const l = (step === 1) ? 0 : lanes - 1;
          this.bullets.push({
            kind: 'orb', x: rect.x + rect.w + 8, y: this._laneY(l),
            vx: -145 * fast, vy: 0, r: 7, color: '#FFFFFF', outline: '#6CE5FF'
          });
        }
        break;
      }
      case 'bell_pendulum': {
        this.spawnTimer = 0.85 / fast;
        if (step % 2 === 0) {
          this.bullets.push({
            kind: 'pendulum', cx: 320, cy: rect.y - 12, len: 135,
            angle: -1.15, angSpeed: 1.95 * fast, x: 320, y: rect.y, r: 9,
            color: '#FFD966', outline: '#FF8833'
          });
        }
        const lane = Math.floor(Math.random() * lanes);
        this.bullets.push({
          kind: 'orb', x: step % 2 === 0 ? rect.x - 8 : rect.x + rect.w + 8, y: this._laneY(lane),
          vx: (step % 2 === 0 ? 185 : -185) * fast, vy: 0, r: 7, color: '#FFE088', outline: '#FF8833'
        });
        break;
      }
      case 'lantern_lanes': {
        this.spawnTimer = 0.68 / fast;
        const safe = (step * 2) % lanes;
        for (let l = 0; l < lanes; l++) {
          if (l === safe) continue;
          this.bullets.push({
            kind: 'orb', x: rect.x + rect.w + 8, y: this._laneY(l),
            vx: -195 * fast, vy: 0, r: 8, color: '#FFBE4D', outline: '#FFFFFF'
          });
        }
        break;
      }
      case 'veyl_quills': {
        this.spawnTimer = 0.62 / fast;
        const safe = step % lanes;
        const fromLeft = step % 2 === 0;
        for (let l = 0; l < lanes; l++) {
          if (l === safe || (lanes === 4 && l === (safe + 2) % 4)) continue;
          const y = this._laneY(l);
          this.bullets.push({
            kind: 'quill', x: fromLeft ? rect.x - 10 : rect.x + rect.w + 10, y,
            vx: (fromLeft ? 225 : -225) * fast, vy: 0, r: 8, color: '#FFD966', outline: '#C84BFF'
          });
        }
        break;
      }
      case 'veyl_starburst': {
        this.spawnTimer = 0.88 / fast;
        const cx = rect.x + (step % 2 === 0 ? 48 : rect.w - 48);
        const cy = rect.y + rect.h / 2;
        const spokes = 6;
        for (let s = 0; s < spokes; s++) {
          const a = (s * Math.PI * 2) / spokes + step * 0.4;
          this.bullets.push({
            kind: 'star', x: cx, y: cy,
            vx: Math.cos(a) * 145 * fast, vy: Math.sin(a) * 125 * fast,
            r: 7, color: '#E8A8FF', outline: '#FFFFFF'
          });
        }
        break;
      }
      case 'veyl_beams': {
        this.spawnTimer = 1.05 / fast;
        // Telegraph 2 of the 4 lanes, then fire glowing violet memory beams!
        const l1 = step % lanes;
        const l2 = (step + 2) % lanes;
        for (const l of [l1, l2]) {
          const y = this._laneY(l);
          this.telegraphs.push({
            type: 'beam_warn', y, timer: 0.48,
            onFire: () => {
              audio.sfx('slash');
              this.bullets.push({ kind: 'beam', x: 320, y, halfH: 9, life: 0.34, color: '#D77AFF' });
            }
          });
        }
        break;
      }
    }
  }

  render(ctx, time) {
    ctx.save();
    if (this.screenShake > 0) {
      const mag = this.screenShake * 18;
      ctx.translate(Math.round((Math.random() - 0.5) * mag), Math.round((Math.random() - 0.5) * mag));
    }

    // Pure Undertale Black Canvas + subtle violet grid horizon for bosses
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 640, 480);

    // Classic subtle green/violet Undertale battle background wireframe grid!
    ctx.strokeStyle = this.phase === 2 ? 'rgba(190, 70, 255, 0.28)' : 'rgba(110, 50, 175, 0.22)';
    ctx.lineWidth = 1;
    for (let gx = 20; gx <= 620; gx += 40) {
      ctx.beginPath(); ctx.moveTo(gx, 14); ctx.lineTo(gx, 218); ctx.stroke();
    }
    for (let gy = 20; gy <= 210; gy += 36) {
      ctx.beginPath(); ctx.moveTo(20, gy); ctx.lineTo(620, gy); ctx.stroke();
    }

    // Enemy Sprite
    drawBattleEnemy(ctx, this.enemyId, 320, 130, time, {
      hurtTimer: this.enemyHurtTimer,
      spareable: this.spareable,
      phase: this.phase,
      alpha: this.enemyAlpha,
    });

    // Enemy Name & HP Bar (when fighting or boss)
    if (this.enemy.isBoss || this.state === 'FIGHT_ANIM' || this.enemy.hp < this.enemy.maxHp) {
      const bw = 180, bh = 9;
      const bx = 320 - bw / 2, by = 28;
      const titleStr = this.phase === 2
        ? `${loc(this.enemy.name)}  ✦  ${getLang() === 'ar' ? 'المرحلة ٢' : 'PHASE II'}`
        : loc(this.enemy.name);
      drawText(ctx, titleStr, 320, 6, {
        align: 'center', size: getLang() === 'ar' ? 14 : 12,
        color: this.spareable ? '#FFE84D' : (this.phase === 2 ? '#F0B8FF' : '#E2D4FF'),
        shadow: '#000000'
      });
      ctx.fillStyle = '#331122';
      ctx.fillRect(bx, by, bw, bh);
      const ratio = Math.max(0, this.enemy.hp / this.enemy.maxHp);
      ctx.fillStyle = this.spareable ? '#FFE84D' : (this.phase === 2 ? '#D77AFF' : '#55FF66');
      ctx.fillRect(bx, by, Math.round(bw * ratio), bh);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, bw, bh);
    }

    // Slash Animation & Floating Damage Numbers
    if (this.state === 'FIGHT_ANIM') {
      const p = 1 - Math.max(0, this.slashTimer / 0.85);
      if (p < 0.45) {
        const sp = p / 0.45;
        ctx.strokeStyle = this.lastCrit ? '#FFE84D' : '#FFFFFF';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(265, 68);
        ctx.lineTo(265 + 110 * sp, 68 + 100 * sp);
        ctx.stroke();
      }
      const dmgText = this.lastDamage > 0
        ? (this.lastCrit ? `${this.lastDamage}!` : `${this.lastDamage}`)
        : t('miss');
      const dmgY = 92 - Math.sin(Math.min(1, p * 2) * Math.PI) * 24;
      drawText(ctx, dmgText, 320, dmgY, {
        align: 'center', size: this.lastCrit ? 28 : 24,
        color: this.lastDamage > 0 ? (this.lastCrit ? '#FFE84D' : '#FF4455') : '#BBBBBB',
        shadow: '#000000'
      });
    }

    // Enemy Speech Bubble (Classic Undertale white bubble on the right!)
    if (this.state === 'ENEMY_TALK' && this.speechText) {
      const sx = 415, sy = 56, sw = 195, sh = 74;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(sx, sy, sw, sh);
      // Bubble pointer triangle
      ctx.beginPath();
      ctx.moveTo(sx, sy + 28);
      ctx.lineTo(sx - 14, sy + 36);
      ctx.lineTo(sx, sy + 44);
      ctx.fill();
      ctx.save();
      const lang = getLang();
      ctx.font = lang === 'ar' ? '700 14px "Cairo", sans-serif' : '700 12px "Courier New", monospace';
      const lines = wrapText(ctx, this.speechText, sw - 20);
      lines.slice(0, 3).forEach((ln, i) => {
        drawText(ctx, ln, lang === 'ar' ? sx + sw - 12 : sx + 12, sy + 12 + i * 20, {
          size: lang === 'ar' ? 14 : 12, color: '#000000'
        });
      });
      ctx.restore();
    }

    // ==================== BATTLE BOX ====================
    const rect = this._boxRect();
    ctx.fillStyle = '#000000';
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    ctx.strokeStyle = this.phase === 2 ? '#E4A8FF' : '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);

    if (this.state === 'MAIN_MENU' || this.state === 'ACTION_TEXT' || this.state === 'RESULT') {
      this._renderFlavorBox(ctx, rect);
    } else if (this.state === 'SUB_ACT') {
      this._renderSubGrid(ctx, rect, this.enemy.acts.map(a => ({
        label: loc(a.label),
        color: '#FFFFFF',
      })));
    } else if (this.state === 'SUB_ITEM') {
      const inv = this.engine.state.inventory;
      this._renderSubGrid(ctx, rect, inv.map(id => ({
        label: `${loc(ITEMS[id].name)} ${ITEMS[id].heal ? `(+${ITEMS[id].heal})` : ''}`,
        color: '#FFFFFF',
      })));
    } else if (this.state === 'SUB_MERCY') {
      this._renderSubGrid(ctx, rect, [
        { label: `${t('spare')} — ${loc(this.enemy.name)}`, color: this.spareable ? '#FFE84D' : '#FFFFFF' },
        { label: t('flee'), color: this.enemy.isBoss ? '#777777' : '#FFFFFF' },
      ]);
    } else if (this.state === 'FIGHT_BAR') {
      this._renderFightBar(ctx, rect);
    } else if (this.state === 'DODGE') {
      this._renderDodgeBox(ctx, rect, time);
    }

    // ==================== PLAYER STATUS BAR ====================
    const st = this.engine.state;
    const barY = 392;
    drawText(ctx, getLang() === 'ar' ? 'بيرسي' : 'PERCY', 36, barY, { align: 'left', size: 17, color: '#FFFFFF' });
    drawText(ctx, `LV ${st.lv}`, 128, barY + 2, { lang: 'en', align: 'left', size: 14, color: '#D7A8FF' });

    drawText(ctx, 'HP', 216, barY + 2, { lang: 'en', align: 'left', size: 14, color: '#FFFFFF' });
    const hpW = Math.min(130, st.maxHp * 4.5);
    ctx.fillStyle = '#B81D24';
    ctx.fillRect(248, barY + 1, hpW, 18);
    ctx.fillStyle = '#FFE84D';
    ctx.fillRect(248, barY + 1, Math.round(hpW * (st.hp / st.maxHp)), 18);
    drawText(ctx, `${st.hp} / ${st.maxHp}`, 258 + hpW, barY + 2, { lang: 'en', align: 'left', size: 14, color: '#FFFFFF' });
    drawText(ctx, `${st.gold} G`, 602, barY + 2, { lang: 'en', align: 'right', size: 14, color: '#FFE84D' });

    // ==================== 4 CLASSIC UNDERTALE BUTTONS ====================
    const btns = [
      { key: 'fight', icon: '⚔' },
      { key: 'act', icon: '✦' },
      { key: 'item', icon: '◈' },
      { key: 'mercy', icon: '✚' },
    ];
    const isAr = getLang() === 'ar';
    const btnW = 128, btnH = 42, gap = 18;
    const startX = 36;
    const btnY = 424;

    for (let i = 0; i < 4; i++) {
      const drawSlot = isAr ? (3 - i) : i;
      const bx = startX + drawSlot * (btnW + gap);
      const selected = (this.state === 'MAIN_MENU' || this.state.startsWith('SUB_')) && this.mainIdx === i;
      const isMercyReady = (i === 3 && this.spareable);
      const borderCol = selected ? '#FFE84D' : (isMercyReady ? '#FFE84D' : '#FF7F27');

      ctx.fillStyle = selected ? '#241300' : '#000000';
      ctx.fillRect(bx, btnY, btnW, btnH);
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = 3;
      ctx.strokeRect(bx, btnY, btnW, btnH);

      if (selected && this.state === 'MAIN_MENU') {
        drawHeart(ctx, isAr ? bx + btnW - 18 : bx + 18, btnY + btnH / 2, 0.9, '#C84BFF', true);
      } else {
        drawText(ctx, btns[i].icon, isAr ? bx + btnW - 18 : bx + 18, btnY + 12, {
          align: 'center', size: 16, color: borderCol
        });
      }
      drawText(ctx, t(btns[i].key), isAr ? bx + btnW - 36 : bx + 36, btnY + (isAr ? 9 : 13), {
        align: isAr ? 'right' : 'left', size: isAr ? 17 : 15, color: borderCol
      });
    }

    // Phase 2 dramatic flash overlay
    if (this.flashAlpha > 0) {
      ctx.fillStyle = `rgba(210, 120, 255, ${this.flashAlpha})`;
      ctx.fillRect(0, 0, 640, 480);
    }

    ctx.restore();
  }

  _renderFlavorBox(ctx, rect) {
    const lang = getLang();
    const visible = this.flavorText.slice(0, this.typedChars);
    ctx.save();
    ctx.font = lang === 'ar' ? '700 18px "Cairo", sans-serif' : '700 16px "Courier New", monospace';
    const lines = wrapText(ctx, visible, rect.w - 40);
    lines.slice(0, 4).forEach((ln, i) => {
      drawText(ctx, ln, lang === 'ar' ? rect.x + rect.w - 20 : rect.x + 20, rect.y + 18 + i * 30, {
        size: lang === 'ar' ? 18 : 16, color: '#FFFFFF'
      });
    });
    ctx.restore();
  }

  _renderSubGrid(ctx, rect, items) {
    const isAr = getLang() === 'ar';
    const colW = (rect.w - 44) / 2;
    const maxShow = Math.min(items.length, 6);
    for (let i = 0; i < maxShow; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const cx = isAr
        ? (rect.x + rect.w - 24 - col * colW)
        : (rect.x + 24 + col * colW);
      const cy = rect.y + 20 + row * 40;
      const selected = i === this.subIdx;
      if (selected) {
        drawHeart(ctx, isAr ? cx - 6 : cx + 6, cy + 11, 0.85, '#C84BFF', true);
      }
      drawText(ctx, items[i].label, isAr ? cx - 24 : cx + 24, cy, {
        align: isAr ? 'right' : 'left',
        size: isAr ? 17 : 15,
        color: selected ? '#FFE84D' : items[i].color
      });
    }
  }

  _renderFightBar(ctx, rect) {
    // Classic Undertale elliptical target bar
    const midX = rect.x + rect.w / 2;
    const midY = rect.y + rect.h / 2;
    ctx.save();
    ctx.strokeStyle = '#6A3A99';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(midX, midY, rect.w * 0.44, 48, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Center sweet-spot glow zone
    ctx.fillStyle = 'rgba(200, 75, 255, 0.25)';
    ctx.fillRect(midX - 24, rect.y + 18, 48, rect.h - 36);
    ctx.fillStyle = 'rgba(255, 232, 77, 0.35)';
    ctx.fillRect(midX - 8, rect.y + 18, 16, rect.h - 36);

    // Tick marks
    for (let i = -4; i <= 4; i++) {
      ctx.fillStyle = i === 0 ? '#FFE84D' : '#8866AA';
      ctx.fillRect(midX + i * 52 - 1, rect.y + 24, 2, rect.h - 48);
    }

    // Moving reticle bar
    const rx = rect.x + 14 + this.fightCursor * (rect.w - 28);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(Math.round(rx - 5), rect.y + 12, 10, rect.h - 24);
    ctx.fillStyle = '#C84BFF';
    ctx.fillRect(Math.round(rx - 2), rect.y + 12, 4, rect.h - 24);

    drawText(ctx, getLang() === 'ar' ? 'اضغط Z في المنتصف!' : 'PRESS Z AT CENTER!', midX, rect.y + rect.h - 24, {
      align: 'center', size: 13, color: '#D7A8FF'
    });
    ctx.restore();
  }

  _renderDodgeBox(ctx, rect, time) {
    ctx.save();
    // Clip to inside of battle box
    ctx.beginPath();
    ctx.rect(rect.x + 2, rect.y + 2, rect.w - 4, rect.h - 4);
    ctx.clip();

    // Draw the 3 (or 4!) signature GLOWING PURPLE SILK THREADS!
    for (let l = 0; l < this.threadCount; l++) {
      const ty = Math.round(this._laneY(l));
      const active = (l === this.lane);
      ctx.strokeStyle = active ? '#D77AFF' : '#8B2FD6';
      ctx.lineWidth = active ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(rect.x + 6, ty);
      ctx.lineTo(rect.x + rect.w - 6, ty);
      ctx.stroke();

      // Luminous wall nodes
      ctx.fillStyle = active ? '#F2CCFF' : '#A64DFF';
      ctx.fillRect(rect.x + 4, ty - 3, 6, 6);
      ctx.fillRect(rect.x + rect.w - 10, ty - 3, 6, 6);
    }

    // Telegraphs (warning strips & arrows before fast attacks!)
    for (const tg of this.telegraphs) {
      if (tg.type === 'beam_warn') {
        ctx.fillStyle = 'rgba(215, 122, 255, 0.25)';
        ctx.fillRect(rect.x + 2, tg.y - 10, rect.w - 4, 20);
        ctx.strokeStyle = '#FFE84D';
        ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.moveTo(rect.x, tg.y); ctx.lineTo(rect.x + rect.w, tg.y); ctx.stroke();
        ctx.setLineDash([]);
      } else if (tg.type === 'lane_arrow') {
        const ax = tg.fromLeft ? rect.x + 14 : rect.x + rect.w - 14;
        drawText(ctx, '!', ax, tg.y - 9, { align: 'center', size: 16, color: '#FFE84D' });
      }
    }

    // Bullets
    for (const b of this.bullets) {
      if (b.kind === 'beam') {
        ctx.fillStyle = '#C84BFF';
        ctx.fillRect(rect.x + 2, b.y - b.halfH, rect.w - 4, b.halfH * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(rect.x + 2, b.y - 4, rect.w - 4, 8);
      } else if (b.kind === 'cyan_bar') {
        ctx.fillStyle = 'rgba(69, 230, 255, 0.88)';
        ctx.fillRect(b.x - b.halfW, rect.y + 4, b.halfW * 2, rect.h - 8);
        ctx.fillStyle = '#E0FAFF';
        ctx.fillRect(b.x - 2, rect.y + 4, 4, rect.h - 8);
      } else if (b.kind === 'quill') {
        ctx.fillStyle = b.outline || '#FFFFFF';
        ctx.fillRect(b.x - 11, b.y - 4, 22, 8);
        ctx.fillStyle = b.color || '#FFD966';
        ctx.fillRect(b.x - 8, b.y - 2, 16, 4);
      } else if (b.kind === 'star') {
        ctx.fillStyle = b.color || '#E8A8FF';
        ctx.fillRect(b.x - 6, b.y - 2, 12, 4);
        ctx.fillRect(b.x - 2, b.y - 6, 4, 12);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(b.x - 2, b.y - 2, 4, 4);
      } else {
        ctx.fillStyle = b.outline || '#C84BFF';
        ctx.beginPath();
        ctx.arc(b.x, b.y, (b.r || 7) + 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = b.color || '#FFFFFF';
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r || 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Purple Soul afterimage trail
    for (const tr of this.soulTrail) {
      ctx.save();
      ctx.globalAlpha = tr.alpha * 0.55;
      drawHeart(ctx, tr.x, tr.y, 1, '#C84BFF', false);
      ctx.restore();
    }

    // Purple Soul Heart (blinks during invuln frames)
    const visible = this.invuln <= 0 || Math.floor(time * 18) % 2 === 0;
    if (visible) {
      drawHeart(ctx, this.soulX, this.soulY, 1.05, '#C84BFF', true);
    }

    ctx.restore();

    // Helpful crisp hint above the dodge box
    const hint = this.showCyanHint ? t('blueHint') : (this.turnCount === 0 ? t('purpleHint') : '');
    if (hint) {
      drawText(ctx, hint, 320, BOX_Y - 22, {
        align: 'center', size: 12, color: this.showCyanHint ? '#45E6FF' : '#D7A8FF', shadow: '#000000'
      });
    }
  }
}
