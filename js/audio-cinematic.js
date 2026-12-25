/* ============================================================================
   METỊNH CHRISTMAS 3D — CINEMATIC AUDIO & AAA BOSS/ENDING CINEMATIC SYSTEM
   Covers Sections 18, 19, 20, 21, 22, 23, 24 + Z/X/C & Q Keybind Update
   ============================================================================ */
(function () {
  'use strict';

  const MIX_KEY = 'metinh_xmas_audio_mix_v1';
  const SEEN_FINAL_KEY = 'metinh_xmas_seen_final_intro_v1';

  // Manifest danh sách slot tài nguyên âm thanh ngoài (.mp3/.ogg) có thể nạp thay thế bất cứ lúc nào
  const AUDIO_ASSET_MANIFEST = {
    // 18.1 Nhân vật chính
    'player.step.snow': null, 'player.step.stone': null, 'player.step.ice': null, 'player.step.volcano': null,
    'player.jump': null, 'player.land': null, 'player.dodge': null,
    'player.draw': null, 'player.sheathe': null,
    'player.slash.1': null, 'player.slash.2': null, 'player.slash.3': null, 'player.heavy': null,
    'player.guard': null, 'player.counter': null, 'player.hurt': null, 'player.item': null, 'player.victory': null,
    // 18.2 Kỹ năng (3 lớp: charge / release / impact)
    'skill.aura.charge': null, 'skill.aura.release': null, 'skill.aura.impact': null,
    'skill.ice.charge': null, 'skill.ice.release': null, 'skill.ice.impact': null,
    'skill.fire.charge': null, 'skill.fire.release': null, 'skill.fire.impact': null,
    'skill.dash.whoosh': null, 'skill.ult.charge': null, 'skill.ult.release': null, 'skill.ult.impact': null,
    // 18.3 Quái vật thường
    'mob.breath': null, 'mob.spot': null, 'mob.attack': null, 'mob.hurt': null, 'mob.death': null,
    // 18.4 Boss
    'boss.final.roar': null, 'boss.final.laugh': null, 'boss.final.death': null,
    'boss.bear.roar': null, 'boss.bear.slam': null, 'boss.bear.death': null,
    'boss.golem.voice': null, 'boss.golem.phase': null, 'boss.golem.death': null,
    'boss.dragon.roar': null, 'boss.dragon.wing': null, 'boss.dragon.breath': null, 'boss.dragon.death': null,
    // 20 & 22 Nhạc nền & Ending
    'bgm.world': null, 'bgm.boss.p1': null, 'bgm.boss.p2': null, 'bgm.boss.p3': null,
    'bgm.victory': null, 'bgm.ending.true': null, 'bgm.ending.bad1': null, 'bgm.ending.bad2': null
  };

  function bootUpgrade() {
    const h = window.__METINH3D__;
    if (!h || !h.audio || !h.bosses || !h.combat || !h.player || !h.cine || !h.cam) {
      return setTimeout(bootUpgrade, 120);
    }
    if (h.__cinematicAudioInstalled) return;
    h.__cinematicAudioInstalled = true;

    // =========================================================================
    // 1. PRO AUDIO MANAGER (6 BUSES, 3D SPATIAL, REVERB, VOICE CAP, CROSSFADE)
    // =========================================================================
    const DEFAULT_VOLS = { master: 0.85, music: 0.65, sfx: 0.85, boss: 0.95, env: 0.55, ui: 0.75 };
    let savedVols = { ...DEFAULT_VOLS };
    try {
      const raw = JSON.parse(localStorage.getItem(MIX_KEY));
      if (raw) savedVols = { ...DEFAULT_VOLS, ...raw };
    } catch (_) {}

    class ProAudioManager {
      constructor(legacyAudio) {
        this.legacy = legacyAudio;
        this.ac = null;
        this.buses = {};
        this.reverbNode = null;
        this.noiseBuf = null;
        this.vols = { ...savedVols };
        this.activeVoices = 0;
        this.maxVoices = 24;
        this.lastPlayed = new Map();
        this.buffers = new Map(); // decoded external audio files
        this.manifest = { ...AUDIO_ASSET_MANIFEST };

        // Music & Ambience scheduler state
        this.currentMusicId = null;
        this.currentMusicPhase = 0;
        this.musicStep = 0;
        this.musicTimer = 0;
        this.musicDuck = 1.0;
        this.musicDuckTarget = 1.0;
        this.musicFade = 1.0;
        this.musicFadeTarget = 1.0;
        this.ambienceNode = null;
        this.ambienceGain = null;
        this.ambienceMap = null;
        this.footTimer = 0;
        this.mobVoiceTimer = 2.0;
        this.unlocked = false;

        this._bindAutoplayUnlock();
      }

      _bindAutoplayUnlock() {
        const bar = document.getElementById('audio-unlock-bar');
        const unlock = () => {
          this.init();
          if (this.ac && this.ac.state === 'suspended') {
            this.ac.resume().then(() => {
              this.unlocked = true;
              if (bar) bar.style.display = 'none';
            }).catch(() => {});
          } else if (this.ac && this.ac.state === 'running') {
            this.unlocked = true;
            if (bar) bar.style.display = 'none';
          }
        };
        if (bar) {
          bar.style.display = 'flex';
          bar.addEventListener('click', unlock);
        }
        ['pointerdown', 'keydown', 'touchstart'].forEach(ev => {
          window.addEventListener(ev, unlock, { passive: true });
        });
      }

      init() {
        if (!this.ac) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return null;
          this.ac = this.legacy?.ac || new AC();
          this._buildGraph();
        }
        if (this.ac.state === 'suspended') {
          this.ac.resume().catch(() => {});
        }
        if (this.ac.state === 'running') {
          this.unlocked = true;
          const bar = document.getElementById('audio-unlock-bar');
          if (bar) bar.style.display = 'none';
        }
        return this.ac;
      }

      _buildGraph() {
        const ac = this.ac;
        // Master + Compressor to prevent clipping
        const comp = ac.createDynamicsCompressor();
        comp.threshold.value = -10;
        comp.knee.value = 18;
        comp.ratio.value = 6;
        comp.attack.value = 0.005;
        comp.release.value = 0.15;
        comp.connect(ac.destination);

        const master = ac.createGain();
        master.connect(comp);
        this.buses.master = master;

        ['music', 'sfx', 'boss', 'env', 'ui'].forEach(k => {
          const g = ac.createGain();
          g.connect(master);
          this.buses[k] = g;
        });

        // Procedural Ice Cavern / Arena Reverb Impulse
        const len = Math.floor(ac.sampleRate * 2.2);
        const ir = ac.createBuffer(2, len, ac.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
          const d = ir.getChannelData(ch);
          for (let i = 0; i < len; i++) {
            const decay = Math.pow(1 - i / len, 2.8);
            d[i] = (Math.random() * 2 - 1) * decay * 0.45;
          }
        }
        this.reverbNode = ac.createConvolver();
        this.reverbNode.buffer = ir;
        const revWet = ac.createGain();
        revWet.gain.value = 0.42;
        this.reverbNode.connect(revWet);
        revWet.connect(master);

        // Shared White Noise Buffer
        const nLen = ac.sampleRate * 2;
        this.noiseBuf = ac.createBuffer(1, nLen, ac.sampleRate);
        const nd = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < nLen; i++) nd[i] = Math.random() * 2 - 1;

        this.applyVolumes();
      }

      applyVolumes() {
        if (!this.ac || !this.buses.master) return;
        const t = this.ac.currentTime;
        const muteMult = h.settings.sound ? 1 : 0;
        this.buses.master.gain.setTargetAtTime(this.vols.master * muteMult, t, 0.04);
        this.buses.music.gain.setTargetAtTime(this.vols.music * (h.settings.music ? 1 : 0) * this.musicDuck * this.musicFade, t, 0.08);
        this.buses.sfx.gain.setTargetAtTime(this.vols.sfx, t, 0.04);
        this.buses.boss.gain.setTargetAtTime(this.vols.boss, t, 0.04);
        this.buses.env.gain.setTargetAtTime(this.vols.env, t, 0.08);
        this.buses.ui.gain.setTargetAtTime(this.vols.ui, t, 0.04);
      }

      setVolume(channel, val) {
        this.vols[channel] = Math.max(0, Math.min(1, Number(val)));
        try { localStorage.setItem(MIX_KEY, JSON.stringify(this.vols)); } catch (_) {}
        this.applyVolumes();
      }

      // Hỗ trợ nạp & thay thế bằng file âm thanh thực (.mp3/.ogg/.wav)
      async registerAsset(key, url) {
        this.manifest[key] = url;
        if (!url) return;
        const ac = this.init();
        if (!ac) return;
        try {
          const res = await fetch(url);
          const arr = await res.arrayBuffer();
          const buf = await ac.decodeAudioData(arr);
          this.buffers.set(key, buf);
        } catch (err) {
          console.warn('[AudioAssets] Failed to load:', key, url, err);
        }
      }

      async preloadAllRegistered() {
        const jobs = Object.entries(this.manifest)
          .filter(([, url]) => Boolean(url))
          .map(([k, url]) => this.registerAsset(k, url));
        await Promise.allSettled(jobs);
      }

      _canPlay(key, minMs = 45) {
        if (!h.settings.sound) return false;
        this.init();
        if (!this.ac || this.ac.state !== 'running') return false;
        if (this.activeVoices >= this.maxVoices) return false;
        const now = performance.now();
        const prev = this.lastPlayed.get(key) || 0;
        if (now - prev < minMs) return false;
        this.lastPlayed.set(key, now);
        return true;
      }

      _trackVoice(dur) {
        this.activeVoices++;
        setTimeout(() => { this.activeVoices = Math.max(0, this.activeVoices - 1); }, Math.max(50, dur * 1000 + 60));
      }

      // Tạo destination bus có hỗ trợ vị trí 3D (PannerNode) & Reverb
      _dest(busName = 'sfx', pos3d = null, useReverb = false) {
        const ac = this.ac;
        const bus = this.buses[busName] || this.buses.sfx;
        let target = bus;
        if (pos3d && ac.createPanner) {
          const panner = ac.createPanner();
          panner.panningModel = 'HRTF';
          panner.distanceModel = 'inverse';
          panner.refDistance = busName === 'boss' ? 8 : 4;
          panner.maxDistance = busName === 'boss' ? 65 : 32;
          panner.rolloffFactor = busName === 'boss' ? 1.0 : 1.4;
          panner.positionX.value = pos3d.x || 0;
          panner.positionY.value = pos3d.y || 1;
          panner.positionZ.value = pos3d.z || 0;
          panner.connect(bus);
          if (useReverb && this.reverbNode) panner.connect(this.reverbNode);
          return panner;
        }
        if (useReverb && this.reverbNode) {
          const split = ac.createGain();
          split.connect(bus);
          split.connect(this.reverbNode);
          return split;
        }
        return target;
      }

      _playExternalIfLoaded(key, busName = 'sfx', pos3d = null, gainVal = 0.85, rateJitter = 0.06) {
        const buf = this.buffers.get(key);
        if (!buf || !this.ac) return false;
        const src = this.ac.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = 1 + (Math.random() * 2 - 1) * rateJitter;
        const g = this.ac.createGain();
        g.gain.value = gainVal;
        src.connect(g);
        g.connect(this._dest(busName, pos3d, busName === 'boss'));
        src.start();
        this._trackVoice(buf.duration);
        return true;
      }

      // Synth primitives
      _osc(freq, endFreq, dur, type, vol, bus = 'sfx', pos3d = null, delay = 0, reverb = false) {
        const ac = this.ac;
        const t = ac.currentTime + delay;
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = type;
        o.frequency.setValueAtTime(Math.max(20, freq), t);
        if (endFreq) o.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + Math.min(0.015, dur * 0.25));
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g);
        g.connect(this._dest(bus, pos3d, reverb));
        o.start(t);
        o.stop(t + dur + 0.02);
        this._trackVoice(dur + delay);
      }

      _noise(dur, filterType, freq, endFreq, Q, vol, bus = 'sfx', pos3d = null, delay = 0, reverb = false) {
        const ac = this.ac;
        const t = ac.currentTime + delay;
        const src = ac.createBufferSource();
        src.buffer = this.noiseBuf;
        const flt = ac.createBiquadFilter();
        flt.type = filterType;
        flt.frequency.setValueAtTime(Math.max(40, freq), t);
        if (endFreq) flt.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + dur);
        flt.Q.value = Q;
        const g = ac.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + Math.min(0.02, dur * 0.25));
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        src.connect(flt); flt.connect(g);
        g.connect(this._dest(bus, pos3d, reverb));
        src.start(t, Math.random() * 0.8, dur + 0.05);
        this._trackVoice(dur + delay);
      }

      roar() { this.bossVoice('dragon', 'roar'); }
      relicAwaken() { this._osc(440, 660, 0.22, 'sine', 0.14, 'sfx', null, 0, true); this._osc(660, 990, 0.28, 'sine', 0.14, 'sfx', null, 0.16, true); this._osc(990, 1320, 0.42, 'triangle', 0.15, 'sfx', null, 0.34, true); }
      portalOpen() { this._osc(180, 720, 0.65, 'triangle', 0.16, 'sfx', null, 0, true); this._osc(360, 1080, 0.72, 'sine', 0.14, 'sfx', null, 0.26, true); }
      springBirds() { this._osc(1380, 1820, 0.08, 'sine', 0.06, 'env', null, 0, false); this._osc(1620, 1280, 0.09, 'sine', 0.06, 'env', null, 0.12, false); }
      // Legacy compatibility
      tone(freq, dur = 0.1, type = 'square', vol = 0.08, endFreq = null) {
        if (!this._canPlay('tone', 15)) return;
        this._osc(freq, endFreq, dur, type, vol, 'sfx');
      }

      // ================= 18.1 NHÂN VẬT CHÍNH =================
      getSurfaceType() {
        const m = h.G?.map || 'world';
        if (m === 'volcano' || m === 'pan_arena') return 'volcano';
        if (m === 'sanctuary') return 'ice';
        if (m === 'void_edge') return 'void';
        if (m === 'world' && h.player) {
          const tx = Math.floor(h.player.x / 2.4), tz = Math.floor(h.player.z / 2.4);
          const ch = h.sceneMgr?.grid?.[tz]?.[tx];
          if (ch === 'R' || ch === 'B') return 'stone';
          if (ch === 'I') return 'ice';
        }
        return 'snow';
      }

      step(sprint = false) {
        const surf = this.getSurfaceType();
        if (!this._canPlay('step', sprint ? 160 : 240)) return;
        if (this._playExternalIfLoaded('player.step.' + surf, 'sfx', null, sprint ? 0.55 : 0.35)) return;
        const v = (sprint ? 1.4 : 0.9) * (0.9 + Math.random() * 0.2);
        if (surf === 'snow') {
          this._noise(0.085, 'bandpass', 950 + Math.random() * 350, 420, 1.4, 0.09 * v);
          this._osc(95, 52, 0.055, 'triangle', 0.05 * v);
        } else if (surf === 'ice') {
          this._noise(0.06, 'highpass', 2400 + Math.random() * 600, 1600, 2.2, 0.07 * v);
          this._osc(1400 + Math.random() * 250, 900, 0.04, 'sine', 0.03 * v);
        } else if (surf === 'stone' || surf === 'volcano') {
          this._noise(0.05, 'bandpass', 650 + Math.random() * 200, 220, 1.8, 0.11 * v);
          this._osc(135 + Math.random() * 25, 60, 0.05, 'triangle', 0.08 * v);
        } else {
          this._osc(220 + Math.random() * 40, 140, 0.09, 'sine', 0.05 * v, 'sfx', null, 0, true);
        }
      }

      jump() {
        if (!this._canPlay('jump', 120)) return;
        if (this._playExternalIfLoaded('player.jump', 'sfx')) return;
        this._noise(0.11, 'bandpass', 500, 1600, 1.2, 0.08);
        this._osc(170, 390, 0.12, 'sine', 0.08);
      }

      land(impact = 1) {
        if (!this._canPlay('land', 120)) return;
        if (this._playExternalIfLoaded('player.land', 'sfx')) return;
        const k = Math.min(1.5, Math.max(0.6, impact));
        this._osc(115, 38, 0.13, 'triangle', 0.16 * k);
        this._noise(0.12, 'lowpass', 720, 180, 1.0, 0.14 * k);
      }

      dodge() {
        if (!this._canPlay('dodge', 140)) return;
        if (this._playExternalIfLoaded('player.dodge', 'sfx')) return;
        this._noise(0.22, 'bandpass', 1800, 420, 2.4, 0.16);
        this._noise(0.14, 'highpass', 2600, 900, 1.5, 0.08, 'sfx', null, 0.03);
        this._osc(480, 160, 0.16, 'sine', 0.07);
      }

      drawSword() {
        if (!this._canPlay('draw', 120)) return;
        if (this._playExternalIfLoaded('player.draw', 'sfx')) return;
        this._noise(0.16, 'bandpass', 2800, 5200, 4.5, 0.11);
        this._osc(1450, 2650, 0.18, 'triangle', 0.07);
        this._osc(2900, 2100, 0.22, 'sine', 0.04, 'sfx', null, 0.05, true);
      }

      sheatheSword() {
        if (!this._canPlay('sheathe', 120)) return;
        if (this._playExternalIfLoaded('player.sheathe', 'sfx')) return;
        this._noise(0.1, 'bandpass', 3200, 1400, 3.5, 0.08);
        this._osc(980, 460, 0.09, 'triangle', 0.06);
      }

      slash(comboIdx = 1) {
        if (!this._canPlay('slash', 65)) return;
        if (this._playExternalIfLoaded('player.slash.' + comboIdx, 'sfx')) return;
        const p = comboIdx === 1 ? 1.0 : comboIdx === 2 ? 1.16 : 0.86;
        const j = 0.95 + Math.random() * 0.1;
        this._noise(0.15, 'bandpass', 1900 * p * j, 480 * p, 1.8, 0.15);
        this._osc(520 * p * j, 150 * p, 0.11, 'sawtooth', 0.08);
        if (comboIdx === 3) {
          this._osc(260, 95, 0.16, 'triangle', 0.12, 'sfx', null, 0.02);
        }
      }

      heavy() {
        if (!this._canPlay('heavy', 120)) return;
        if (this._playExternalIfLoaded('player.heavy', 'sfx')) return;
        // Wind-up + heavy cleave
        this._noise(0.14, 'bandpass', 600, 1400, 1.5, 0.1);
        this._noise(0.24, 'bandpass', 1500, 260, 1.4, 0.22, 'sfx', null, 0.12);
        this._osc(240, 58, 0.26, 'sawtooth', 0.16, 'sfx', null, 0.12);
        this._osc(110, 42, 0.28, 'sine', 0.18, 'sfx', null, 0.14, true);
      }

      guard() {
        if (!this._canPlay('guard', 80)) return;
        if (this._playExternalIfLoaded('player.guard', 'sfx')) return;
        this._osc(1280, 740, 0.14, 'triangle', 0.14);
        this._osc(2420, 1620, 0.16, 'sine', 0.09, 'sfx', null, 0.01, true);
        this._noise(0.08, 'highpass', 2200, 1100, 2.0, 0.12);
      }

      counter() {
        if (!this._canPlay('counter', 100)) return;
        if (this._playExternalIfLoaded('player.counter', 'sfx')) return;
        this._osc(1760, 880, 0.24, 'triangle', 0.16, 'sfx', null, 0, true);
        this._osc(2640, 3520, 0.18, 'sine', 0.11, 'sfx', null, 0.02, true);
        this._osc(160, 55, 0.22, 'sawtooth', 0.15, 'sfx', null, 0.03);
      }

      hit(severity = 1, pos3d = null) {
        if (!this._canPlay('hit', 40)) return;
        const k = Math.min(1.6, Math.max(0.6, severity));
        this._osc(185 * (0.9 + Math.random() * 0.2), 58, 0.11, 'square', 0.11 * k, 'sfx', pos3d);
        this._noise(0.08, 'lowpass', 1200, 280, 1.0, 0.12 * k, 'sfx', pos3d);
      }

      playerHurt(dmg = 15) {
        if (!this._canPlay('phurt', 120)) return;
        if (this._playExternalIfLoaded('player.hurt', 'sfx')) return;
        const heavy = dmg >= 22 ? 1.4 : 0.9;
        this._osc(150, 52, 0.18, 'sawtooth', 0.14 * heavy);
        this._noise(0.14, 'lowpass', 900, 200, 1.2, 0.15 * heavy);
      }

      useItem(id) {
        if (!this._canPlay('item', 120)) return;
        if (this._playExternalIfLoaded('player.item', 'sfx')) return;
        if (id === 'tea') {
          this._osc(440, 660, 0.14, 'sine', 0.09);
          this._osc(660, 880, 0.18, 'triangle', 0.09, 'sfx', null, 0.1);
        } else if (id === 'candy') {
          this._osc(523, 1046, 0.22, 'sawtooth', 0.08, 'sfx', null, 0, true);
          this._osc(784, 1568, 0.24, 'triangle', 0.08, 'sfx', null, 0.08, true);
        } else {
          this._noise(0.07, 'bandpass', 1400, 600, 1.5, 0.09);
          this._osc(580, 820, 0.14, 'sine', 0.09, 'sfx', null, 0.06);
        }
      }

      coin() {
        if (!this._canPlay('coin', 50)) return;
        this._osc(987, 1318, 0.08, 'sine', 0.08, 'ui');
        this._osc(1318, 1760, 0.14, 'sine', 0.08, 'ui', null, 0.06);
      }

      quest() {
        if (!this._canPlay('quest', 150)) return;
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          this._osc(f, f * 1.005, 0.22, 'triangle', 0.1, 'ui', null, i * 0.085, true);
        });
      }

      uiClick() {
        if (!this._canPlay('ui', 40)) return;
        this._osc(680, 520, 0.045, 'sine', 0.06, 'ui');
      }

      // ================= 18.2 KỸ NĂNG 3 LỚP + ULTIMATE DUCKING =================
      duckMusic(factor = 0.22, holdSec = 1.8) {
        this.musicDuckTarget = factor;
        this.applyVolumes();
        clearTimeout(this._duckTO);
        this._duckTO = setTimeout(() => {
          this.musicDuckTarget = 1.0;
          this.applyVolumes();
        }, holdSec * 1000);
      }

      playSkill(swordId, skillKey) {
        if (!this._canPlay('skill_' + skillKey, 90)) return;
        const isUlt = skillKey === 'c' || (swordId === 's10' && skillKey === 'x');
        if (isUlt) {
          // Ultimate: duck BGM + charge + sub-bass drop + release + heavy boom
          this.duckMusic(0.2, 2.2);
          this._osc(140, 420, 0.28, 'sine', 0.14, 'sfx', null, 0, true);
          this._osc(75, 28, 0.85, 'sine', 0.28, 'sfx', null, 0.18, true); // Cinematic sub-bass
          this._noise(0.55, 'bandpass', 2200, 320, 1.4, 0.22, 'sfx', null, 0.22, true);
          this._osc(520, 110, 0.45, 'sawtooth', 0.16, 'sfx', null, 0.24, true);
          this._noise(0.45, 'lowpass', 650, 90, 0.9, 0.26, 'sfx', null, 0.42, true);
          return;
        }
        // Phân loại nguyên tố theo kiếm
        if (swordId === 's3' || swordId === 's4') {
          // Băng: tinh thể -> đóng băng -> nứt vỡ
          this._osc(1800, 2600, 0.12, 'sine', 0.08, 'sfx', null, 0, true);
          this._noise(0.18, 'highpass', 3200, 1200, 3.0, 0.14, 'sfx', null, 0.1);
          this._osc(920, 320, 0.22, 'triangle', 0.13, 'sfx', null, 0.16, true);
        } else if (swordId === 's2' || swordId === 's6' || swordId === 's7' || swordId === 's8') {
          // Lửa: bùng lên -> phóng -> nổ cháy
          this._noise(0.14, 'lowpass', 600, 1400, 1.2, 0.12);
          this._noise(0.32, 'bandpass', 900, 220, 1.1, 0.22, 'sfx', null, 0.12, true);
          this._osc(180, 48, 0.34, 'sawtooth', 0.17, 'sfx', null, 0.14, true);
        } else {
          // Kiếm khí / Thánh kiếm / Cầu vồng: tích tụ -> kiếm rung -> gió xé -> va chạm
          this._osc(360, 740, 0.12, 'triangle', 0.09);
          this._osc(1320, 980, 0.22, 'sine', 0.08, 'sfx', null, 0.08, true);
          this._noise(0.24, 'bandpass', 2400, 520, 2.2, 0.18, 'sfx', null, 0.1);
        }
      }

      skill() { this.playSkill(h.G?.p?.swordId || 's1', 'z'); }

      boom(pos3d = null) {
        if (!this._canPlay('boom', 70)) return;
        this._osc(105, 28, 0.42, 'sawtooth', 0.18, 'sfx', pos3d, 0, true);
        this._noise(0.36, 'lowpass', 580, 110, 0.9, 0.2, 'sfx', pos3d, 0, true);
      }

      phase() {
        if (!this._canPlay('phase', 200)) return;
        this._osc(90, 38, 0.75, 'sawtooth', 0.2, 'boss', null, 0, true);
        this._osc(220, 440, 0.5, 'triangle', 0.12, 'boss', null, 0.08, true);
      }

      // ================= 18.3 QUÁI VẬT THÔNG THƯỜNG (3D) =================
      mobSound(type, pos3d) {
        if (!this._canPlay('mob_' + type, type === 'breath' ? 1800 : 120)) return;
        if (this._playExternalIfLoaded('mob.' + type, 'sfx', pos3d, 0.6)) return;
        const j = 0.85 + Math.random() * 0.3;
        if (type === 'breath') {
          this._noise(0.28, 'bandpass', 420 * j, 260 * j, 2.5, 0.06, 'sfx', pos3d);
        } else if (type === 'spot') {
          this._osc(210 * j, 340 * j, 0.22, 'sawtooth', 0.1, 'sfx', pos3d);
        } else if (type === 'attack') {
          this._noise(0.14, 'bandpass', 1100 * j, 380 * j, 1.8, 0.12, 'sfx', pos3d);
        } else if (type === 'hurt') {
          this._osc(260 * j, 120 * j, 0.12, 'square', 0.09, 'sfx', pos3d);
        } else if (type === 'death') {
          this._osc(200 * j, 48, 0.35, 'sawtooth', 0.13, 'sfx', pos3d);
          this._noise(0.26, 'lowpass', 620, 140, 1.2, 0.11, 'sfx', pos3d, 0.04);
        }
      }

      // ================= 18.4 BOSS PERSONALITY VOICES (3D + REVERB) =================
      bossVoice(bossId, eventType, pos3d = null) {
        if (!this._canPlay(`bv_${bossId}_${eventType}`, 180)) return;
        if (this._playExternalIfLoaded(`boss.${bossId}.${eventType}`, 'boss', pos3d, 0.95)) return;

        if (bossId === 'dragon' || bossId === 'wyrm') {
          // Hỏa Long Vương: gầm rồng cổ đại sâu & dày, cánh đập, hơi thở lửa
          if (eventType === 'wing') {
            this._noise(0.32, 'lowpass', 320, 95, 1.0, 0.22, 'boss', pos3d, 0, true);
          } else if (eventType === 'breath' || eventType === 'ult') {
            this._osc(92, 46, 0.85, 'sawtooth', 0.22, 'boss', pos3d, 0, true);
            this._noise(0.95, 'bandpass', 780, 260, 1.1, 0.26, 'boss', pos3d, 0.08, true);
          } else if (eventType === 'death') {
            this._osc(130, 32, 1.5, 'sawtooth', 0.28, 'boss', pos3d, 0, true);
            this._osc(65, 24, 1.7, 'sine', 0.26, 'boss', pos3d, 0.05, true);
            this._noise(1.2, 'lowpass', 480, 80, 1.0, 0.22, 'boss', pos3d, 0.15, true);
          } else {
            // Dragon roar
            this._osc(118, 42, 0.95, 'sawtooth', 0.26, 'boss', pos3d, 0, true);
            this._osc(78, 34, 1.05, 'triangle', 0.24, 'boss', pos3d, 0.04, true);
            this._noise(0.75, 'bandpass', 520, 180, 1.5, 0.2, 'boss', pos3d, 0.05, true);
          }
        } else if (bossId === 'bear') {
          // Gấu Tuyết Khổng Lồ: gầm thú trầm & dậm đất
          if (eventType === 'slam' || eventType === 'ult') {
            this._osc(95, 28, 0.5, 'sine', 0.28, 'boss', pos3d, 0, true);
            this._noise(0.4, 'lowpass', 420, 90, 0.9, 0.24, 'boss', pos3d);
          } else {
            this._osc(135, 58, 0.7, 'sawtooth', 0.24, 'boss', pos3d, 0, true);
            this._noise(0.55, 'bandpass', 380, 160, 2.0, 0.18, 'boss', pos3d);
          }
        } else if (bossId === 'golem' || bossId === 'paladin' || bossId === 'seraph') {
          // Vệ Thần Băng Giá: vang huyền bí + kim loại & băng
          this._osc(240, 120, 0.65, 'triangle', 0.18, 'boss', pos3d, 0, true);
          this._osc(720, 480, 0.5, 'sine', 0.11, 'boss', pos3d, 0.05, true);
          this._noise(0.35, 'highpass', 2400, 900, 2.5, 0.12, 'boss', pos3d, 0.04, true);
        } else {
          // Băng Vương Lão Hắc (Final Boss) & các Boss huyền thoại: trầm, uy nghiêm, vang không gian băng
          if (eventType === 'roar' || eventType === 'intro' || eventType === 'phase') {
            this._osc(84, 34, 1.25, 'sawtooth', 0.26, 'boss', pos3d, 0, true);
            this._osc(52, 26, 1.45, 'sine', 0.3, 'boss', pos3d, 0.04, true);
            this._noise(1.1, 'bandpass', 640, 180, 1.6, 0.2, 'boss', pos3d, 0.06, true);
            this._osc(1280, 620, 0.65, 'sine', 0.06, 'boss', pos3d, 0.12, true); // icy ring
          } else if (eventType === 'death') {
            this._osc(115, 24, 1.85, 'sawtooth', 0.28, 'boss', pos3d, 0, true);
            this._osc(58, 22, 2.1, 'sine', 0.3, 'boss', pos3d, 0.06, true);
            this._noise(1.5, 'highpass', 2200, 380, 1.8, 0.2, 'boss', pos3d, 0.35, true); // ice shatter
          } else {
            this._osc(105, 52, 0.55, 'sawtooth', 0.18, 'boss', pos3d, 0, true);
          }
        }
      }

      // ================= 20. NHẠC CHIẾN ĐẤU BOSS 3 PHASE & AMBIENCE =================
      _updateAmbience(mapId) {
        if (!this.ac || this.ac.state !== 'running') return;
        if (this.ambienceMap === mapId && this.ambienceNode) return;
        this.stopAmbience();
        this.ambienceMap = mapId;
        const src = this.ac.createBufferSource();
        src.buffer = this.noiseBuf;
        src.loop = true;
        const flt = this.ac.createBiquadFilter();
        flt.type = mapId === 'volcano' ? 'lowpass' : 'bandpass';
        flt.frequency.value = mapId === 'volcano' ? 180 : mapId === 'hill' ? 680 : 480;
        flt.Q.value = mapId === 'volcano' ? 0.8 : 2.2;
        const g = this.ac.createGain();
        g.gain.setValueAtTime(0.0001, this.ac.currentTime);
        g.gain.linearRampToValueAtTime(mapId === 'hill' ? 0.09 : 0.05, this.ac.currentTime + 1.2);
        src.connect(flt); flt.connect(g); g.connect(this.buses.env);
        src.start();
        this.ambienceNode = src;
        this.ambienceGain = g;
      }

      stopAmbience() {
        if (this.ambienceNode) {
          try {
            const g = this.ambienceGain;
            const n = this.ambienceNode;
            if (g && this.ac) g.gain.setTargetAtTime(0.0001, this.ac.currentTime, 0.15);
            setTimeout(() => { try { n.stop(); } catch (_) {} }, 400);
          } catch (_) {}
          this.ambienceNode = null;
          this.ambienceGain = null;
          this.ambienceMap = null;
        }
      }

      playVictoryFanfare() {
        if (!this._canPlay('victory_fanfare', 500)) return;
        const notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
        notes.forEach((f, i) => {
          this._osc(f, f * 1.003, 0.65, 'triangle', 0.12, 'music', null, i * 0.14, true);
          this._osc(f * 0.5, f * 0.5, 0.75, 'sine', 0.09, 'music', null, i * 0.14, true);
        });
      }

      playEndingMusic(endingId) {
        if (!this._canPlay('end_music_' + endingId, 500)) return;
        this.currentMusicId = 'ending_' + endingId;
        if (endingId === 'true_end') {
          [261.6, 329.6, 392.0, 493.9, 523.3, 659.3, 784.0].forEach((f, i) => {
            this._osc(f, f, 1.3, 'triangle', 0.1, 'music', null, i * 0.28, true);
          });
        } else if (endingId === 'bad_dark') {
          [146.8, 138.6, 130.8, 110.0, 98.0].forEach((f, i) => {
            this._osc(f, f * 0.98, 1.5, 'sawtooth', 0.07, 'music', null, i * 0.45, true);
          });
        } else {
          [110.0, 103.8, 92.5, 82.4].forEach((f, i) => {
            this._osc(f, f * 0.96, 1.8, 'sine', 0.1, 'music', null, i * 0.55, true);
          });
        }
      }

      onMapChange(mapId) {
        // Crossfade sạch khi chuyển bản đồ, không để âm thanh cũ bị lặp
        this.musicFade = 0.05;
        this.musicFadeTarget = 1.0;
        this.currentMusicId = 'area_' + mapId;
        this.currentMusicPhase = 0;
        this.musicStep = 0;
        this.stopAmbience();
        this.applyVolumes();
      }

      _updateListener() {
        if (!this.ac || !this.ac.listener || !h.camera) return;
        const p = h.camera.position;
        try {
          if (this.ac.listener.positionX) {
            this.ac.listener.positionX.value = p.x;
            this.ac.listener.positionY.value = p.y;
            this.ac.listener.positionZ.value = p.z;
          }
        } catch (_) {}
      }

      update(dt, moving = false, sprinting = false) {
        if (!this.ac || this.ac.state !== 'running') return;
        this._updateListener();

        // Smooth fade/duck interpolation
        this.musicFade += (this.musicFadeTarget - this.musicFade) * Math.min(1, dt * 3.0);
        this.musicDuck += (this.musicDuckTarget - this.musicDuck) * Math.min(1, dt * 4.0);
        this.applyVolumes();

        // Footsteps synced to movement
        if (moving && h.MODE === 'play' && h.player?.grounded && !h.cine?.isLocked) {
          this.footTimer -= dt;
          if (this.footTimer <= 0) {
            this.footTimer = sprinting ? 0.26 : 0.39;
            this.step(sprinting);
          }
        }

        // Environment ambience
        if (h.MODE === 'play') {
          this._updateAmbience(h.G?.map || 'world');
        }

        // Periodic monster idle breath/snarl (random variation, 3D positional)
        if (h.MODE === 'play' && h.enemies?.list?.length && h.player) {
          this.mobVoiceTimer -= dt;
          if (this.mobVoiceTimer <= 0) {
            this.mobVoiceTimer = 2.6 + Math.random() * 2.8;
            const near = h.enemies.list.find(e => e.hp > 0 && Math.hypot(e.x - h.player.x, e.z - h.player.z) < 18);
            if (near) this.mobSound('breath', near);
          }
        }

        // Dynamic Music Engine (Area BGM vs 3-Phase Boss Music)
        if (!h.settings.sound || !h.settings.music || h.cine?.silenceMusic) return;
        const activeBoss = h.MODE === 'play' ? h.bosses?.getActiveBoss() : null;
        this.musicTimer -= dt;
        if (this.musicTimer > 0) return;

        if (activeBoss) {
          const ph = activeBoss.phase || 1;
          const bossScales = {
            final:   [110, 123.5, 130.8, 146.8, 164.8, 174.6, 220],
            dragon:  [146.8, 155.6, 185.0, 220, 233.1, 293.7],
            bear:    [98.0, 110, 116.5, 130.8, 146.8, 164.8],
            golem:   [130.8, 146.8, 155.6, 196.0, 220, 246.9]
          };
          const sc = bossScales[activeBoss.id] || bossScales.final;
          const note = sc[(this.musicStep * 2 + (ph === 3 ? 1 : 0)) % sc.length];
          // Phase 1: chậm căng thẳng | Phase 2: nhanh + trống | Phase 3: cao trào + sub-bass + hòa âm
          this.musicTimer = ph === 1 ? 0.56 : ph === 2 ? 0.38 : 0.27;
          this._osc(note, note * 0.99, this.musicTimer * 1.15, ph === 3 ? 'sawtooth' : 'triangle', 0.055, 'music', null, 0, true);
          if (this.musicStep % 2 === 0) {
            this._osc(note * 0.5, 36, 0.22, 'sine', ph === 1 ? 0.09 : 0.16, 'music'); // War drum / sub-bass
          }
          if (ph >= 2 && this.musicStep % 4 === 2) {
            this._noise(0.08, 'bandpass', 900, 260, 1.4, 0.08, 'music'); // Percussion hit
          }
          if (ph >= 3 && this.musicStep % 3 === 0) {
            this._osc(note * 2, note * 2.01, 0.4, 'triangle', 0.045, 'music', null, 0, true); // Climax choir layer
          }
          this.musicStep++;
        } else {
          // Area exploration BGM
          const scales = {
            world: [261.6, 293.7, 329.6, 392, 440, 523.3],
            hill: [220, 246.9, 261.6, 329.6, 349.2, 440],
            volcano: [146.8, 164.8, 174.6, 220, 233.1, 293.7],
            sanctuary: [293.7, 329.6, 349.2, 440, 493.9, 587.3],
            rainbow: [392, 440, 493.9, 587.3, 659.3, 784],
            void_edge: [196, 207.7, 246.9, 293.7, 311.1, 392]
          };
          const m = h.G?.map || 'world';
          const sc = scales[m] || scales.world;
          const f = sc[(this.musicStep * 3 + Math.floor(this.musicStep / 4)) % sc.length];
          this.musicTimer = m === 'volcano' || m === 'pan_arena' ? 0.65 : 0.92;
          this._osc(f, f * 0.996, 0.72, 'triangle', 0.042, 'music', null, 0, true);
          this.musicStep++;
        }
      }
    }

    const proAudio = new ProAudioManager(h.audio);
    h.audio = proAudio;
    window.AudioAssets = {
      manifest: proAudio.manifest,
      register: (k, u) => proAudio.registerAsset(k, u),
      preload: () => proAudio.preloadAllRegistered(),
      listMissing: () => Object.entries(proAudio.manifest).filter(([, u]) => !u).map(([k]) => k)
    };

    // =========================================================================
    // 2. AUDIO MIXER UI (6 VOLUME SLIDERS) + HUD BUTTON
    // =========================================================================
    const hudRow = document.querySelector('.hud-row');
    if (hudRow && !document.getElementById('btn-audio-mix-hud')) {
      const btn = document.createElement('button');
      btn.id = 'btn-audio-mix-hud';
      btn.className = 'hud-btn';
      btn.textContent = '🎛️ Âm lượng';
      btn.onclick = () => openAudioMixer();
      hudRow.insertBefore(btn, hudRow.firstChild);
    }
    const menuActs = document.querySelector('.menu-actions');
    if (menuActs && !document.getElementById('btn-audio-mix-menu')) {
      const btn = document.createElement('button');
      btn.id = 'btn-audio-mix-menu';
      btn.className = 'pbtn dark';
      btn.textContent = '🎛️ Âm lượng (6 kênh)';
      btn.onclick = () => openAudioMixer();
      menuActs.appendChild(btn);
    }

    const MIX_LABELS = [
      ['master', '🔊 Master Volume'],
      ['music',  '🎵 Music Volume'],
      ['sfx',    '⚔️ Sound Effects'],
      ['boss',   '👹 Boss Voice'],
      ['env',    '❄️ Environment'],
      ['ui',     '🖱️ UI Volume']
    ];
    function openAudioMixer() {
      proAudio.uiClick();
      const wrap = document.getElementById('audio-mixer-sliders');
      wrap.innerHTML = MIX_LABELS.map(([k, lbl]) => {
        const pct = Math.round(proAudio.vols[k] * 100);
        return `<div class="mix-row">
          <div class="mix-row-head"><span>${lbl}</span><span id="mv-${k}" style="color:#fde047;">${pct}%</span></div>
          <input type="range" min="0" max="100" value="${pct}" data-bus="${k}" />
        </div>`;
      }).join('');
      wrap.querySelectorAll('input[type="range"]').forEach(inp => {
        inp.addEventListener('input', () => {
          const b = inp.dataset.bus;
          document.getElementById('mv-' + b).textContent = inp.value + '%';
          proAudio.setVolume(b, Number(inp.value) / 100);
        });
      });
      document.getElementById('modal-audio-mixer').style.display = 'flex';
    }
    const resetMixBtn = document.getElementById('btn-audio-reset');
    if (resetMixBtn) {
      resetMixBtn.onclick = () => {
        Object.entries(DEFAULT_VOLS).forEach(([k, v]) => proAudio.setVolume(k, v));
        openAudioMixer();
      };
    }

    // =========================================================================
    // 3. HOOKS FOR ANIMATION-SYNCED FOLEY, SKILLS, MOBS & BOSSES
    // =========================================================================
    // 3.1 Landing sound (grounded false -> true)
    const origPlayerUpdate = h.player.update.bind(h.player);
    let wasGrounded = true;
    let prevVy = 0;
    h.player.update = function (dt) {
      if (h.cine.isLocked) return; // Khóa điều khiển trong Cinematic
      const prevG = this.grounded;
      prevVy = this.vy;
      origPlayerUpdate(dt);
      if (!prevG && this.grounded && Math.abs(prevVy) > 2.0) {
        proAudio.land(Math.abs(prevVy) / 8.5);
      }
      wasGrounded = this.grounded;
    };

    // 3.2 Draw / Sheathe sword & Use Item
    const origToggleSword = h.inv.toggleSwordEquip.bind(h.inv);
    h.inv.toggleSwordEquip = function () {
      origToggleSword();
      if (h.G?.p?.swordEquipped) proAudio.drawSword();
      else proAudio.sheatheSword();
    };
    const origUseItem = h.inv.useQuickItem.bind(h.inv);
    h.inv.useQuickItem = function (id) {
      const before = h.G?.inv?.[id] || 0;
      origUseItem(id);
      if ((h.G?.inv?.[id] || 0) < before) proAudio.useItem(id);
    };

    // 3.3 Combo variation, Skill 3-layer audio, Guard/Counter & Hurt severity
    const origLight = h.combat.lightAttack.bind(h.combat);
    h.combat.lightAttack = function () {
      if (h.cine.isLocked) return;
      const before = this.comboStep;
      origLight();
      if (this.comboStep !== before) proAudio.slash(this.comboStep || 1);
    };
    const origCastSkill = h.combat.castSwordSkill.bind(h.combat);
    h.combat.castSwordSkill = function (k) {
      if (h.cine.isLocked) return;
      const beforeCd = h.G?.skillCd?.[k] || 0;
      origCastSkill(k);
      if ((h.G?.skillCd?.[k] || 0) > beforeCd) {
        proAudio.playSkill(h.G?.p?.swordId || 's1', k);
      }
    };
    const origHurtPlayer = h.combat.hurtPlayer.bind(h.combat);
    h.combat.hurtPlayer = function (rawDmg, breakDodge = false) {
      if (h.cine.isLocked) return;
      const beforeHp = h.G?.p?.hp || 0;
      const wasGuard = h.player?.guarding && !breakDodge;
      const parryWin = wasGuard && (h.time - (h.player.guardStartedAt || 0) < 0.28);
      origHurtPlayer(rawDmg, breakDodge);
      if (parryWin) proAudio.counter();
      else if (wasGuard) proAudio.guard();
      else if ((h.G?.p?.hp || 0) < beforeHp) proAudio.playerHurt(beforeHp - h.G.p.hp);
    };

    // 3.4 Normal Monster 3D Sounds (spot, hurt, death)
    const origDmgEnemy = h.enemies.damageEnemy.bind(h.enemies);
    h.enemies.damageEnemy = function (e, dmg, stun) {
      const aliveBefore = e && e.hp > 0;
      origDmgEnemy(e, dmg, stun);
      if (aliveBefore) {
        if (e.hp <= 0) proAudio.mobSound('death', e);
        else proAudio.mobSound('hurt', e);
      }
    };

    // 3.5 Boss Voices & Custom Death Animations + Final Boss Outro Trigger
    const dyingBosses = [];
    const origBossUlt = h.bosses._triggerUltimate.bind(h.bosses);
    h.bosses._triggerUltimate = function (b, px, pz) {
      proAudio.bossVoice(b.id, b.id === 'dragon' ? 'breath' : b.id === 'bear' ? 'slam' : 'ult', b);
      return origBossUlt(b, px, pz);
    };

    const origDamageBoss = h.bosses.damageBoss.bind(h.bosses);
    h.bosses.damageBoss = function (b, dmg, stun) {
      if (!b || !b.alive) return;
      const prevPhase = b.phase;
      const prevHpRatio = b.hp / b.maxHp;
      // Chặn giết thẳng Boss Cuối để chạy Slow-Motion + Cinematic Outro (Mục 21)
      if (b.id === 'final' && b.phase >= b.maxPhases && b.hp - dmg <= 0 && !b._outroStarted) {
        b._outroStarted = true;
        b.hp = 0;
        b.alive = false;
        h.cine.playFinalBossOutro(b, () => {
          h.G.q.bossFinal = true;
          h.save.unlockAch('ach_true');
          h.online?.onGameWin();
          h.save.saveGame();
          h.triggerEnding('true_end');
        });
        return;
      }
      origDamageBoss(b, dmg, stun);
      // Boss phase transition roar
      if (b.alive && b.phase > prevPhase) {
        proAudio.bossVoice(b.id, 'phase', b);
      } else if (b.alive && prevHpRatio > 0.35 && (b.hp / b.maxHp) <= 0.35) {
        proAudio.bossVoice(b.id, 'roar', b); // Low-HP roar
      } else if (!b.alive) {
        // Custom non-final boss death animation & voice
        proAudio.bossVoice(b.id, 'death', b);
        if (b.mdl?.root) {
          b.mdl.root.visible = true;
          dyingBosses.push({ boss: b, t: 0, maxT: 1.8 });
        }
      }
    };

    // Update boss death animations (ice shatter / fire embers / dragon collapse / mythic light)
    const origBossUpdate = h.bosses.update.bind(h.bosses);
    h.bosses.update = function (dt) {
      if (!h.cine.isLocked) origBossUpdate(dt);
      for (let i = dyingBosses.length - 1; i >= 0; i--) {
        const d = dyingBosses[i];
        d.t += dt;
        const p = Math.min(1, d.t / d.maxT);
        const root = d.boss.mdl.root;
        if (d.boss.id === 'dragon' || d.boss.id === 'wyrm') {
          root.rotation.x = p * 1.1;
          root.position.y = d.boss.y - p * 0.7;
          if (Math.random() < 0.45) h.vfx?.spawnSparks(d.boss.x, d.boss.y + 1.5, d.boss.z, '#f97316', 3);
        } else if (d.boss.id === 'bear' || d.boss.id === 'pan') {
          root.rotation.z = p * 1.35;
          root.position.y = d.boss.y - p * 0.5;
        } else {
          // Ice / Mythic dissolve upward
          root.scale.setScalar(Math.max(0.01, 1 - p * 0.9));
          root.rotation.y += dt * 4;
          if (Math.random() < 0.55) h.vfx?.spawnSparks(d.boss.x, d.boss.y + 1.8, d.boss.z, d.boss.col || '#7dd3fc', 4);
        }
        if (d.t >= d.maxT) {
          root.visible = false;
          dyingBosses.splice(i, 1);
        }
      }
    };

    // Clean audio on map change
    const origChangeMap = h.changeMap;
    h.changeMap = function (mapId, tx, ty) {
      dyingBosses.length = 0;
      proAudio.onMapChange(mapId);
      origChangeMap(mapId, tx, ty);
    };

    // =========================================================================
    // 4. AAA CINEMATIC TIMELINE ENGINE (SECTIONS 19, 21, 22)
    //    - Fix lỗi camera.lookAt cần THREE.Vector3 thật (trước đó object {x,y,z} gây màn hình đen/NaN)
    //    - Hỗ trợ phát Video .mp4/.webm thật nếu đăng ký qua window.CinematicVideos.register(id, url)
    //    - Nếu chưa có file video, chạy Cutscene 3D thời gian thực bằng Three.js
    // =========================================================================
    const cineCard = document.getElementById('cine-boss-card');
    const cbcName = document.getElementById('cbc-name');
    const cbcTitle = document.getElementById('cbc-title');
    const cbcQuote = document.getElementById('cbc-quote');
    const skipBtn = document.getElementById('cine-skip-btn');
    const vignette = document.getElementById('ending-vignette');
    const videoWrap = document.getElementById('cine-video-wrap');
    const videoEl = document.getElementById('cine-video');

    // Tạo THREE.Vector3 thật từ chính instance camera để đảm bảo isVector3 === true
    function mkVec3(x, y, z) {
      return h.camera.position.clone().set(x, y, z);
    }

    // Hệ thống nạp video .mp4/.webm ngoài (tùy chọn)
    const CINE_VIDEO_MANIFEST = {
      final_intro: null,
      final_outro: null,
      true_end: null,
      bad_dark: null,
      bad_freeze: null
    };
    window.CinematicVideos = {
      manifest: CINE_VIDEO_MANIFEST,
      register(id, url) { CINE_VIDEO_MANIFEST[id] = url; },
      listMissing() { return Object.entries(CINE_VIDEO_MANIFEST).filter(([, u]) => !u).map(([k]) => k); }
    };

    h.cine.isLocked = false;
    h.cine.silenceMusic = false;
    h.cine.timeline = null;
    h.cine.timeScale = 1.0;
    h.cine._activeVideoCleanup = null;

    function showBossCard(name, title, quote = '', durMs = 3000) {
      if (!cineCard) return;
      cbcName.textContent = name;
      cbcTitle.textContent = title;
      cbcQuote.textContent = quote;
      cineCard.style.display = 'flex';
      requestAnimationFrame(() => cineCard.classList.add('show'));
      clearTimeout(h.cine._cardTO);
      h.cine._cardTO = setTimeout(() => {
        cineCard.classList.remove('show');
        setTimeout(() => { cineCard.style.display = 'none'; }, 550);
      }, durMs);
    }

    function stopVideoIfPlaying() {
      if (h.cine._activeVideoCleanup) {
        h.cine._activeVideoCleanup();
        h.cine._activeVideoCleanup = null;
      }
      if (videoEl) {
        try { videoEl.pause(); videoEl.removeAttribute('src'); videoEl.load(); } catch (_) {}
      }
      if (videoWrap) videoWrap.style.display = 'none';
    }

    function playVideoIfRegistered(id, allowSkip, onDone) {
      const url = CINE_VIDEO_MANIFEST[id];
      if (!url || !videoWrap || !videoEl) return false;
      h.cine.isLocked = true;
      h.cine.silenceMusic = true;
      document.body.classList.add('in-cinematic');
      const hud = document.getElementById('hud');
      if (hud) hud.style.display = 'none';
      if (skipBtn) skipBtn.style.display = allowSkip ? 'inline-flex' : 'none';
      videoWrap.style.display = 'flex';
      videoEl.src = url;
      videoEl.currentTime = 0;

      const finish = () => {
        stopVideoIfPlaying();
        h.cine.isLocked = false;
        h.cine.silenceMusic = false;
        document.body.classList.remove('in-cinematic');
        if (skipBtn) skipBtn.style.display = 'none';
        if (hud && h.MODE === 'play') hud.style.display = 'block';
        if (onDone) onDone();
      };
      const onEnded = () => finish();
      const onErr = () => {
        console.warn('[CinematicVideos] Lỗi phát video, chuyển sang cutscene 3D:', url);
        stopVideoIfPlaying();
        if (onDone) onDone('fallback');
      };
      videoEl.addEventListener('ended', onEnded, { once: true });
      videoEl.addEventListener('error', onErr, { once: true });
      h.cine._activeVideoCleanup = () => {
        videoEl.removeEventListener('ended', onEnded);
        videoEl.removeEventListener('error', onErr);
      };
      h.cine.timeline = { t: 0, dur: 9999, onUpdate: () => {}, onComplete: finish, isVideo: true };
      videoEl.play().catch(onErr);
      return true;
    }

    function endTimeline() {
      const tl = h.cine.timeline;
      h.cine.timeline = null;
      stopVideoIfPlaying();
      h.cine.isLocked = false;
      h.cine.silenceMusic = false;
      h.cine.timeScale = 1.0;
      document.body.classList.remove('in-cinematic');
      if (skipBtn) skipBtn.style.display = 'none';
      if (cineCard) { cineCard.classList.remove('show'); cineCard.style.display = 'none'; }
      if (h.cam) h.cam.cinematicOverride = null;
      const hud = document.getElementById('hud');
      if (hud && h.MODE === 'play') hud.style.display = 'block';
      if (tl && typeof tl.onComplete === 'function') tl.onComplete();
    }

    if (skipBtn) {
      skipBtn.onclick = () => {
        proAudio.uiClick();
        endTimeline();
      };
    }

    // 19. CINEMATIC INTRO BOSS CUỐI (3D REALTIME + TÙY CHỌN VIDEO MP4)
    const origPlayBossIntro = h.cine.playBossIntro.bind(h.cine);
    h.cine.playBossIntro = function (boss, forceReplay = false) {
      if (!boss || (!forceReplay && this.seenBosses.has(boss.id))) return;
      if (boss.id !== 'final') {
        proAudio.bossVoice(boss.id, 'roar', boss);
        return origPlayBossIntro(boss);
      }

      this.seenBosses.add(boss.id);
      const alreadyWatched = forceReplay || Boolean(localStorage.getItem(SEEN_FINAL_KEY));
      try { localStorage.setItem(SEEN_FINAL_KEY, '1'); } catch (_) {}

      const start3DIntro = () => {
        this.isLocked = true;
        this.silenceMusic = true;
        document.body.classList.add('in-cinematic');
        const hud = document.getElementById('hud');
        if (hud) hud.style.display = 'none';
        if (skipBtn) skipBtn.style.display = alreadyWatched ? 'inline-flex' : 'none';

        const bx = boss.x, by = boss.y, bz = boss.z;
        const px = h.player.x, py = h.player.y, pz = h.player.z;
        const fwdX = Math.sin(boss.yaw || 0), fwdZ = Math.cos(boss.yaw || 0);
        const fired = new Set();

        // Đặt camera ngay góc mở đầu để không giật
        h.cam.cinematicOverride = {
          pos: mkVec3(bx, by + 10, bz + 18),
          look: mkVec3(bx, by + 2.5, bz)
        };

        this.timeline = {
          t: 0,
          dur: 9.4,
          onUpdate: (t) => {
            const at = (sec, key, fn) => { if (t >= sec && !fired.has(key)) { fired.add(key); fn(); } };

            at(0.1, 'wind', () => {
              proAudio._noise(2.8, 'bandpass', 720, 340, 2.0, 0.14, 'env', null, 0, true);
              h.cam.shake(0.8, 0.08);
            });
            at(2.4, 'omen', () => {
              h.vfx?.spawnRing(bx, by + 0.2, bz, 7.5, '#38bdf8', 1.4);
              h.vfx?.spawnSparks(bx, by + 2, bz, '#bae6fd', 24);
            });
            at(6.6, 'roar', () => {
              proAudio.bossVoice('final', 'intro', boss);
              h.cam.shake(1.1, 0.36);
              h.vfx?.spawnRing(bx, by + 0.3, bz, 12, '#7dd3fc', 1.1);
              h.vfx?.spawnSparks(bx, by + 2.5, bz, '#e0f2fe', 36);
            });
            at(7.1, 'title', () => {
              proAudio._osc(95, 36, 0.8, 'sine', 0.25, 'ui', null, 0, true);
              showBossCard(
                'BĂNG VƯƠNG LÃO HẮC',
                'KẺ THỐNG TRỊ VĨNH CỬU CỦA MIỀN BĂNG GIÁ',
                '"Cây Me Giáng Sinh đã ngủ yên trong băng giá... Ngươi không thể thay đổi định mệnh!"',
                2600
              );
            });

            if (boss.mdl?.root) {
              boss.mdl.root.visible = true;
              const rise = Math.min(1, t / 3.5);
              boss.mdl.root.position.y = by - (1 - rise) * 2.2;
              boss.mdl.root.scale.setScalar(t >= 6.6 && t <= 7.8 ? 1.08 : 1.0);
            }

            let pos, look;
            if (t < 1.8) {
              const a = t * 0.38;
              pos = mkVec3(bx + Math.sin(a) * 18, by + 9.5, bz + Math.cos(a) * 18);
              look = mkVec3(bx, by + 2.5, bz);
            } else if (t < 3.4) {
              pos = mkVec3(bx + 6.5, by + 1.8, bz + 7.5);
              look = mkVec3(bx, by + 1.4, bz);
            } else if (t < 4.9) {
              pos = mkVec3(bx + fwdX * 4.8 + 1.6, by + 4.3, bz + fwdZ * 4.8 + 1.6);
              look = mkVec3(bx, by + 3.6, bz);
            } else if (t < 6.4) {
              pos = mkVec3(px - fwdX * 4.2 + 1.4, py + 2.4, pz - fwdZ * 4.2);
              look = mkVec3(bx, by + 2.8, bz);
            } else {
              const zoom = (t - 6.4) * 1.1;
              pos = mkVec3(bx + fwdX * (10.5 - zoom * 0.4), by + 3.8, bz + fwdZ * (10.5 - zoom * 0.4));
              look = mkVec3(bx, by + 3.0, bz);
            }
            h.cam.cinematicOverride = { pos, look };
          },
          onComplete: () => {
            if (boss.mdl?.root) { boss.mdl.root.position.y = by; boss.mdl.root.scale.setScalar(1); }
            proAudio.musicFade = 0.1;
            proAudio.musicFadeTarget = 1.0;
          }
        };
      };

      const playedVid = playVideoIfRegistered('final_intro', alreadyWatched, (res) => {
        if (res === 'fallback') start3DIntro();
      });
      if (!playedVid) start3DIntro();
    };

    // 21. CINEMATIC OUTRO KHI BOSS CUỐI BỊ ĐÁNH BẠI
    h.cine.playFinalBossOutro = function (boss, onDone) {
      const start3DOutro = () => {
        this.isLocked = true;
        this.silenceMusic = true;
        this.timeScale = 0.25;
        document.body.classList.add('in-cinematic');
        const hud = document.getElementById('hud');
        if (hud) hud.style.display = 'none';
        if (skipBtn) skipBtn.style.display = 'inline-flex';

        proAudio.boom(boss);
        h.cam.shake(0.8, 0.4);
        h.vfx?.spawnRing(boss.x, boss.y + 0.5, boss.z, 10, '#facc15', 1.2);

        const bx = boss.x, by = boss.y, bz = boss.z;
        const px = h.player.x, py = h.player.y, pz = h.player.z;
        const fired = new Set();

        h.cam.cinematicOverride = {
          pos: mkVec3(bx + 6.5, by + 3.4, bz + 6.5),
          look: mkVec3(bx, by + 2.4, bz)
        };

        this.timeline = {
          t: 0,
          dur: 8.6,
          onUpdate: (t) => {
            const at = (sec, key, fn) => { if (t >= sec && !fired.has(key)) { fired.add(key); fn(); } };

            at(1.1, 'normal_speed', () => {
              this.timeScale = 1.0;
              proAudio.bossVoice('final', 'death', boss);
            });
            at(2.8, 'shatter', () => {
              h.vfx?.spawnSparks(bx, by + 2.2, bz, '#bae6fd', 45);
              h.vfx?.spawnRing(bx, by + 0.4, bz, 14, '#fef08a', 1.4);
              if (boss.mdl?.root) boss.mdl.root.visible = false;
            });
            at(4.4, 'victory_pose', () => {
              proAudio.playVictoryFanfare();
              h.player?.playActionAnim?.('skill', 2.0);
              showBossCard(
                'BOSS CUỐI ĐÃ BỊ ĐÁNH BẠI',
                'KẺ THỐNG TRỊ ĐÃ SỤP ĐỔ',
                'SỐ PHẬN CỦA THẾ GIỚI ĐANG THAY ĐỔI... (+500 ❄️ • Tự động lưu tiến trình)',
                3600
              );
            });

            if (t < 2.8 && boss.mdl?.root) {
              boss.mdl.root.visible = true;
              const p = t / 2.8;
              boss.mdl.root.position.y = by + Math.sin(t * 28) * 0.08;
              boss.mdl.root.scale.setScalar(Math.max(0.1, 1 - p * 0.85));
              boss.mdl.root.rotation.y += 0.06;
              if (Math.random() < 0.5) h.vfx?.spawnSparks(bx, by + 2.0, bz, '#7dd3fc', 3);
            }

            if (t < 2.9) {
              h.cam.cinematicOverride = {
                pos: mkVec3(bx + 6.5, by + 3.4, bz + 6.5),
                look: mkVec3(bx, by + 2.4, bz)
              };
            } else if (t < 4.5) {
              h.cam.cinematicOverride = {
                pos: mkVec3((bx + px) * 0.5 + 14, by + 9.5, (bz + pz) * 0.5 + 14),
                look: mkVec3(px, py + 1.8, pz)
              };
            } else {
              const a = (t - 4.5) * 0.65;
              h.cam.cinematicOverride = {
                pos: mkVec3(px + Math.sin(a) * 6.2, py + 2.4, pz + Math.cos(a) * 6.2),
                look: mkVec3(px, py + 1.5, pz)
              };
            }
          },
          onComplete: () => {
            if (onDone) onDone();
          }
        };
      };

      const playedVid = playVideoIfRegistered('final_outro', true, (res) => {
        if (res === 'fallback') start3DOutro();
        else if (onDone) onDone();
      });
      if (!playedVid) start3DOutro();
    };

    function clearEndingVignette() {
      if (vignette) {
        vignette.style.opacity = '0';
        vignette.style.background = 'none';
      }
    }

    // 22. CINEMATIC 3D RIÊNG BIỆT CHO 3 ENDING (PHÁT CUTSCENE 3D TRƯỚC KHI HIỆN MÀN HÌNH KẾT THÚC)
    const origTriggerEnding = h.triggerEnding;
    h.triggerEnding = function (endingId) {
      const showFinalScreen = () => {
        clearEndingVignette();
        origTriggerEnding(endingId);
      };

      const start3DEndingCine = () => {
        h.cine.isLocked = true;
        h.cine.silenceMusic = true;
        document.body.classList.add('in-cinematic');
        const hud = document.getElementById('hud');
        if (hud) hud.style.display = 'none';
        if (skipBtn) skipBtn.style.display = 'inline-flex';

        if (vignette) {
          if (endingId === 'true_end') {
            vignette.style.background = 'radial-gradient(circle, rgba(250,204,21,0.06), rgba(234,179,8,0.26))';
          } else if (endingId === 'bad_dark') {
            vignette.style.background = 'radial-gradient(circle, rgba(15,23,42,0.2), rgba(2,6,23,0.9))';
          } else {
            vignette.style.background = 'radial-gradient(circle, rgba(186,230,253,0.12), rgba(127,29,29,0.62))';
          }
          vignette.style.opacity = '1';
        }

        proAudio.playEndingMusic(endingId);
        const px = h.player?.x || 0, py = h.player?.y || 0, pz = h.player?.z || 0;
        const meta = {
          true_end:   ['TRUE ENDING', 'ÁNH SÁNG CÂY ME GIÁNG SINH TRỞ LẠI', 'Mùa đông tan biến, tiếng chuông Giáng Sinh ngân vang khắp Làng Metịnh...'],
          bad_dark:   ['BAD ENDING 1', 'GIAO ƯỚC BĂNG GIÁ', 'Bóng tối và băng tuyết vĩnh cửu bao trùm thung lũng...'],
          bad_freeze: ['BAD ENDING 2', 'GỤC NGÃ GIỮA BÃO TUYẾT', 'Ngọn lửa sinh mệnh tắt lịm trước khi kịp chạm tới Cây Me Cổ...']
        }[endingId] || ['ENDING', 'KẾT THÚC', ''];

        showBossCard(meta[0], meta[1], meta[2], 4200);

        h.cine.timeline = {
          t: 0,
          dur: 4.8,
          onUpdate: (t) => {
            if (endingId === 'true_end') {
              // Camera bay vòng lên cao đầy hào hùng quanh nhân vật
              const a = t * 0.55;
              if (Math.random() < 0.35) h.vfx?.spawnSparks(px, py + 2.2, pz, '#facc15', 3);
              h.cam.cinematicOverride = {
                pos: mkVec3(px + Math.sin(a) * (6 + t * 0.8), py + 2.4 + t * 0.7, pz + Math.cos(a) * (6 + t * 0.8)),
                look: mkVec3(px, py + 1.8, pz)
              };
            } else if (endingId === 'bad_dark') {
              // Camera lùi dần u ám
              h.cam.cinematicOverride = {
                pos: mkVec3(px + 3, py + 3.2 + t * 0.4, pz + 5 + t * 2.2),
                look: mkVec3(px, py + 1.2, pz)
              };
            } else {
              // Camera từ trên cao nhìn xuống nhân vật giữa bão tuyết
              h.cam.cinematicOverride = {
                pos: mkVec3(px + Math.sin(t * 0.3) * 4, py + 6.5 + t * 0.9, pz + 4.5),
                look: mkVec3(px, py + 0.8, pz)
              };
            }
          },
          onComplete: showFinalScreen
        };
      };

      const playedVid = playVideoIfRegistered(endingId, true, (res) => {
        if (res === 'fallback') start3DEndingCine();
        else showFinalScreen();
      });
      if (!playedVid) start3DEndingCine();
    };

    // Reset vignette khi quay về menu, tiếp tục sau khi thắng, hồi sinh hoặc chơi mới
    const origRetMenu = window.GameUI.returnToMenu.bind(window.GameUI);
    window.GameUI.returnToMenu = function () {
      clearEndingVignette();
      stopVideoIfPlaying();
      proAudio.stopAmbience();
      origRetMenu();
    };

    if (typeof window.GameUI.continueAfterWin === 'function') {
      const origContWin = window.GameUI.continueAfterWin.bind(window.GameUI);
      window.GameUI.continueAfterWin = function () {
        clearEndingVignette();
        stopVideoIfPlaying();
        origContWin();
      };
    }

    if (typeof window.GameUI.respawn === 'function') {
      const origRespawn = window.GameUI.respawn.bind(window.GameUI);
      window.GameUI.respawn = function () {
        clearEndingVignette();
        stopVideoIfPlaying();
        origRespawn();
      };
    }

    if (typeof window.GameUI.startNewGame === 'function') {
      const origStartNew = window.GameUI.startNewGame.bind(window.GameUI);
      window.GameUI.startNewGame = function () {
        clearEndingVignette();
        stopVideoIfPlaying();
        origStartNew();
      };
    }

    if (typeof window.GameUI.continueGame === 'function') {
      const origContGame = window.GameUI.continueGame.bind(window.GameUI);
      window.GameUI.continueGame = function () {
        clearEndingVignette();
        stopVideoIfPlaying();
        origContGame();
      };
    }

    if (typeof h.startNewGameNow === 'function') {
      const origStartNow = h.startNewGameNow.bind(h);
      h.startNewGameNow = function () {
        clearEndingVignette();
        stopVideoIfPlaying();
        origStartNow();
      };
    }

    // Hàm xem thử nhanh Intro / Outro / 3 Ending ngay trong game
    window.GameUI.previewCinematic = function (type) {
      h.ui.closeModals();
      if (!h.G) {
        h.startNewGameNow();
      }
      if (type === 'intro' || type === 'outro') {
        if (h.G.map !== 'hill') h.changeMap('hill', 22, 20);
        setTimeout(() => {
          const boss = h.bosses.list.find(b => b.id === 'final') || h.bosses.list[0];
          if (!boss) return;
          if (type === 'intro') h.cine.playBossIntro(boss, true);
          else h.cine.playFinalBossOutro(boss, () => {
            if (boss.mdl?.root) { boss.mdl.root.visible = true; boss.mdl.root.scale.setScalar(1); }
          });
        }, 250);
      } else {
        h.triggerEnding(type);
      }
    };

    // Update Cinematic Timeline each frame
    const origCineUpdate = h.cine.update.bind(h.cine);
    h.cine.update = function (dt) {
      origCineUpdate(dt);
      if (this.timeline && !this.timeline.isVideo) {
        this.timeline.t += dt * (this.timeScale || 1.0);
        this.timeline.onUpdate(this.timeline.t);
        if (this.timeline.t >= this.timeline.dur) endTimeline();
      }
    };

    // =========================================================================
    // 5. GIỮ CẬP NHẬT PHÍM Z / X / C (CHIÊU) & Q (LƯỚT)
    // =========================================================================
    [
      ['#slot-z .k', 'Z'], ['#slot-x .k', 'X'], ['#slot-c .k', 'C'], ['#slot-q .k', 'Q'], ['#cd-q', 'Lướt'],
      ['#mc-sk1 .sub', 'Z'], ['#mc-sk2 .sub', 'X'], ['#mc-sk3 .sub', 'C'], ['#mc-dodge .sub', 'Lướt']
    ].forEach(([sel, txt]) => { const el = document.querySelector(sel); if (el) el.textContent = txt; });

    window.addEventListener('keydown', function (e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (h.cine.isLocked) {
        if (e.code === 'Escape' && skipBtn && skipBtn.style.display !== 'none') endTimeline();
        return;
      }
      if (h.MODE !== 'play') return;
      if (e.code === 'KeyQ') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) h.player.dodge(); }
      else if (e.code === 'KeyZ') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) h.combat.castSwordSkill('z'); }
      else if (e.code === 'KeyX') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) h.combat.castSwordSkill('x'); }
      else if (e.code === 'KeyC') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) h.combat.castSwordSkill('c'); }
    }, true);


    // =========================================================================
    // 6. MOBILE FIX: FULLSCREEN + MULTI-TOUCH NÚT 1, 2, 3, 4 & NÚT CHỨC NĂNG
    // =========================================================================
    window.GameUI.toggleFullscreen = function () {
      const el = document.documentElement;
      const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
      try {
        if (!isFs) {
          if (el.requestFullscreen) el.requestFullscreen();
          else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
        } else {
          if (document.exitFullscreen) document.exitFullscreen();
          else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        }
      } catch (err) {
        h.ui?.showToast('⚠️ Trình duyệt không hỗ trợ toàn màn hình');
      }
    };

    function syncFullscreenBtns() {
      const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
      const bHud = document.getElementById('btn-fs-hud');
      const bMenu = document.getElementById('btn-fs-menu');
      if (bHud) bHud.textContent = isFs ? '🗗' : '⛶';
      if (bMenu) bMenu.textContent = isFs ? '🗗 Thoát Full' : '⛶ Toàn Màn Hình';
    }
    document.addEventListener('fullscreenchange', syncFullscreenBtns);
    document.addEventListener('webkitfullscreenchange', syncFullscreenBtns);

    // Multi-touch cho nút 1, 2, 3, 4: bấm được ngay cả khi đang giữ joystick
    [
      ['slot-1', () => window.GameUI.toggleSword()],
      ['slot-2', () => window.GameUI.useItem('tea')],
      ['slot-3', () => window.GameUI.useItem('cookie')],
      ['slot-4', () => window.GameUI.useItem('candy')]
    ].forEach(([id, action]) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('touchstart', (e) => {
        e.preventDefault();
        e.stopPropagation();
        action();
      }, { passive: false });
    });

    // Khi bật chế độ chỉnh nút Mobile, đưa #mobile-controls lên trên HUD để kéo thả thoải mái
    if (typeof window.GameUI.toggleMobileEdit === 'function') {
      const origToggleEdit = window.GameUI.toggleMobileEdit.bind(window.GameUI);
      window.GameUI.toggleMobileEdit = function (force) {
        origToggleEdit(force);
        const mc = document.getElementById('mobile-controls');
        if (mc) {
          const isEditing = !!document.querySelector('.m-ctrl.editing');
          mc.style.zIndex = isEditing ? '34' : '26';
        }
      };
    }

    console.log('[Metinh3D] Cinematic Audio & Boss Intro/Outro/Ending System loaded ✅');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootUpgrade);
  else bootUpgrade();
})();