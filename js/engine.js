// Core Game Engine for UNDERTALE: PURPLE
import { audio } from './audio.js';
import { t, loc, getLang, setLang, ITEMS, wrapText, drawText } from './i18n.js';
import { drawHeart, drawSaveStar, drawPercy, drawNPC, drawPortrait } from './sprites.js';
import { DIALOGUES, NOTEBOOK_ENTRIES, ENDINGS } from './story.js';
import { ROOMS, THEMES, TILE, COLS, ROWS, isTileSolid } from './maps.js';
import { BattleSystem } from './battle.js';

const SAVE_KEY = 'utp_save_v1';

const SHOP_STOCK = [
  'violet_tea',
  'starlight_biscuit',
  'notebook_page',
  'ink_drop',
  'polished_glasses',
  'gilded_nib',
];

export class GameEngine {
  constructor(canvas, onUiSync) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.onUiSync = onUiSync || (() => {});

    this.time = 0;
    this.mode = 'TITLE'; // TITLE | CHAPTERS | OVERWORLD | DIALOGUE | BATTLE | SHOP | MENU | SAVE | GAMEOVER | ENDING
    this.fade = 0;
    this.fadeDir = 0;
    this.fadeCallback = null;

    this.battle = new BattleSystem(this);
    this.particles = [];
    for (let i = 0; i < 34; i++) {
      this.particles.push({
        x: Math.random() * 640,
        y: Math.random() * 480,
        vy: -8 - Math.random() * 14,
        vx: (Math.random() - 0.5) * 10,
        size: Math.random() < 0.5 ? 2 : 3,
        phase: Math.random() * 6.28,
      });
    }

    this.titleIdx = 0;
    this.chapterIdx = 0;
    this.roomBannerTimer = 0;
    this.alertTimer = 0; // '!' encounter exclamation
    this.alertCallback = null;

    // Dialogue state
    this.dlgQueue = [];
    this.dlgIdx = 0;
    this.dlgChars = 0;
    this.dlgTypeTimer = 0;
    this.dlgOnDone = null;

    // Save modal
    this.saveIdx = 0;
    this.saveMsg = '';
    this.saveDone = false;

    // Shop state
    this.shopMode = 'MAIN'; // MAIN | BUY
    this.shopIdx = 0;
    this.shopMsg = '';

    // Overworld Menu state
    this.menuTab = 'MAIN'; // MAIN | ITEM | STAT | NOTEBOOK
    this.menuIdx = 0;
    this.menuSubIdx = 0;
    this.menuMsg = '';

    // Game Over state
    this.goIdx = 0;
    this.goEnemyId = null;
    this.goOnComplete = null;
    this.goShards = [];

    // Ending state
    this.ending = null;
    this.endingSlide = 0;
    this.endingChars = 0;
    this.endingTimer = 0;

    // Ch1 lantern puzzle live sequence
    this.lanternSeq = [];

    this._resetState();
    this.hasSave = this._checkSaveExists();

