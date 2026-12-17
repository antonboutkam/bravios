import { assetURL } from './paths.mjs';
import { isPinball } from './pinball.mjs?v=soundpack-1';

const clips = {
  coin: ['speler/munt_01', 'speler/munt_02', 'speler/munt_03'],
  gem: ['speler/edelsteen'],
  key: ['speler/sleutel'],
  jump: ['speler/sprong'],
  doublejump: ['speler/dubbele_sprong'],
  land: ['speler/landing'],
  hurt: ['speler/speler_geraakt'],
  dead: ['speler/speler_af'],
  menu: ['speler/menu_selecteer'],
  checkpoint: ['jingles/checkpoint'],
  win: ['jingles/level_klaar'],
  gameover: ['jingles/game_over'],
  ghostattack: ['monsters/spook_aanval'],
  ghosthit: ['monsters/spook_geraakt'],
  ghostdefeat: ['monsters/spook_verslagen'],
  slimeattack: ['monsters/slijm_aanval'],
  slimehit: ['monsters/slijm_geraakt'],
  slimedefeat: ['monsters/slijm_verslagen'],
  knightattack: ['monsters/ridder_aanval'],
  knighthit: ['monsters/ridder_geraakt'],
  knightdefeat: ['monsters/ridder_verslagen'],
  haunteddoor: ['werelden/spookhuis_deur'],
  castlegate: ['werelden/kasteel_hek'],
  dive: ['werelden/onderwater_duik'],
  swim: ['werelden/onderwater_bubbels'],
  spring: ['werelden/gekke_wereld_veer'],
  reverse: ['werelden/zwaartekracht_draait'],
  gravityreset: ['werelden/zwaartekracht_terug'],
  pinballlaunch: ['pinball/pinball_lancering'],
  pinballbump: ['pinball/pinball_bumper_01', 'pinball/pinball_bumper_02'],
  pinballshift: ['pinball/pinball_wereld_schuift'],
  pinballdead: ['pinball/pinball_verlies'],
};
const music = {
  haunted: 'spookhuis',
  underwater: 'onderwater',
  castle: 'kasteel',
  crazy: 'gekke_wereld',
  reverse: 'ondersteboven',
  pinball: 'pinball_wereld',
};
const clipPath = name => `assets/sounds/${name}.wav`;
const musicPath = name => `assets/music/${name}.ogg`;
export const audioAssets = [...Object.values(clips).flat().map(clipPath), ...Object.values(music).map(musicPath)];

export function worldMusic(game) {
  if (!game) return null;
  if (game.reversed || (game.wonderland?.gravity || 'down') !== 'down') return 'reverse';
  if (isPinball(game.player)) return 'pinball';
  if (game.theme === 'underwater' || game.theme === 'underwater-night') return 'underwater';
  if (game.theme === 'haunted' || game.theme === 'castle') return game.theme;
  if (game.sceneLevel?.background || game.wonderland) return 'crazy';
  return null;
}

const volumes = { land: .55, swim: .48, ghostattack: .7, pinballshift: .33 };
const intervals = { land: .085, swim: .45, ghostattack: .65, slimeattack: .45, pinballbump: .09, pinballshift: .22 };
const melodies = {
  coin: [880, 1320],
  jump: [280, 440],
  spring: [320, 660, 880],
  parachute: [330, 550, 770],
  stomp: [160, 100],
  break: [120, 80],
  powerup: [440, 550, 660, 880],
  star: [660, 880, 1100, 1320],
  rainbow: [523, 659, 784, 1046, 1318, 1568],
  rainbowfart: [130, 165, 220, 330, 523, 784],
  bell: [1568, 2093, 1568],
  pipe: [440, 330, 220],
  catinstinct: [740, 988],
  catrescue: [440, 880],
  rainbowrescue: [659, 1046],
  bubbleshoot: [420, 650],
  rift: [220, 440, 880, 1320],
  rocketintro: [523, 659, 784, 1046],
  rockettick: [660],
  rocketlaunch: [110, 220, 440, 880],
  rocketdetach: [880, 660],
  reverse: [880, 740, 659, 440, 523, 784],
  bubblecatch: [550, 880, 1100],
  shoot: [240, 130],
  freeze: [1200, 900, 1500],
  hammer: [180, 260],
  explode: [90, 65, 45],
  respawn: [440, 660],
  cave: [440, 330, 220],
  key: [880, 1100, 1320],
  unlock: [330, 660, 990],
  rockland: [110, 75],
  helpergift: [523, 659, 784, 1046],
  helmet: [330, 440, 660],
  mount: [330, 490],
  dismount: [490, 330],
  robotjump: [100, 160],
  tongue: [220, 180],
  hurt: [190, 140],
  dead: [330, 280, 220, 140],
  win: [523, 659, 784, 1046],
};

