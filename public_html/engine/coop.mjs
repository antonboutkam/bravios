import { resetPlayerVitals, ensurePlayerVitals } from './player-vitals.mjs';
import { respawnCharacterCallbacks } from './characters/callbacks.mjs';
import { isPinball, fitPinball, stepPinballTilt } from './pinball.mjs?v=soundpack-1';
import { DEFAULT_CHARACTER, nextCharacter, CHARACTER_PROFILES } from './characters/roster.mjs';
import { TILE, createGame, stepGame, clone } from './engine.mjs?v=soundpack-1';

function prepareCoopPlayer(player, character) {
  player.character = character;
  fitPinball(player);
  resetPlayerVitals(player);
  player.respawn = 0; player.lastJump = false; player.lastMount = false;
  player.spawn = { x: player.x, y: player.y };
  player.safeSpot = { ...player.spawn }; player.trail = []; player.fartTrail = [];
}

export function createCoopGame(level, hostCharacter = DEFAULT_CHARACTER) {
  if (!Object.hasOwn(CHARACTER_PROFILES, hostCharacter)) hostCharacter = DEFAULT_CHARACTER;
  const game = createGame(level);
  game.spawnPlayer = { ...game.player };
  game.players = [game.player, { ...game.player }];
  const candidate = { ...game.player, x: game.player.x + 26 };
  let clear = candidate.x + candidate.w <= game.width * TILE;
  for (let y = Math.floor(candidate.y / TILE); y <= Math.floor((candidate.y + candidate.h - .01) / TILE); y++) {
    for (let x = Math.floor(candidate.x / TILE); x <= Math.floor((candidate.x + candidate.w - .01) / TILE); x++) {
      if (![0, 4, 9, 10, 14, 15, 16, 19, 30, 31, 41, 42, 43, 44, 45].includes(level.tiles[y]?.[x])) clear = false;
    }
  }
  if (clear) game.players[1].x = candidate.x;
  game.players.forEach((player, index) => prepareCoopPlayer(player, index ? nextCharacter(hostCharacter) : hostCharacter));
  game.player = game.players[0];
  return game;
}

export function createGetHimGame(level, roster) {
  const game = createGame(level);
  game.spawnPlayer = { ...game.player };
  game.challenge = null;
  game.getHim = { winner: null, countdown: 2 };
  // These lanes fit the clear opening of the fields from Het eerste spel.
  game.players = roster.map(({ character, appearance }, index) => {
    const player = { ...game.spawnPlayer, x: game.spawnPlayer.x + index * 28, appearance, stompGrace: 0 };
    prepareCoopPlayer(player, character);
    return player;
  });
  game.player = game.players[0];
  return game;
}

function respawnCoopPlayer(game, player) {
  const body = isPinball(player) ? { w: 24, h: 24 } : {};
  Object.assign(player, game.spawnPlayer, player.spawn, body, {
    coins: player.coins, safeSpot: { ...player.spawn }, trail: [], fartTrail: [],
    invincible: 2, respawn: 0, lastJump: false, lastMount: false
  });
  fitPinball(player);
  resetPlayerVitals(player);
  respawnCharacterCallbacks(player, !!game.getHim || game.challenge?.kind === 'coin-race');
}

function stompRacePlayer(attacker, target, beforeAttacker, beforeTarget) {
  if (!beforeAttacker || !beforeTarget || attacker.respawn || target.respawn || attacker.mounted ||
      attacker.rocketStage || target.rocketStage || target.stompGrace > 0 || attacker.vy <= 0) return false;
  const previousGap = beforeTarget.y - (beforeAttacker.y + beforeAttacker.h);
  const gap = target.y - (attacker.y + attacker.h);
  if (previousGap < 0 || gap > 0 || previousGap === gap) return false;
  if (Math.abs(attacker.x - beforeAttacker.x) > TILE || Math.abs(attacker.y - beforeAttacker.y) > TILE ||
      Math.abs(target.x - beforeTarget.x) > TILE || Math.abs(target.y - beforeTarget.y) > TILE) return false;
  const t = previousGap / (previousGap - gap);
  const ax = beforeAttacker.x + t * (attacker.x - beforeAttacker.x);
  const tx = beforeTarget.x + t * (target.x - beforeTarget.x);
  if (ax + attacker.w <= tx || tx + target.w <= ax) return false;
  attacker.y = target.y - attacker.h;
  Object.assign(attacker, { vy: -330, grounded: false, parachute: false, fallDistance: 0, jumpCut: false, coyote: 0 });
  Object.assign(target, { respawn: .45, vx: 0, vy: 0, mounted: null, vineId: null });
  return true;
}

export function stepCoopGame(game, inputs, dt = 1 / 120) {
  if (game.state !== 'playing') return;
  const race = game.getHim;
  if (race?.countdown > 0) {
    race.countdown = Math.max(0, race.countdown - dt);
    game.events = [];
    return;
  }
  const before = race && game.players.map(p => p.respawn ? null : { x: p.x, y: p.y, h: p.h });
  const events = [];
  if (stepPinballTilt(game, inputs, dt)) events.push('pinballshift');
  for (let index = 0; index < game.players.length && game.state === 'playing'; index++) {
    const p = game.players[index], wasRespawning = p.respawn > 0;
    if (p.departed) continue;
    if (race) p.stompGrace = Math.max(0, p.stompGrace - dt);
    game.player = p; game.lastJump = p.lastJump; game.lastMount = p.lastMount;
    stepGame(game, inputs[index] || {}, dt, index === 0);
    p.lastJump = game.lastJump; p.lastMount = game.lastMount;
    events.push(...game.events);
    if (game.state === 'dead') {
      p.vineId = null; p.vineGrip = 0; p.vineCooldown = .35; p.mounted = null; p.respawn = 1.5; p.vx = 0; p.vy = 0;
      game.state = 'playing';
    } else if (wasRespawning && p.respawn === 0) {
      respawnCoopPlayer(game, p);
      if (race) p.stompGrace = 1;
      events.push('respawn');
    } else if (race && game.state === 'won') race.winner = index;
  }
  if (race && game.state === 'playing') {
    const [host, ...opponents] = game.players;
    for (const [index, guest] of opponents.entries()) {
      if (stompRacePlayer(host, guest, before[0], before[index + 1]) ||
          stompRacePlayer(guest, host, before[index + 1], before[0])) events.push('stomp');
    }
  }
  game.player = game.players[0]; game.events = events;
}
export function packCoopGame(game) {
  const { player, random, players, ...world } = game;
  return clone({ ...world, players: players.map(p => ({ ...p, mounted: p.mounted ? game.dinos.indexOf(p.mounted) : -1 })) });
}
export function unpackCoopGame(snapshot, index = 1) {
  const game = clone(snapshot);
  game.random = Math.random;
  game.players.forEach(p => { ensurePlayerVitals(p); p.mounted = game.dinos[p.mounted] || null; });
  game.player = game.players[index];
  return game;
}

export function remoteControls(packet = {}, previousTaps = {}) {
  const controls = {};
  for (const key of ['left', 'right', 'jump', 'run', 'fire', 'mount', 'pipe', 'special']) controls[key] = packet[key] === true;
  for (const action of ['jump', 'fire', 'mount', 'pipe', 'special']) {
    const count = packet.taps?.[action] || 0;
    if (count !== (previousTaps[action] || 0)) controls[action] = true;
    previousTaps[action] = count;
  }
  return controls;
}