    audio.playTrack('title');
  }

  _resetState(chapter = 1) {
    this.state = {
      room: 'ch1_garden',
      x: 4.5 * TILE,
      y: 5.5 * TILE,
      dir: 'right',
      walkFrame: 0,
      walkTimer: 0,
      lv: 1,
      xp: 0,
      hp: 20,
      maxHp: 20,
      gold: 15,
      weapon: 'torn_notebook',
      armor: 'cloudy_glasses',
      inventory: ['violet_tea', 'starlight_biscuit'],
      notebook: ['page1'],
      flags: {},
      spared: 0,
      defeated: 0,
      playTime: 0,
    };

    if (chapter === 2) {
      this.state.room = 'ch2_bridge';
      this.state.x = 2.0 * TILE;
      this.state.y = 5.5 * TILE;
      this.state.gold = 65;
      this.state.spared = 2;
      this.state.flags = { vesper_met: true, ch1_lantern_solved: true, vesper_study_done: true, done_inkwisp: true, boss_quillshade_done: true };
      this.state.notebook = ['page1', 'page2'];
      this.state.inventory = ['violet_tea', 'starlight_biscuit', 'notebook_page'];
    } else if (chapter === 3) {
      this.state.room = 'ch3_hall';
      this.state.x = 2.0 * TILE;
      this.state.y = 5.5 * TILE;
      this.state.hp = 24;
      this.state.maxHp = 24;
      this.state.gold = 110;
      this.state.spared = 5;
      this.state.armor = 'polished_glasses';
      this.state.weapon = 'gilded_nib';
      this.state.flags = {
        vesper_met: true, ch1_lantern_solved: true, vesper_study_done: true, done_inkwisp: true, boss_quillshade_done: true,
        done_glimmoth: true, done_chime: true, ch2_crystals_solved: true, boss_cinderbell_done: true,
      };
      this.state.notebook = ['page1', 'page2', 'page3'];
      this.state.inventory = ['starlight_biscuit', 'notebook_page', 'ink_drop', 'violet_tea'];
    }
    this.lanternSeq = [];
  }

  _checkSaveExists() {
    try { return !!localStorage.getItem(SAVE_KEY); } catch { return false; }
  }

  saveGame() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
      this.hasSave = true;
    } catch {}
  }

  loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!parsed || !ROOMS[parsed.room]) return false;
      this.state = parsed;
      return true;
    } catch { return false; }
  }

  getAtk() {
    const base = 7 + (this.state.lv - 1) * 3;
    return base + (this.state.weapon === 'gilded_nib' ? 5 : 2);
  }

  getDef() {
    const base = 4 + (this.state.lv - 1) * 2;
    return base + (this.state.armor === 'polished_glasses' ? 4 : 2);
  }

  getWeaponName() {
    if (this.state.weapon === 'gilded_nib') return loc(ITEMS.gilded_nib.name);
    return getLang() === 'ar' ? 'الدفتر الممزق' : 'Torn Notebook';
  }

  getArmorName() {
    if (this.state.armor === 'polished_glasses') return loc(ITEMS.polished_glasses.name);
    return getLang() === 'ar' ? 'نظارات ضبابية' : 'Cloudy Glasses';
  }

  getRoute() {
    if (this.state.defeated === 0) return 'pacifist';
    if (this.state.spared === 0 && this.state.defeated >= 3) return 'genocide';
    return 'neutral';
  }

  healPlayer(amt) {
    const before = this.state.hp;
    this.state.hp = Math.min(this.state.maxHp, this.state.hp + amt);
    return this.state.hp - before;
  }

  equipItem(itemId) {
    const def = ITEMS[itemId];
    if (!def) return;
    if (def.type === 'weapon') this.state.weapon = itemId;
    if (def.type === 'armor') this.state.armor = itemId;
  }

  gainXp(xp) {
    this.state.xp += xp;
    const needed = this.state.lv * 35;
    if (this.state.xp >= needed && this.state.lv < 10) {
      this.state.lv++;
      this.state.maxHp += 4;
      this.state.hp = this.state.maxHp;
      return true;
    }
    return false;
  }

  addNotebook(pageId) {
    if (pageId && NOTEBOOK_ENTRIES[pageId] && !this.state.notebook.includes(pageId)) {
      this.state.notebook.push(pageId);
    }
  }

  startFade(cb) {
    this.fade = 0;
    this.fadeDir = 1;
    this.fadeCallback = cb;
  }

  startDialogue(lines, onDone = null) {
    if (!lines || lines.length === 0) {
      if (onDone) onDone();
      return;
    }
    this.dlgQueue = lines;
    this.dlgIdx = 0;
    this.dlgChars = 0;
    this.dlgTypeTimer = 0;
    this.dlgOnDone = onDone;
    this.mode = 'DIALOGUE';
  }

  startEncounter(enemyId, onComplete) {
    audio.sfx('encounter');
    this.alertTimer = 0.55;
    this.alertCallback = () => {
      this.mode = 'BATTLE';
      this.battle.start(enemyId, (outcome) => {
        this.mode = 'OVERWORLD';
        const theme = THEMES[ROOMS[this.state.room].theme];
        audio.playTrack(theme.music);
        if (onComplete) onComplete(outcome);
      });
    };
  }

  triggerGameOver(enemyId, onComplete) {
    this.mode = 'GAMEOVER';
    this.goIdx = 0;
    this.goEnemyId = enemyId;
    this.goOnComplete = onComplete;
    audio.stopMusic();
    audio.sfx('shatter');
    this.goShards = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + Math.random() * 0.3;
      const spd = 65 + Math.random() * 110;
      this.goShards.push({
        x: 320, y: 210,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 45,
        size: 5 + Math.floor(Math.random() * 5),
      });
    }
  }

  triggerEnding(routeOverride = null) {
    const r = routeOverride || this.getRoute();
    this.ending = ENDINGS[r] || ENDINGS.neutral;
    this.endingSlide = 0;
    this.endingChars = 0;
    this.endingTimer = 0;
    this.mode = 'ENDING';
    audio.playTrack('ending');
  }

  enterRoom(roomId, spawnX, spawnY) {
    this.startFade(() => {
      this.state.room = roomId;
      this.state.x = spawnX * TILE;
      this.state.y = spawnY * TILE;
      this.roomBannerTimer = 2.6;
      const theme = THEMES[ROOMS[roomId].theme];
      audio.playTrack(theme.music);
    });
  }

  // ==================== UPDATE LOOP ====================
  update(dt, input) {
    this.time += dt;

    // Ambient floating dust/petals
    for (const p of this.particles) {
      p.y += p.vy * dt;
      p.x += (p.vx + Math.sin(this.time + p.phase) * 8) * dt;
      if (p.y < -8) { p.y = 488; p.x = Math.random() * 640; }
      if (p.x < -8) p.x = 648;
      if (p.x > 648) p.x = -8;
    }

    // Fade transition
    if (this.fadeDir !== 0) {
      this.fade += this.fadeDir * dt * 3.8;
      if (this.fadeDir === 1 && this.fade >= 1) {
        this.fade = 1;
        if (this.fadeCallback) { const cb = this.fadeCallback; this.fadeCallback = null; cb(); }
        this.fadeDir = -1;
      } else if (this.fadeDir === -1 && this.fade <= 0) {
        this.fade = 0;
        this.fadeDir = 0;
      }
      return;
    }

    // Encounter '!' beat
    if (this.alertTimer > 0) {
      this.alertTimer -= dt;
      if (this.alertTimer <= 0 && this.alertCallback) {
        const cb = this.alertCallback;
        this.alertCallback = null;
        cb();
      }
      return;
    }

    if (this.mode !== 'TITLE' && this.mode !== 'CHAPTERS' && this.mode !== 'ENDING') {
      this.state.playTime += dt;
    }

    if (this.roomBannerTimer > 0) this.roomBannerTimer = Math.max(0, this.roomBannerTimer - dt);

    switch (this.mode) {
      case 'TITLE': this._updateTitle(input); break;
      case 'CHAPTERS': this._updateChapters(input); break;
      case 'OVERWORLD': this._updateOverworld(dt, input); break;
      case 'DIALOGUE': this._updateDialogue(dt, input); break;
      case 'BATTLE': this.battle.update(dt, input); break;
      case 'SAVE': this._updateSave(input); break;
      case 'SHOP': this._updateShop(input); break;
      case 'MENU': this._updateMenu(input); break;
      case 'GAMEOVER': this._updateGameOver(dt, input); break;
      case 'ENDING': this._updateEnding(dt, input); break;
    }
  }

  _titleOptions() {
    const opts = [];
    if (this.hasSave) opts.push('continue');
    opts.push('new', 'chapters', 'lang');
    return opts;
  }

  _updateTitle(input) {
    const opts = this._titleOptions();
    if (this.titleIdx >= opts.length) this.titleIdx = 0;
    if (input.justPressed('up')) {
      this.titleIdx = (this.titleIdx + opts.length - 1) % opts.length;
      audio.sfx('select');
    } else if (input.justPressed('down')) {
      this.titleIdx = (this.titleIdx + 1) % opts.length;
      audio.sfx('select');
    } else if (input.justPressed('confirm')) {
      audio.sfx('confirm');
      const choice = opts[this.titleIdx];
      if (choice === 'continue') {
        if (this.loadGame()) {
          this.startFade(() => {
            this.mode = 'OVERWORLD';
            this.roomBannerTimer = 2.6;
            audio.playTrack(THEMES[ROOMS[this.state.room].theme].music);
          });
        }
      } else if (choice === 'new') {
        this._resetState(1);
        this.startFade(() => {
          this.mode = 'OVERWORLD';
          this.roomBannerTimer = 2.6;
          audio.playTrack(THEMES.archive.music);
          this.startDialogue(DIALOGUES.intro_wake);
        });
      } else if (choice === 'chapters') {
        this.chapterIdx = 0;
        this.mode = 'CHAPTERS';
      } else if (choice === 'lang') {
        setLang(getLang() === 'ar' ? 'en' : 'ar');
        this.onUiSync();
      }
    }
  }

  _updateChapters(input) {
    if (input.justPressed('up')) {
      this.chapterIdx = (this.chapterIdx + 3) % 4;
      audio.sfx('select');
    } else if (input.justPressed('down')) {
      this.chapterIdx = (this.chapterIdx + 1) % 4;
      audio.sfx('select');
    } else if (input.justPressed('cancel')) {
      audio.sfx('cancel');
      this.mode = 'TITLE';
    } else if (input.justPressed('confirm')) {
      audio.sfx('confirm');
      if (this.chapterIdx === 3) {
        this.mode = 'TITLE';
        return;
      }
      const ch = this.chapterIdx + 1;
      this._resetState(ch);
      this.startFade(() => {
        this.mode = 'OVERWORLD';
        this.roomBannerTimer = 2.8;
        audio.playTrack(THEMES[ROOMS[this.state.room].theme].music);
        if (ch === 1) this.startDialogue(DIALOGUES.intro_wake);
      });
    }
  }

  _updateOverworld(dt, input) {
    if (input.justPressed('menu')) {
      audio.sfx('select');
      this.menuTab = 'MAIN';
      this.menuIdx = 0;
      this.menuMsg = '';
      this.mode = 'MENU';
      return;
    }

    const room = ROOMS[this.state.room];
    const sprint = input.isDown('cancel') ? 1.38 : 1.0;
    const speed = 138 * sprint;
    let dx = 0, dy = 0;
    if (input.isDown('left')) dx -= 1;
    if (input.isDown('right')) dx += 1;
    if (input.isDown('up')) dy -= 1;
    if (input.isDown('down')) dy += 1;

    if (dx !== 0 || dy !== 0) {
      if (Math.abs(dx) >= Math.abs(dy)) this.state.dir = dx < 0 ? 'left' : 'right';
      else this.state.dir = dy < 0 ? 'up' : 'down';

      const len = Math.hypot(dx, dy);
      const nx = this.state.x + (dx / len) * speed * dt;
      const ny = this.state.y + (dy / len) * speed * dt;

      if (!this._collides(room, nx, this.state.y)) this.state.x = nx;
      if (!this._collides(room, this.state.x, ny)) this.state.y = ny;

      this.state.walkTimer += dt * (sprint > 1 ? 10 : 7.5);
      this.state.walkFrame = Math.floor(this.state.walkTimer) % 4;
    } else {
      this.state.walkFrame = 0;
    }

    // Check room exits
    const pCol = Math.floor(this.state.x / TILE);
    const pRow = Math.floor(this.state.y / TILE);
    for (const ex of room.exits) {
      if (ex.x === pCol && ex.y === pRow) {
        if (ex.requireFlag && !this.state.flags[ex.requireFlag]) continue;
        this.enterRoom(ex.to, ex.spawnX, ex.spawnY);
        return;
      }
    }

    // Check proximity to active wandering enemy or Boss encounter trigger
    for (const obj of room.objects) {
      if (obj.type === 'enemy_wander' && !this.state.flags[obj.flag]) {
        const dist = Math.hypot(this.state.x - obj.x * TILE, this.state.y - obj.y * TILE);
        if (dist < 34) {
          this.startEncounter(obj.enemyId, (outcome) => {
            if (outcome !== 'fled') this.state.flags[obj.flag] = true;
            else this.state.x -= 48;
          });
          return;
        }
      }
    }

    // Interact with Z / Confirm
    if (input.justPressed('confirm')) {
      this._tryInteract(room);
    }
  }

  _collides(room, px, py) {
    const r = 12;
    const pts = [
      [px - r, py - 4], [px + r, py - 4],
      [px - r, py + 12], [px + r, py + 12],
    ];
    for (const [cx, cy] of pts) {
      const col = Math.floor(cx / TILE);
      const row = Math.floor(cy / TILE);
      if (isTileSolid(room, col, row, this.state.flags)) return true;
    }
    // Also collide slightly with solid NPCs
    for (const obj of room.objects) {
      if (obj.type === 'npc' || (obj.type === 'boss_npc' && !this.state.flags[obj.flag])) {
        if (Math.hypot(px - obj.x * TILE, py - obj.y * TILE) < 24) return true;
      }
    }
    return false;
  }

  _tryInteract(room) {
    const reach = { left: [-34, 0], right: [34, 0], up: [0, -34], down: [0, 34] }[this.state.dir];
    const tx = this.state.x + reach[0];
    const ty = this.state.y + reach[1];

    let best = null, bestDist = 48;
    for (const obj of room.objects) {
      if (obj.type === 'enemy_wander' && this.state.flags[obj.flag]) continue;
      if (obj.type === 'boss_npc' && this.state.flags[obj.flag]) continue;
      const d = Math.hypot(tx - obj.x * TILE, ty - obj.y * TILE);
      const d2 = Math.hypot(this.state.x - obj.x * TILE, this.state.y - obj.y * TILE);
      const minD = Math.min(d, d2);
      if (minD < bestDist) {
        bestDist = minD;
        best = obj;
      }
    }
    if (!best) return;

    if (best.type === 'save') {
      audio.sfx('save');
      this.state.hp = this.state.maxHp;
      this.saveIdx = 0;
      this.saveDone = false;
      this.saveMsg = loc(best.flavor);
      this.mode = 'SAVE';
    } else if (best.type === 'tablet' || best.type === 'echo_flower') {
      audio.sfx('select');
      if (best.notebook) this.addNotebook(best.notebook);
      this.startDialogue(DIALOGUES[best.dialogue]);
    } else if (best.type === 'lantern') {
      this._interactLantern(best);
    } else if (best.type === 'crystal_switch') {
      this._interactCrystal(best);
    } else if (best.type === 'npc') {
      this._interactNpc(best);
    } else if (best.type === 'boss_npc') {
      this._interactBoss(best);
    }
  }

  _interactLantern(obj) {
    if (this.state.flags.ch1_lantern_solved) {
      audio.sfx('select');
      return;
    }
    if (this.lanternSeq.includes(obj.order)) return;
    audio.sfx('confirm');
    this.lanternSeq.push(obj.order);
    if (this.lanternSeq.length === 3) {
      if (this.lanternSeq[0] === 0 && this.lanternSeq[1] === 1 && this.lanternSeq[2] === 2) {
        this.state.flags.ch1_lantern_solved = true;
        audio.sfx('puzzle');
        this.startDialogue(DIALOGUES.ch1_puzzle_solved);
      } else {
        this.lanternSeq = [];
        audio.sfx('cancel');
        this.startDialogue(DIALOGUES.ch1_puzzle_wrong);
      }
    }
  }

  _interactCrystal(obj) {
    const key = `ch2_sw_${obj.idx}`;
    if (this.state.flags[key]) return;
    this.state.flags[key] = true;
    audio.sfx('confirm');
    if (this.state.flags.ch2_sw_0 && this.state.flags.ch2_sw_1 && this.state.flags.ch2_sw_2) {
      this.state.flags.ch2_crystals_solved = true;
      audio.sfx('puzzle');
      this.startDialogue(DIALOGUES.ch2_switch_solved);
    }
  }

  _interactNpc(obj) {
    const kind = obj.onInteract?.kind;
    if (kind === 'vesper_first') {
      this.addNotebook('page2');
      if (!this.state.flags.vesper_met) {
        this.state.flags.vesper_met = true;
        this.startDialogue(DIALOGUES.vesper_first);
      } else {
        this.startDialogue(DIALOGUES.vesper_first_repeat);
      }
    } else if (kind === 'vesper_study') {
      if (!this.state.flags.vesper_study_done) {
        this.state.flags.vesper_study_done = true;
        if (this.state.inventory.length < 6) this.state.inventory.push('violet_tea');
        this.startDialogue(DIALOGUES.vesper_study);
      } else {
        this.startDialogue(DIALOGUES.vesper_study_repeat);
      }
    } else if (kind === 'shop') {
      audio.sfx('confirm');
      this.shopMode = 'MAIN';
      this.shopIdx = 0;
      this.shopMsg = t('shopGreet');
      this.mode = 'SHOP';
    } else if (kind === 'vesper_balcony') {
      const r = this.getRoute();
      const key = r === 'pacifist' ? 'vesper_balcony_pacifist' : (r === 'genocide' ? 'vesper_balcony_genocide' : 'vesper_balcony_neutral');
      this.startDialogue(DIALOGUES[key]);
    }
  }

  _interactBoss(obj) {
    if (obj.enemyId === 'veyl') {
      const preKey = this.getRoute() === 'genocide' ? 'veyl_pre_genocide' : 'veyl_pre_normal';
      this.startDialogue(DIALOGUES[preKey], () => {
        this.startEncounter('veyl', (outcome) => {
          this.state.flags.boss_veyl_done = true;
          if (outcome === 'spared' && this.state.defeated === 0) this.triggerEnding('pacifist');
          else if (outcome === 'killed' && this.state.spared === 0 && this.state.defeated >= 3) this.triggerEnding('genocide');
          else this.triggerEnding('neutral');
        });
      });
      return;
    }

    this.startDialogue(DIALOGUES[obj.preDialogue], () => {
      this.startEncounter(obj.enemyId, (outcome) => {
        this.state.flags[obj.flag] = true;
        const postKey = outcome === 'spared' ? obj.afterSpare : obj.afterKill;
        this.startDialogue(DIALOGUES[postKey]);
      });
    });
  }

  _updateDialogue(dt, input) {
    const entry = this.dlgQueue[this.dlgIdx];
    if (!entry) { this.mode = 'OVERWORLD'; return; }
    const full = loc(entry.text);

    if (this.dlgChars < full.length) {
      this.dlgTypeTimer += dt;
      while (this.dlgTypeTimer >= 0.022 && this.dlgChars < full.length) {
        this.dlgTypeTimer -= 0.022;
        this.dlgChars++;
        if (this.dlgChars % 3 === 0) audio.sfx('blip', entry.voice || 'narrator');
      }
      if (input.justPressed('cancel') || input.justPressed('confirm')) {
        this.dlgChars = full.length;
      }
    } else if (input.justPressed('confirm') || input.justPressed('cancel')) {
      audio.sfx('select');
      this.dlgIdx++;
      this.dlgChars = 0;
      this.dlgTypeTimer = 0;
      if (this.dlgIdx >= this.dlgQueue.length) {
        this.mode = 'OVERWORLD';
        const cb = this.dlgOnDone;
        this.dlgOnDone = null;
        if (cb) cb();
      }
    }
  }

  _updateSave(input) {
    if (this.saveDone) {
      if (input.justPressed('confirm') || input.justPressed('cancel')) {
        this.mode = 'OVERWORLD';
      }
      return;
    }
    if (input.justPressed('left') || input.justPressed('right')) {
      this.saveIdx = 1 - this.saveIdx;
      audio.sfx('select');
    } else if (input.justPressed('cancel')) {
      audio.sfx('cancel');
      this.mode = 'OVERWORLD';
    } else if (input.justPressed('confirm')) {
      if (this.saveIdx === 0) {
        this.saveGame();
        audio.sfx('save');
        this.saveDone = true;
      } else {
        audio.sfx('cancel');
        this.mode = 'OVERWORLD';
      }
    }
  }

  _updateShop(input) {
    if (this.shopMode === 'MAIN') {
      if (input.justPressed('up')) { this.shopIdx = (this.shopIdx + 3) % 4; audio.sfx('select'); }
      else if (input.justPressed('down')) { this.shopIdx = (this.shopIdx + 1) % 4; audio.sfx('select'); }
      else if (input.justPressed('cancel')) { audio.sfx('cancel'); this.mode = 'OVERWORLD'; }
      else if (input.justPressed('confirm')) {
        audio.sfx('confirm');
        if (this.shopIdx === 0) { this.shopMode = 'BUY'; this.shopIdx = 0; }
        else if (this.shopIdx === 1) { this.mode = 'OVERWORLD'; this.startDialogue(DIALOGUES.bramble_talk); }
        else if (this.shopIdx === 2) {
          this.state.hp = this.state.maxHp;
          audio.sfx('heal');
          this.shopMsg = t('shopRested');
        } else {
          this.mode = 'OVERWORLD';
        }
      }
    } else if (this.shopMode === 'BUY') {
      if (input.justPressed('up')) { this.shopIdx = (this.shopIdx + SHOP_STOCK.length - 1) % SHOP_STOCK.length; audio.sfx('select'); }
      else if (input.justPressed('down')) { this.shopIdx = (this.shopIdx + 1) % SHOP_STOCK.length; audio.sfx('select'); }
      else if (input.justPressed('cancel')) { audio.sfx('cancel'); this.shopMode = 'MAIN'; this.shopIdx = 0; }
      else if (input.justPressed('confirm')) {
        const id = SHOP_STOCK[this.shopIdx];
        const def = ITEMS[id];
        if (this.state.gold < def.price) {
          audio.sfx('cancel');
          this.shopMsg = t('shopNoGold');
        } else if (def.type === 'heal' && this.state.inventory.length >= 6) {
          audio.sfx('cancel');
          this.shopMsg = t('shopFull');
        } else {
          this.state.gold -= def.price;
          if (def.type === 'heal') this.state.inventory.push(id);
          else this.equipItem(id);
          audio.sfx('heal');
          this.shopMsg = t('shopBought', loc(def.name));
        }
      }
    }
  }

  _updateMenu(input) {
    if (this.menuTab === 'MAIN') {
      const items = 6;
      if (input.justPressed('up')) { this.menuIdx = (this.menuIdx + items - 1) % items; audio.sfx('select'); }
      else if (input.justPressed('down')) { this.menuIdx = (this.menuIdx + 1) % items; audio.sfx('select'); }
      else if (input.justPressed('cancel') || input.justPressed('menu')) { audio.sfx('cancel'); this.mode = 'OVERWORLD'; }
      else if (input.justPressed('confirm')) {
        audio.sfx('confirm');
        this.menuSubIdx = 0;
        this.menuMsg = '';
        if (this.menuIdx === 0) this.menuTab = 'ITEM';
        else if (this.menuIdx === 1) this.menuTab = 'STAT';
        else if (this.menuIdx === 2) this.menuTab = 'NOTEBOOK';
        else if (this.menuIdx === 3) { setLang(getLang() === 'ar' ? 'en' : 'ar'); this.onUiSync(); }
        else if (this.menuIdx === 4) { audio.toggleMute(); this.onUiSync(); }
        else if (this.menuIdx === 5) {
          this.mode = 'TITLE';
          this.hasSave = this._checkSaveExists();
          audio.playTrack('title');
        }
      }
    } else if (this.menuTab === 'ITEM') {
      const inv = this.state.inventory;
      if (input.justPressed('cancel')) { audio.sfx('cancel'); this.menuTab = 'MAIN'; return; }
      if (inv.length === 0) return;
      if (input.justPressed('up')) { this.menuSubIdx = (this.menuSubIdx + inv.length - 1) % inv.length; audio.sfx('select'); }
      else if (input.justPressed('down')) { this.menuSubIdx = (this.menuSubIdx + 1) % inv.length; audio.sfx('select'); }
      else if (input.justPressed('confirm')) {
        const id = inv[this.menuSubIdx];
        const def = ITEMS[id];
        inv.splice(this.menuSubIdx, 1);
        if (this.menuSubIdx >= inv.length) this.menuSubIdx = Math.max(0, inv.length - 1);
        if (def.type === 'heal') {
          const healed = this.healPlayer(def.heal);
          audio.sfx('heal');
          this.menuMsg = t('menuUsed', loc(def.name), healed);
        } else {
          this.equipItem(id);
          audio.sfx('confirm');
          this.menuMsg = t('menuUsed', loc(def.name), 0);
        }
      }
    } else if (this.menuTab === 'NOTEBOOK') {
      const nb = this.state.notebook;
      if (input.justPressed('cancel')) { audio.sfx('cancel'); this.menuTab = 'MAIN'; return; }
      if (nb.length > 0) {
        if (input.justPressed('up')) { this.menuSubIdx = (this.menuSubIdx + nb.length - 1) % nb.length; audio.sfx('select'); }
        else if (input.justPressed('down')) { this.menuSubIdx = (this.menuSubIdx + 1) % nb.length; audio.sfx('select'); }
      }
    } else if (this.menuTab === 'STAT') {
      if (input.justPressed('cancel') || input.justPressed('confirm')) {
        audio.sfx('cancel');
        this.menuTab = 'MAIN';
      }
    }
  }

  _updateGameOver(dt, input) {
    for (const s of this.goShards) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 180 * dt;
    }
    if (input.justPressed('left') || input.justPressed('right') || input.justPressed('up') || input.justPressed('down')) {
      this.goIdx = 1 - this.goIdx;
      audio.sfx('select');
    } else if (input.justPressed('confirm')) {
      audio.sfx('confirm');
      if (this.goIdx === 0 && this.goEnemyId) {
        this.state.hp = this.state.maxHp;
        this.mode = 'BATTLE';
        this.battle.start(this.goEnemyId, (outcome) => {
          this.mode = 'OVERWORLD';
          audio.playTrack(THEMES[ROOMS[this.state.room].theme].music);
          if (this.goOnComplete) this.goOnComplete(outcome);
        });
      } else {
        if (!this.loadGame()) this._resetState(1);
        this.state.hp = this.state.maxHp;
        this.mode = 'OVERWORLD';
        audio.playTrack(THEMES[ROOMS[this.state.room].theme].music);
      }
    }
  }

  _updateEnding(dt, input) {
    if (!this.ending) return;
    const slide = this.ending.slides[this.endingSlide];
    if (slide) {
      const full = loc(slide.text);
      if (this.endingChars < full.length) {
        this.endingTimer += dt;
        while (this.endingTimer >= 0.025 && this.endingChars < full.length) {
          this.endingTimer -= 0.025;
          this.endingChars++;
        }
        if (input.justPressed('confirm')) this.endingChars = full.length;
      } else if (input.justPressed('confirm')) {
        audio.sfx('confirm');
        this.endingSlide++;
        this.endingChars = 0;
        this.endingTimer = 0;
      }
    } else {
      // Credits slide
      if (input.justPressed('confirm') || input.justPressed('cancel')) {
        audio.sfx('confirm');
        this.mode = 'TITLE';
        this.hasSave = this._checkSaveExists();
        audio.playTrack('title');
      }
    }
  }

  // ==================== RENDER LOOP ====================
  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, 640, 480);

    switch (this.mode) {
      case 'TITLE': this._renderTitle(ctx); break;
      case 'CHAPTERS': this._renderChapters(ctx); break;
      case 'BATTLE': this.battle.render(ctx, this.time); break;
      case 'GAMEOVER': this._renderGameOver(ctx); break;
      case 'ENDING': this._renderEnding(ctx); break;
      default:
        this._renderOverworld(ctx);
        if (this.mode === 'DIALOGUE') this._renderDialogue(ctx);
        else if (this.mode === 'SAVE') this._renderSaveModal(ctx);
        else if (this.mode === 'SHOP') this._renderShop(ctx);
        else if (this.mode === 'MENU') this._renderMenu(ctx);
        break;
    }

    if (this.fade > 0) {
      ctx.fillStyle = `rgba(0, 0, 0, ${this.fade})`;
      ctx.fillRect(0, 0, 640, 480);
    }
  }

  _renderTitle(ctx) {
    // Deep violet-obsidian starlit backdrop
    const grad = ctx.createLinearGradient(0, 0, 0, 480);
    grad.addColorStop(0, '#07030F');
    grad.addColorStop(0.55, '#130724');
    grad.addColorStop(1, '#080412');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 640, 480);

    // 3 Glowing signature Purple Threads sweeping across background!
    for (let i = 0; i < 3; i++) {
      const y = 176 + i * 24;
      ctx.strokeStyle = i === 1 ? 'rgba(200, 75, 255, 0.55)' : 'rgba(130, 48, 200, 0.35)';
      ctx.lineWidth = i === 1 ? 2.5 : 1.5;
      ctx.beginPath();
      for (let x = 0; x <= 640; x += 20) {
        const wy = y + Math.sin(x * 0.015 + this.time * 1.8 + i) * 3;
        if (x === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }

    // Floating ambient sparkles
    for (const p of this.particles) {
      ctx.fillStyle = 'rgba(220, 150, 255, 0.5)';
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }

    // Iconic UNDERTALE-style spaced block logo!
    drawText(ctx, 'U N D E R T A L E', 320, 44, {
      lang: 'en', align: 'center', size: 36, color: '#FFFFFF', shadow: '#4B167A'
    });
    drawText(ctx, 'P U R P L E', 320, 92, {
      lang: 'en', align: 'center', size: 28, color: '#D77AFF', shadow: '#2D0A4E'
    });
    // Arabic title subtitle
    drawText(ctx, getLang() === 'ar' ? 'أندرتيل: الروح البنفسجية — قصة المثابرة' : 'THE STORY OF PERSEVERANCE', 320, 134, {
      align: 'center', size: getLang() === 'ar' ? 18 : 13, color: '#FFD966', shadow: '#000000'
    });

    // Floating Purple Soul Heart on center thread!
    const bob = Math.sin(this.time * 3.2) * 5;
    drawHeart(ctx, 320, 200 + bob, 2.0, '#C84BFF', true);

    // Classic Undertale Title Menu Box
    const opts = this._titleOptions();
    const labels = {
      continue: t('continueGame'),
      new: t('newGame'),
      chapters: t('chapterSelect'),
      lang: t('langLabel'),
    };
    const menuY = 262;
    opts.forEach((key, i) => {
      const y = menuY + i * 38;
      const sel = i === this.titleIdx;
      const isAr = getLang() === 'ar';
      if (sel) {
        drawHeart(ctx, isAr ? 430 : 210, y + 10, 0.9, '#C84BFF', true);
      }
      drawText(ctx, labels[key], 320, y, {
        align: 'center', size: isAr ? 20 : 18,
        color: sel ? '#FFE84D' : '#FFFFFF',
        shadow: '#000000'
      });
    });

    // Bottom press-start prompt & controls hint
    if (Math.floor(this.time * 2) % 2 === 0) {
      drawText(ctx, t('pressStart'), 320, 426, { align: 'center', size: 13, color: '#C8A6F0' });
    }
    drawText(ctx, 'v1.0  •  Percy & The Torn Notebook', 320, 454, {
      lang: 'en', align: 'center', size: 11, color: '#7D5CA6'
    });
  }

  _renderChapters(ctx) {
    ctx.fillStyle = '#090412';
    ctx.fillRect(0, 0, 640, 480);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.strokeRect(44, 44, 552, 392);

    drawText(ctx, t('chSelectTitle'), 320, 68, { align: 'center', size: 22, color: '#FFE84D' });
    drawText(ctx, t('chSelectNote'), 320, 108, { align: 'center', size: 14, color: '#CCB4E8' });

    const list = [t('ch1Name'), t('ch2Name'), t('ch3Name'), t('back')];
    const isAr = getLang() === 'ar';
    list.forEach((lbl, i) => {
      const y = 166 + i * 54;
      const sel = i === this.chapterIdx;
      ctx.fillStyle = sel ? 'rgba(200, 75, 255, 0.22)' : 'rgba(255,255,255,0.04)';
      ctx.fillRect(88, y - 10, 464, 42);
      ctx.strokeStyle = sel ? '#FFE84D' : '#4E2C7A';
      ctx.lineWidth = 2;
      ctx.strokeRect(88, y - 10, 464, 42);
      if (sel) drawHeart(ctx, isAr ? 528 : 112, y + 11, 0.9, '#C84BFF', true);
      drawText(ctx, lbl, 320, y + 1, { align: 'center', size: isAr ? 18 : 16, color: sel ? '#FFE84D' : '#FFFFFF' });
    });
  }

  _renderOverworld(ctx) {
    const room = ROOMS[this.state.room];
    const theme = THEMES[room.theme];

    // Draw 16x12 tile map
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const ch = room.grid[r][c];
        const x = c * TILE, y = r * TILE;
        // Base floor
        ctx.fillStyle = (r + c) % 2 === 0 ? theme.floor : theme.floorAlt;
        ctx.fillRect(x, y, TILE, TILE);

        if (ch === '#') {
          ctx.fillStyle = theme.wall;
          ctx.fillRect(x, y, TILE, TILE);
          ctx.fillStyle = theme.wallTop;
          ctx.fillRect(x, y, TILE, 8);
          ctx.fillStyle = 'rgba(0,0,0,0.28)';
          ctx.fillRect(x, y + TILE - 4, TILE, 4);
        } else if (ch === 'B') {
          // Bookshelf / Crystal Pillar / Sanctum Column
          ctx.fillStyle = theme.wall;
          ctx.fillRect(x, y, TILE, TILE);
          if (room.theme === 'archive') {
            ctx.fillStyle = '#382018';
            ctx.fillRect(x + 3, y + 3, TILE - 6, TILE - 6);
            // Book spines
            const cols = ['#8E44AD', '#D4AF37', '#2E86C1', '#C0392B', '#6C3483'];
            for (let b = 0; b < 5; b++) {
              ctx.fillStyle = cols[(b + c + r) % cols.length];
              ctx.fillRect(x + 6 + b * 6, y + 7, 4, 11);
              ctx.fillStyle = cols[(b + c + r + 2) % cols.length];
              ctx.fillRect(x + 6 + b * 6, y + 22, 4, 11);
            }
          } else if (room.theme === 'grotto') {
            ctx.fillStyle = '#1B3F6B';
            ctx.fillRect(x + 6, y + 4, 28, 32);
            ctx.fillStyle = '#6CE5FF';
            ctx.fillRect(x + 12, y + 6, 8, 22);
            ctx.fillStyle = '#C84BFF';
            ctx.fillRect(x + 22, y + 12, 6, 18);
          } else {
            ctx.fillStyle = '#2B133D';
            ctx.fillRect(x + 6, y + 2, 28, 36);
            ctx.fillStyle = '#D4AF37';
            ctx.fillRect(x + 6, y + 4, 28, 4);
            ctx.fillRect(x + 6, y + 32, 28, 4);
          }
        } else if (ch === '=') {
          ctx.fillStyle = theme.carpet;
          ctx.fillRect(x, y, TILE, TILE);
          ctx.fillStyle = theme.carpetTrim;
          if (r > 0 && room.grid[r - 1][c] !== '=') ctx.fillRect(x, y, TILE, 3);
          if (r < ROWS - 1 && room.grid[r + 1][c] !== '=') ctx.fillRect(x, y + TILE - 3, TILE, 3);
        } else if (ch === 'P') {
          // Organic fallen violet ink-petal flowerbed (varied per tile)
          const h = ((r * 31 + c * 17) % 7);
          ctx.fillStyle = '#2B114D';
          ctx.fillRect(x, y, TILE, TILE);
          ctx.fillStyle = '#53208C';
          ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
          ctx.fillStyle = '#8F3AE0';
          ctx.fillRect(x + 4 + (h % 3) * 3, y + 6 + (h % 2) * 4, 11, 7);
          ctx.fillRect(x + 20 - (h % 2) * 4, y + 20 + (h % 3) * 2, 12, 8);
          ctx.fillStyle = '#D77AFF';
          ctx.fillRect(x + 10 + h * 2, y + 14, 7, 5);
          ctx.fillStyle = '#FFE880';
          if (h % 3 === 0) ctx.fillRect(x + 24, y + 9, 4, 4);
        } else if (ch === '~') {
          ctx.fillStyle = '#0A2542';
          ctx.fillRect(x, y, TILE, TILE);
          const sh = Math.round(Math.sin(this.time * 3 + c + r) * 4);
          ctx.fillStyle = 'rgba(108, 229, 255, 0.35)';
          ctx.fillRect(x + 6 + sh, y + 14, 16, 3);
          ctx.fillRect(x + 16 - sh, y + 28, 12, 3);
        } else if (ch === 'G') {
          // Gothic stained-glass arch window with luminous mullion & floor light spill
          ctx.fillStyle = theme.wall;
          ctx.fillRect(x, y, TILE, TILE);
          const colA = room.theme === 'sanctum' ? '#FFD966' : (room.theme === 'grotto' ? '#6CE5FF' : '#C84BFF');
          ctx.fillStyle = colA;
          ctx.globalAlpha = 0.36;
          ctx.fillRect(x + 10, y + 4, 20, 6);
          ctx.fillRect(x + 6, y + 10, 28, 26);
          ctx.globalAlpha = 0.72;
          ctx.fillRect(x + 14, y + 8, 12, 24);
          ctx.globalAlpha = 1;
          ctx.fillStyle = theme.wall;
          ctx.fillRect(x + 19, y + 4, 2, 32);
          ctx.fillRect(x + 6, y + 20, 28, 2);
        } else if (ch === 'D') {
          const open = room.doorFlag && this.state.flags[room.doorFlag];
          if (open) {
            ctx.fillStyle = theme.carpet;
            ctx.fillRect(x, y, TILE, TILE);
          } else {
            ctx.fillStyle = '#3D195E';
            ctx.fillRect(x, y, TILE, TILE);
            ctx.strokeStyle = '#FFD966';
            ctx.lineWidth = 2;
            ctx.strokeRect(x + 4, y + 4, TILE - 8, TILE - 8);
            ctx.fillStyle = '#FFD966';
            ctx.fillRect(x + 17, y + 15, 6, 10);
          }
        }
      }
    }

    // Draw subtle exit arrows on open doors/edges so navigation is effortless
    const pulse = Math.sin(this.time * 5) * 3;
    for (const ex of room.exits) {
      if (ex.requireFlag && !this.state.flags[ex.requireFlag]) continue;
      const ax = ex.x * TILE + 20 + (ex.x === 15 ? -10 + pulse : ex.x === 0 ? 10 - pulse : 0);
      const ay = ex.y * TILE + 20 + (ex.y === 0 ? 10 - pulse : ex.y === 10 ? -10 + pulse : 0);
      ctx.fillStyle = 'rgba(255, 232, 77, 0.55)';
      ctx.fillRect(Math.round(ax - 3), Math.round(ay - 3), 6, 6);
    }

    // Draw room objects + Percy sorted by Y for natural depth
    const drawables = [];
    drawables.push({
      y: this.state.y,
      draw: () => drawPercy(ctx, this.state.x, this.state.y, this.state.dir, this.state.walkFrame),
    });

    for (const obj of room.objects) {
      if (obj.type === 'enemy_wander' && this.state.flags[obj.flag]) continue;
      if (obj.type === 'boss_npc' && this.state.flags[obj.flag]) continue;
      const ox = obj.x * TILE, oy = obj.y * TILE;
      drawables.push({
        y: oy,
        draw: () => this._renderObject(ctx, obj, ox, oy),
      });
    }
    drawables.sort((a, b) => a.y - b.y);
    drawables.forEach(d => d.draw());

    // Ambient floating dust/embers
    ctx.fillStyle = theme.particle;
    for (const p of this.particles) {
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }

    // '!' Encounter Exclamation above Percy
    if (this.alertTimer > 0) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.round(this.state.x - 10), Math.round(this.state.y - 58), 20, 22);
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.strokeRect(Math.round(this.state.x - 10), Math.round(this.state.y - 58), 20, 22);
      drawText(ctx, '!', this.state.x, this.state.y - 56, { align: 'center', size: 17, color: '#C84BFF' });
    }

    // Room name HUD ribbon (top)
    if (this.roomBannerTimer > 0) {
      const a = Math.min(1, this.roomBannerTimer);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(10, 5, 20, 0.85)';
      ctx.fillRect(160, 12, 320, 34);
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(160, 12, 320, 34);
      drawText(ctx, loc(room.name), 320, 20, { align: 'center', size: 15, color: '#FFFFFF' });
      ctx.restore();
    }

    // Compact Overworld Mini-HUD (top-left: HP & Gold, unobtrusive!)
    if (this.mode === 'OVERWORLD') {
      ctx.fillStyle = 'rgba(8, 4, 16, 0.78)';
      ctx.fillRect(10, 10, 140, 26);
      ctx.strokeStyle = '#6A3F9E';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(10, 10, 140, 26);
      drawHeart(ctx, 24, 23, 0.75, '#C84BFF');
      drawText(ctx, `HP ${this.state.hp}/${this.state.maxHp}  ${this.state.gold}G`, 36, 16, {
        lang: 'en', align: 'left', size: 11, color: '#F2E8FF'
      });
    }
  }

  _renderObject(ctx, obj, ox, oy) {
    if (obj.type === 'save') {
      drawSaveStar(ctx, ox, oy, this.time);
    } else if (obj.type === 'npc' || obj.type === 'boss_npc') {
      drawNPC(ctx, obj.sprite, ox, oy, this.time);
    } else if (obj.type === 'tablet') {
      ctx.fillStyle = '#2B1F42';
      ctx.fillRect(ox - 14, oy - 18, 28, 32);
      ctx.strokeStyle = '#D7A8FF';
      ctx.lineWidth = 2;
      ctx.strokeRect(ox - 14, oy - 18, 28, 32);
      ctx.fillStyle = '#FFD966';
      ctx.fillRect(ox - 8, oy - 10, 16, 2);
      ctx.fillRect(ox - 8, oy - 4, 12, 2);
      ctx.fillRect(ox - 8, oy + 2, 14, 2);
    } else if (obj.type === 'echo_flower') {
      const glow = 0.7 + Math.sin(this.time * 4 + ox) * 0.3;
      ctx.fillStyle = `rgba(108, 229, 255, ${0.35 * glow})`;
      ctx.beginPath(); ctx.arc(ox, oy - 4, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#266B5E';
      ctx.fillRect(ox - 2, oy - 2, 4, 14);
      ctx.fillStyle = '#6CE5FF';
      ctx.fillRect(ox - 8, oy - 12, 16, 10);
      ctx.fillStyle = '#D77AFF';
      ctx.fillRect(ox - 4, oy - 9, 8, 5);
    } else if (obj.type === 'lantern') {
      const lit = this.state.flags.ch1_lantern_solved || this.lanternSeq.includes(obj.order);
      ctx.fillStyle = '#2C2040';
      ctx.fillRect(ox - 10, oy - 2, 20, 16);
      ctx.fillStyle = lit ? obj.color : '#3E3352';
      ctx.fillRect(ox - 8, oy - 16, 16, 16);
      ctx.strokeStyle = obj.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(ox - 8, oy - 16, 16, 16);
      if (lit) {
        ctx.fillStyle = obj.color;
        ctx.globalAlpha = 0.32;
        ctx.beginPath(); ctx.arc(ox, oy - 8, 22, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      }
      drawText(ctx, loc(obj.label), ox, oy + 16, { align: 'center', size: 11, color: obj.color, shadow: '#000' });
    } else if (obj.type === 'crystal_switch') {
      const lit = !!this.state.flags[`ch2_sw_${obj.idx}`];
      ctx.fillStyle = lit ? '#6CE5FF' : '#2C3D63';
      ctx.beginPath();
      ctx.moveTo(ox, oy - 18); ctx.lineTo(ox + 12, oy); ctx.lineTo(ox, oy + 12); ctx.lineTo(ox - 12, oy);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = lit ? '#FFFFFF' : '#6CE5FF';
      ctx.lineWidth = 2; ctx.stroke();
    } else if (obj.type === 'enemy_wander') {
      // Glowing mischievous silhouette hovering in hallway
      const bob = Math.sin(this.time * 5) * 4;
      ctx.fillStyle = 'rgba(200, 75, 255, 0.35)';
      ctx.beginPath(); ctx.arc(ox, oy - 4 + bob, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#180B2E';
      ctx.fillRect(ox - 10, oy - 14 + bob, 20, 20);
      ctx.strokeStyle = '#E09BFF';
      ctx.lineWidth = 2;
      ctx.strokeRect(ox - 10, oy - 14 + bob, 20, 20);
      ctx.fillStyle = '#FFE84D';
      ctx.fillRect(ox - 6, oy - 8 + bob, 4, 4);
      ctx.fillRect(ox + 2, oy - 8 + bob, 4, 4);
    }
  }

  _renderDialogue(ctx) {
    const entry = this.dlgQueue[this.dlgIdx];
    if (!entry) return;
    const isAr = getLang() === 'ar';

    // Classic Undertale Black Dialogue Box at bottom (or top if Percy is at bottom)
    const boxX = 28, boxY = 316, boxW = 584, boxH = 144;
    ctx.fillStyle = '#000000';
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    const hasPortrait = !!entry.portrait;
    if (hasPortrait) {
      const px0 = isAr ? (boxX + boxW - 104) : (boxX + 20);
      const talkFrame = this.dlgChars < loc(entry.text).length ? Math.floor(this.time * 12) : 0;
      drawPortrait(ctx, entry.portrait, px0, boxY + 30, 84, talkFrame);
      const speakerMap = {
        vesper: { en: 'VESPER', ar: 'فيسبر' },
        percy: { en: 'PERCY', ar: 'بيرسي' },
        bramble: { en: 'BRAMBLE', ar: 'برامبل' },
        veyl: { en: 'ARCHIVIST VEYL', ar: 'الأرشيفي فيل' },
        quillshade: { en: 'QUILLSHADE', ar: 'كويل شيد' },
        cinderbell: { en: 'CINDERBELL', ar: 'سندربيل' },
      };
      const spKey = entry.portrait.split('_')[0];
      if (speakerMap[spKey]) {
        const tagW = 136;
        const tagX = isAr ? (boxX + boxW - tagW - 12) : (boxX + 12);
        ctx.fillStyle = '#180B2E';
        ctx.fillRect(tagX, boxY - 22, tagW, 24);
        ctx.strokeStyle = '#C84BFF';
        ctx.lineWidth = 2;
        ctx.strokeRect(tagX, boxY - 22, tagW, 24);
        drawText(ctx, loc(speakerMap[spKey]), tagX + tagW / 2, boxY - 19, {
          align: 'center', size: isAr ? 13 : 11, color: '#FFE84D'
        });
      }
    }

    const textMaxW = hasPortrait ? (boxW - 140) : (boxW - 44);
    const textX = isAr
      ? (hasPortrait ? boxX + boxW - 120 : boxX + boxW - 22)
      : (hasPortrait ? boxX + 120 : boxX + 22);

    const visible = loc(entry.text).slice(0, this.dlgChars);
    ctx.save();
    ctx.font = isAr ? '700 18px "Cairo", sans-serif' : '700 16px "Courier New", monospace';
    const lines = wrapText(ctx, visible, textMaxW);
    lines.slice(0, 4).forEach((ln, i) => {
      drawText(ctx, ln, textX, boxY + 20 + i * 28, {
        align: isAr ? 'right' : 'left',
        size: isAr ? 18 : 16,
        color: '#FFFFFF'
      });
    });
    ctx.restore();

    // Advance triangle prompt
    if (this.dlgChars >= loc(entry.text).length && Math.floor(this.time * 3) % 2 === 0) {
      const triX = isAr ? boxX + 18 : boxX + boxW - 22;
      drawText(ctx, '▼', triX, boxY + boxH - 24, { align: 'center', size: 13, color: '#FFE84D' });
    }
  }

  _renderSaveModal(ctx) {
    const bx = 92, by = 140, bw = 456, bh = 200;
    ctx.fillStyle = '#000000';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.strokeRect(bx, by, bw, bh);

    const isAr = getLang() === 'ar';
    if (this.saveDone) {
      drawText(ctx, t('fileSaved'), 320, by + 62, { align: 'center', size: 22, color: '#FFE84D' });
      drawText(ctx, t('hpRestored'), 320, by + 106, { align: 'center', size: 16, color: '#D7A8FF' });
      drawText(ctx, loc(ROOMS[this.state.room].name), 320, by + 144, { align: 'center', size: 15, color: '#FFFFFF' });
      return;
    }

    drawText(ctx, `${getLang() === 'ar' ? 'بيرسي' : 'PERCY'}   LV ${this.state.lv}   •   ${loc(ROOMS[this.state.room].name)}`, 320, by + 18, {
      align: 'center', size: 15, color: '#FFE84D'
    });
    ctx.save();
    ctx.font = isAr ? '700 16px "Cairo", sans-serif' : '700 14px "Courier New", monospace';
    const lines = wrapText(ctx, this.saveMsg, bw - 48);
    lines.slice(0, 3).forEach((ln, i) => {
      drawText(ctx, ln, 320, by + 56 + i * 26, { align: 'center', size: isAr ? 16 : 14, color: '#FFFFFF' });
    });
    ctx.restore();

    const opts = [t('saveBtn'), t('returnBtn')];
    opts.forEach((lbl, i) => {
      const ox = i === 0 ? 225 : 415;
      const sel = i === this.saveIdx;
      if (sel) drawHeart(ctx, isAr ? ox + 58 : ox - 58, by + 162, 0.85, '#C84BFF', true);
      drawText(ctx, lbl, ox, by + 150, { align: 'center', size: 18, color: sel ? '#FFE84D' : '#FFFFFF' });
    });
  }

  _renderShop(ctx) {
    ctx.fillStyle = 'rgba(0,0,0,0.82)';
    ctx.fillRect(0, 0, 640, 480);

    // Top shopkeeper stage
    ctx.fillStyle = '#0F1F1D';
    ctx.fillRect(36, 24, 568, 170);
    ctx.strokeStyle = '#6CE5FF';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 24, 568, 170);
    drawPortrait(ctx, 'bramble_happy', 56, 60, 100, Math.floor(this.time * 4));
    drawText(ctx, t('shopTitle'), 360, 42, { align: 'center', size: 20, color: '#FFE84D' });
    drawText(ctx, `${t('gold')}: ${this.state.gold} G   •   HP ${this.state.hp}/${this.state.maxHp}`, 360, 74, {
      align: 'center', size: 15, color: '#B6F2D4'
    });
    ctx.save();
    const isAr = getLang() === 'ar';
    ctx.font = isAr ? '700 16px "Cairo", sans-serif' : '700 14px "Courier New", monospace';
    const msgLines = wrapText(ctx, this.shopMsg, 390);
    msgLines.slice(0, 3).forEach((ln, i) => {
      drawText(ctx, ln, 360, 108 + i * 24, { align: 'center', size: isAr ? 16 : 14, color: '#FFFFFF' });
    });
    ctx.restore();

    // Bottom menu box
    ctx.fillStyle = '#000000';
    ctx.fillRect(36, 210, 568, 244);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 210, 568, 244);

    if (this.shopMode === 'MAIN') {
      const opts = [t('shopBuy'), t('shopTalk'), t('shopRest'), t('shopExit')];
      opts.forEach((lbl, i) => {
        const y = 242 + i * 48;
        const sel = i === this.shopIdx;
        if (sel) drawHeart(ctx, isAr ? 450 : 190, y + 10, 0.9, '#C84BFF', true);
        drawText(ctx, lbl, 320, y, { align: 'center', size: 19, color: sel ? '#FFE84D' : '#FFFFFF' });
      });
    } else {
      SHOP_STOCK.forEach((id, i) => {
        const def = ITEMS[id];
        const y = 228 + i * 35;
        const sel = i === this.shopIdx;
        if (sel) drawHeart(ctx, isAr ? 574 : 64, y + 10, 0.8, '#C84BFF', true);
        const line = `${loc(def.name)}  (${def.price}G) — ${loc(def.desc)}`;
        drawText(ctx, line, isAr ? 556 : 82, y, {
          align: isAr ? 'right' : 'left',
          size: isAr ? 14 : 13,
          color: sel ? '#FFE84D' : '#FFFFFF'
        });
      });
    }
  }

  _renderMenu(ctx) {
    const isAr = getLang() === 'ar';
    // Left/Right side nav box
    const navX = isAr ? 454 : 24;
    ctx.fillStyle = '#000000';
    ctx.fillRect(navX, 24, 162, 260);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.strokeRect(navX, 24, 162, 260);

    const navLabels = [
      t('menuItem'), t('menuStat'), t('menuNotebook'),
      `${t('menuLang')}: ${t('langShort')}`,
      audio.muted ? t('muted') : t('mute'),
      t('menuTitle'),
    ];
    navLabels.forEach((lbl, i) => {
      const y = 42 + i * 38;
      const sel = this.menuTab === 'MAIN' && i === this.menuIdx;
      if (sel) drawHeart(ctx, isAr ? navX + 144 : navX + 18, y + 9, 0.75, '#C84BFF', true);
      drawText(ctx, lbl, isAr ? navX + 128 : navX + 34, y, {
        align: isAr ? 'right' : 'left', size: isAr ? 15 : 13, color: sel ? '#FFE84D' : '#FFFFFF'
      });
    });

    // Detail panel
    const panX = isAr ? 24 : 204;
    ctx.fillStyle = '#000000';
    ctx.fillRect(panX, 24, 412, 330);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.strokeRect(panX, 24, 412, 330);

    if (this.menuTab === 'MAIN' || this.menuTab === 'STAT') {
      const st = this.state;
      const rKey = this.getRoute() === 'pacifist' ? 'routePacifist' : (this.getRoute() === 'genocide' ? 'routeGenocide' : 'routeNeutral');
      drawText(ctx, t('menuStatsTitle'), panX + 206, 44, { align: 'center', size: 17, color: '#D77AFF' });
      const rows = [
        `${isAr ? 'الاسم: بيرسي' : 'NAME: PERCY'}    LV ${st.lv}`,
        `HP: ${st.hp} / ${st.maxHp}    ATK ${this.getAtk()}   DEF ${this.getDef()}`,
        `${t('weapon')}: ${this.getWeaponName()}`,
        `${t('armor')}: ${this.getArmorName()}`,
        `${t('gold')}: ${st.gold} G`,
        `${t('sparedCount')}: ${st.spared}    ${t('defeatedCount')}: ${st.defeated}`,
        `${t('route')}: ${t(rKey)}`,
      ];
      rows.forEach((r, i) => {
        drawText(ctx, r, isAr ? panX + 390 : panX + 22, 86 + i * 34, {
          align: isAr ? 'right' : 'left', size: isAr ? 15 : 14, color: i === 6 ? '#FFE84D' : '#FFFFFF'
        });
      });
    } else if (this.menuTab === 'ITEM') {
      drawText(ctx, t('menuItem'), panX + 206, 40, { align: 'center', size: 17, color: '#FFE84D' });
      const inv = this.state.inventory;
      if (inv.length === 0) {
        drawText(ctx, t('menuEmpty'), panX + 206, 120, { align: 'center', size: 15, color: '#BBBBBB' });
      } else {
        inv.forEach((id, i) => {
          const def = ITEMS[id];
          const y = 78 + i * 36;
          const sel = i === this.menuSubIdx;
          if (sel) drawHeart(ctx, isAr ? panX + 390 : panX + 22, y + 9, 0.75, '#C84BFF', true);
          drawText(ctx, `${loc(def.name)} — ${loc(def.desc)}`, isAr ? panX + 372 : panX + 40, y, {
            align: isAr ? 'right' : 'left', size: isAr ? 13 : 12, color: sel ? '#FFE84D' : '#FFFFFF'
          });
        });
      }
      if (this.menuMsg) {
        drawText(ctx, this.menuMsg, panX + 206, 314, { align: 'center', size: 13, color: '#8EF2A0' });
      }
    } else if (this.menuTab === 'NOTEBOOK') {
      drawText(ctx, t('notebookTitle'), panX + 206, 40, { align: 'center', size: 17, color: '#D77AFF' });
      const nb = this.state.notebook;
      nb.forEach((pid, i) => {
        const e = NOTEBOOK_ENTRIES[pid];
        const y = 76 + i * 30;
        const sel = i === this.menuSubIdx;
        if (sel) drawHeart(ctx, isAr ? panX + 390 : panX + 22, y + 8, 0.7, '#C84BFF', true);
        drawText(ctx, loc(e.title), isAr ? panX + 372 : panX + 40, y, {
          align: isAr ? 'right' : 'left', size: 14, color: sel ? '#FFE84D' : '#FFFFFF'
        });
      });
      const cur = NOTEBOOK_ENTRIES[nb[this.menuSubIdx]];
      if (cur) {
        ctx.strokeStyle = '#5B348A';
        ctx.beginPath(); ctx.moveTo(panX + 18, 210); ctx.lineTo(panX + 394, 210); ctx.stroke();
        ctx.save();
        ctx.font = isAr ? '700 14px "Cairo", sans-serif' : '700 13px "Courier New", monospace';
        const lines = wrapText(ctx, loc(cur.body), 372);
        lines.slice(0, 4).forEach((ln, i) => {
          drawText(ctx, ln, isAr ? panX + 390 : panX + 22, 224 + i * 24, {
            align: isAr ? 'right' : 'left', size: isAr ? 14 : 13, color: '#E8DCFF'
          });
        });
        ctx.restore();
      }
    }
  }

  _renderGameOver(ctx) {
    ctx.fillStyle = '#05020A';
    ctx.fillRect(0, 0, 640, 480);

    // Flying purple heart shards
    for (const s of this.goShards) {
      ctx.fillStyle = '#C84BFF';
      ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
    }

    drawText(ctx, t('gameOverTitle'), 320, 76, { align: 'center', size: 38, color: '#FFFFFF', shadow: '#6B1F9E' });
    const lines = t('gameOverQuote').split('\n');
    lines.forEach((ln, i) => {
      drawText(ctx, ln, 320, 174 + i * 32, { align: 'center', size: 18, color: '#E6C2FF' });
    });

    const opts = [t('retryBattle'), t('loadSave')];
    const isAr = getLang() === 'ar';
    opts.forEach((lbl, i) => {
      const y = 310 + i * 48;
      const sel = i === this.goIdx;
      if (sel) drawHeart(ctx, isAr ? 450 : 190, y + 10, 0.9, '#C84BFF', true);
      drawText(ctx, lbl, 320, y, { align: 'center', size: 19, color: sel ? '#FFE84D' : '#FFFFFF' });
    });
  }

  _renderEnding(ctx) {
    if (!this.ending) return;
    const g = ctx.createLinearGradient(0, 0, 0, 480);
    g.addColorStop(0, this.ending.bgTop);
    g.addColorStop(1, this.ending.bgBot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 640, 480);

    for (const p of this.particles) {
      ctx.fillStyle = this.ending.accent;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }

    drawText(ctx, t(this.ending.titleKey), 320, 42, { align: 'center', size: 20, color: this.ending.accent, shadow: '#000' });

    const slide = this.ending.slides[this.endingSlide];
    if (slide) {
      drawHeart(ctx, 320, 145 + Math.sin(this.time * 3) * 5, 2.2, '#C84BFF', true);
      const boxX = 36, boxY = 250, boxW = 568, boxH = 178;
      ctx.fillStyle = 'rgba(0,0,0,0.88)';
      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.strokeStyle = this.ending.accent;
      ctx.lineWidth = 4;
      ctx.strokeRect(boxX, boxY, boxW, boxH);

      const isAr = getLang() === 'ar';
      if (slide.portrait) {
        drawPortrait(ctx, slide.portrait, isAr ? boxX + boxW - 104 : boxX + 20, boxY + 42, 84, 0);
      }
      const txt = loc(slide.text).slice(0, this.endingChars);
      ctx.save();
      ctx.font = isAr ? '700 17px "Cairo", sans-serif' : '700 15px "Courier New", monospace';
      const maxW = slide.portrait ? boxW - 140 : boxW - 44;
      const tx = isAr ? (slide.portrait ? boxX + boxW - 120 : boxX + boxW - 22) : (slide.portrait ? boxX + 120 : boxX + 22);
      wrapText(ctx, txt, maxW).slice(0, 5).forEach((ln, i) => {
        drawText(ctx, ln, tx, boxY + 22 + i * 28, { align: isAr ? 'right' : 'left', size: isAr ? 17 : 15, color: '#FFFFFF' });
      });
      ctx.restore();
    } else {
      // Final Credits Card
      drawHeart(ctx, 320, 155, 2.5, '#C84BFF', true);
      drawText(ctx, t('creditsMade'), 320, 232, { align: 'center', size: 16, color: '#FFFFFF' });
      drawText(ctx, `${t('sparedCount')}: ${this.state.spared}   •   ${t('defeatedCount')}: ${this.state.defeated}   •   LV ${this.state.lv}`, 320, 280, {
        align: 'center', size: 16, color: '#FFE84D'
      });
      drawText(ctx, t('playAgain'), 320, 366, { align: 'center', size: 19, color: '#D77AFF' });
    }
  }
}