export class GameAudio {
  constructor() {
    this.enabled = false;
    this.buffers = new Map();
    this.variants = new Map();
    this.lastCue = new Map();
    this.effects = new Set();
    this.generation = 0;
    this.track = null;
    this.musicActive = false;
    this.musicOffset = 0;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (enabled) this.unlock();
    else {
      this.stopMusic();
      this.clearEffects();
    }
  }

  unlock() {
    if (!this.enabled) return;
    try {
      if (!this.context) {
        const AudioContext = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!AudioContext) return;
        this.context = new AudioContext();
        this.effectsGain = this.context.createGain();
        this.effectsGain.gain.value = .42;
        this.effectsGain.connect(this.context.destination);
        this.musicGain = this.context.createGain();
        this.musicGain.gain.value = .24;
        this.musicGain.connect(this.context.destination);
        this.load(clipPath(clips.menu[0])).then(() => {
          for (const names of Object.values(clips)) {
            for (const name of names) this.load(clipPath(name));
          }
        });
      }
      this.context.resume().then(() => this.startMusic()).catch(() => {});
    } catch { /* Sound is optional. */ }
  }

  load(path) {
    if (!this.buffers.has(path)) {
      const buffer = fetch(assetURL(path)).then(response => {
        if (!response.ok) throw new Error('Audio kon niet worden geladen.');
        return response.arrayBuffer();
      }).then(bytes => this.context.decodeAudioData(bytes)).catch(() => null);
      this.buffers.set(path, buffer);
    }
    return this.buffers.get(path);
  }

  play(event) {
    if (!this.enabled || !this.context || typeof event !== 'string') return;
    const names = Object.hasOwn(clips, event) ? clips[event] : null;
    const notes = Object.hasOwn(melodies, event) ? melodies[event] : null;
    if (!names && !notes) return;
    const now = performance.now();
    if (now - (this.lastCue.get(event) ?? -Infinity) < (intervals[event] || 0) * 1000) return;
    this.lastCue.set(event, now);
    if (!names) return this.tone(notes);

    const index = this.variants.get(event) || 0;
    this.variants.set(event, (index + 1) % names.length);
    const generation = this.generation;
    const maxDelay = event === 'menu' ? 1000 : 350;
    this.load(clipPath(names[index])).then(buffer => {
      if (!this.enabled || generation !== this.generation || performance.now() - now > maxDelay) return;
      if (!buffer) { if (notes) this.tone(notes); return; }
      const source = this.context.createBufferSource();
      source.buffer = buffer;
      const gain = this.context.createGain();
      gain.gain.value = volumes[event] ?? 1;
      this.connectEffect(source, gain);
      source.start();
    });
  }

  tone(notes) {
    notes.forEach((hz, index) => {
      const at = this.context.currentTime + index * .09;
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(hz, at);
      gain.gain.setValueAtTime(.0001, at);
      gain.gain.exponentialRampToValueAtTime(.2, at + .01);
      gain.gain.exponentialRampToValueAtTime(.0001, at + .13);
      this.connectEffect(oscillator, gain);
      oscillator.start(at);
      oscillator.stop(at + .15);
    });
  }

  connectEffect(source, gain) {
    source.connect(gain);
    gain.connect(this.effectsGain);
    this.effects.add(source);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      this.effects.delete(source);
    };
  }

  clearEffects() {
    this.generation++;
    this.lastCue.clear();
    for (const source of this.effects) source.stop();
    this.effects.clear();
  }

  setMusic(track, active) {
    if (track === this.track && active === this.musicActive) return;
    this.stopMusic();
    if (track !== this.track) {
      if (this.track) this.buffers.delete(musicPath(music[this.track]));
      this.musicOffset = 0;
    }
    this.track = track;
    this.musicActive = active;
    this.startMusic();
  }

  startMusic() {
    if (!this.enabled || !this.musicActive || !this.track || this.musicSource || this.context?.state !== 'running') return;
    const track = this.track;
    this.load(musicPath(music[track])).then(buffer => {
      if (!buffer || !this.enabled || !this.musicActive || this.track !== track || this.musicSource ||
          this.context.state !== 'running') return;
      const source = this.context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(this.musicGain);
      this.musicSource = source;
      this.musicStarted = this.context.currentTime;
      source.start(this.musicStarted, this.musicOffset % buffer.duration);
    });
  }

  stopMusic() {
    if (!this.musicSource) return;
    this.musicOffset += this.context.currentTime - this.musicStarted;
    this.musicSource.stop();
    this.musicSource.disconnect();
    this.musicSource = null;
  }
}
