import { TILE, createGame, collectCoin, hurt, stepGame } from '../../engine.mjs?v=ravis-world-1';
import { fitPinball, stepPinballTilt } from '../../pinball.mjs?v=soundpack-1';
import { resetPlayerVitals } from '../../player-vitals.mjs';
import { raviArena } from './fields.mjs';

const BALL_PHASE_SECONDS = 5;
const across = (a, b) => a.x + a.w > b.x && a.x < b.x + b.w;
const overlap = (a, b) => across(a, b) && a.y + a.h > b.y && a.y < b.y + b.h;
const modePlayers = game => game.players || [game.player];

export function padGreen(pad, time) {
  return pad.phase === null || (pad.phase + Math.floor((time + 1e-8) / BALL_PHASE_SECONDS)) % 4 !== 0;
}
export function padWarning(pad, time) {
  return padGreen(pad, time) && !padGreen(pad, time + .75);
}

function positionArm(arm, time) {
  const { pole, high } = arm;
  const angle = time * pole.direction * (1.42 + (pole.phase % .4)) + pole.phase + (high ? Math.PI : 0);
  const reach = Math.cos(angle) * (high ? 83 : 104);
  arm.previousX = arm.x;
  arm.end = pole.x + reach;
  arm.x = Math.min(pole.x, arm.end) - 3;
  arm.w = Math.abs(reach) + 6;
  // Move a standing player with the arm's centre, including when it turns edge-on.
  const center = (pole.x + arm.end) / 2;
  arm.dx = center - (arm.center ?? center);
  arm.center = center;
  arm.front = Math.sin(angle) > 0;
  arm.previousX ??= arm.x;
}

function positionLasers(game, time) {
  const { emitters, beams } = game.ravi;
  emitters.forEach((emitter, index) => {
    const { left, right, y, phase } = emitter;
    const t = (1 + Math.sin(time * (1.42 + index * .08) + phase)) / 2;
    const x = left + 5 + (right - left - 10) * t;
    const column = Math.floor(x / TILE);
    let row = Math.ceil(y / TILE);
    while (row < game.tiles.length && !game.tiles[row][column]) row++;
    Object.assign(beams[index], { x: x - 3, y, w: 6, h: row * TILE - y });
  });
}

export function createRaviGame(id, roster) {
  const arena = raviArena(id), game = createGame(arena.level);
  const spawn = { ...game.player };
  const players = roster.map(({ character, appearance }, index) => {
    const player = { ...spawn, character, appearance, x: spawn.x + index * 29,
      trail: [], fartTrail: [], raviPoints: 0, raviStatus: 'playing', lastJump: false, lastMount: false };
    fitPinball(player);
    player.raviStart = player.y + player.h;
    player.safeSpot = { x: player.x, y: player.y };
    resetPlayerVitals(player);
    return player;
  });
  game.player = players[0];
  if (players.length === 2) game.players = players;
  const { pads = [], poles = [], emitters = [], seconds, down } = arena;
  const arms = poles.flatMap(pole => [false, true].map(high => {
    const y = pole.y - (high ? 39 : 12);
    const arm = { pole, high, y, previousY: y, dy: 0, h: high ? 17 : 8, oneWay: true };
    positionArm(arm, 0);
    return arm;
  }));
  game.extraPlatforms = [...pads, ...arms];
  game.rules = { crouch: !!poles.length };
  game.ravi = { id, pads, poles, arms, emitters, beams: emitters.map(() => ({})), seconds, down };
  if (seconds) {
    game.tiles[game.finish.y][game.finish.x] = 0;
    game.finish = { x: -100, y: -100 };
  }
  positionLasers(game, 0);
  return game;
}

function touchPad(game, player, before) {
  const feet = player.y + player.h;
  const center = player.x + player.w / 2;
  const candidates = game.ravi.pads.filter(body => across(player, body) &&
    (Math.abs(feet - body.y) < .1 || Math.abs(feet - body.y - body.h) < .1 && center >= body.x - 1 && center <= body.x + body.w + 1));
  const pad = candidates.reduce((nearest, body) =>
    !nearest || Math.abs(center - body.x - body.w / 2) < Math.abs(center - nearest.x - nearest.w / 2) ? body : nearest, null);
  if (!pad || !player.grounded || before.pad === pad && before.grounded && !game.events.includes('jump')) {
    player.raviPad = pad;
    return;
  }
  player.raviPad = pad;
  player.y = pad.y - player.h;
  if (padGreen(pad, game.time)) {
    collectCoin(game);
    player.raviPoints++;
  } else {
    hurt(game, false, { ignoreGrace: true });
    if (game.events.includes('hurt')) player.grounded = false;
  }
}

function hitArm(player, before, arm) {
  if (!overlap(player, arm)) return false;
  // A player on top stays supported while the projection changes. Side and
  // underside collisions can knock out a standing or jumping player.
  return !(before.grounded && Math.abs(before.feet - arm.y) < .1);
}

export function stepRaviGame(game, inputs, dt = 1 / 120) {
  if (game.state !== 'playing') return;
  const { ravi } = game, players = modePlayers(game), events = [];
  const time = game.time + dt;
  for (const arm of ravi.arms) positionArm(arm, time);
  positionLasers(game, time);
  if (players.length > 1 && stepPinballTilt(game, inputs, dt)) events.push('pinballshift');
  let advanceWorld = true;
  for (const [index, player] of players.entries()) {
    if (player.raviStatus !== 'playing') continue;
    game.player = player;
    game.lastJump = player.lastJump;
    game.lastMount = player.lastMount;
    const before = { feet: player.y + player.h, grounded: player.grounded, pad: player.raviPad };
    stepGame(game, inputs[index], dt, advanceWorld);
    advanceWorld = false;
    player.lastJump = game.lastJump;
    player.lastMount = game.lastMount;
    if (game.state === 'playing') {
      if (ravi.pads.length) touchPad(game, player, before);
      if (ravi.arms.some(arm => hitArm(player, before, arm))) hurt(game, true);
      if (ravi.beams.some(beam => overlap(player, beam))) hurt(game);
    }
    if (ravi.arms.length) {
      const displacement = (player.y + player.h - player.raviStart) * (ravi.down ? 1 : -1);
      player.raviPoints = Math.max(player.raviPoints, Math.floor(displacement / TILE));
    }
    if (ravi.emitters.length) player.raviPoints = Math.max(player.raviPoints, Math.floor(player.x / TILE) - game.start.x);
    if (ravi.seconds) player.raviPoints = player.coins;
    if (game.state === 'dead') player.raviStatus = 'out';
    if (game.state === 'won' && (ravi.id !== 1 || player.raviPoints > 0)) player.raviStatus = 'finished';
    events.push(...game.events.filter(event => event !== 'win'));
    game.state = 'playing';
  }
  if (ravi.seconds && game.time >= ravi.seconds - 1e-8) {
    for (const player of players) if (player.raviStatus === 'playing') player.raviStatus = 'finished';
  }
  game.player = players[0];
  if (players.every(player => player.raviStatus !== 'playing')) {
    const completed = ravi.seconds ? game.coins > 0 : players.some(player => player.raviStatus === 'finished');
    game.state = completed ? 'won' : 'dead';
    if (completed) events.push('win');
  }
  game.events = events;
}
