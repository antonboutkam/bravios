import { structureSolidTile } from '../structures/runtime.mjs';

const TILE = 32;
const powers = new Set(['bean', 'syrup', 'dash', 'boost', 'glide', 'cloud']);
const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function freeSpace(game, body) {
  if (body.x < 0 || body.y < 0 || body.x + body.w > game.width * TILE || body.y + body.h > game.tiles.length * TILE) return false;
  for (let y = Math.floor(body.y / TILE); y <= Math.floor((body.y + body.h - .01) / TILE); y++) {
    for (let x = Math.floor(body.x / TILE); x <= Math.floor((body.x + body.w - .01) / TILE); x++) {
      const tile = game.tiles[y][x];
      if (tile !== 0 && tile !== 10) return false;
    }
  }
  return ![...(game.movingWalls || []), ...(game.belts || []), ...(game.donuts || [])].some(other => overlaps(body, other));
}

// Prepare first: a callback that fails validation must leave the world intact.
export function prepareSuperpower(game, player, kind) {
  if (!powers.has(kind) || player.respawn > 0 || player.health <= 0 || player.rocketStage) return null;
  const facing = player.facing < 0 ? -1 : 1;
  if (kind === 'dash' || kind === 'boost' || kind === 'glide') {
    return () => {
      player.motionPower = { kind, facing, remaining: kind === 'glide' ? 1 : .2, pending: kind === 'dash' && !player.grounded ? 1 : 0 };
      if (kind === 'boost') {
        player.vy = Math.max(-820, Math.min(-400, player.vy - 200));
        Object.assign(player, { grounded: false, coyote: 0, buffer: 0, jumpCut: false });
      }
    };
  }
  const owner = game.players ? game.players.indexOf(player) : 0;
  let x = player.x + (player.w - TILE) / 2;
  let y = player.y + player.h;
  let w = TILE, h = 8;
  if (kind === 'bean') {
    w = h = 12;
    x = player.x + (player.w - w) / 2;
    y = player.y + (player.h - h) / 2;
  } else if (kind === 'cloud') {
    if (player.grounded) { x += facing * TILE; y -= TILE; }
    if (!freeSpace(game, { x, y, w, h })) return null;
  } else {
    w = 2 * TILE;
    x = facing > 0 ? player.x + player.w : player.x - w;
    const column = Math.floor((x + w / 2) / TILE);
    const row = Math.ceil(y / TILE - .01);
    const floor = [row, row + 1, row + 2].find(r => structureSolidTile(game.tiles[r]?.[column]));
    if (floor === undefined) return null;
    y = floor * TILE - h;
    if (!freeSpace(game, { x, y, w, h })) return null;
  }
  return () => {
    game.powerObjects = (game.powerObjects || []).filter(effect => effect.owner !== owner);
    game.powerObjects.push({ kind, owner, x, y, w, h, facing, distance: 0, bounced: false, until: game.time + 2 });
  };
}

export function stepPowerObjects(game, dt, canOccupy, hitEnemy) {
  if (!game.powerObjects?.length) return;
  game.powerObjects = game.powerObjects.filter(effect => {
    if (effect.until <= game.time + 1e-8) return false;
    if (effect.kind !== 'bean') return true;
    const distance = Math.min(300 * dt, 6 * TILE - effect.distance);
    effect.distance += distance;
    const next = { ...effect, x: effect.x + effect.facing * distance };
    if (canOccupy(game, next)) effect.x = next.x;
    else if (effect.bounced) return false;
    else { effect.bounced = true; effect.facing *= -1; }
    const target = game.enemies.find(enemy => enemy.alive && !enemy.boss && !enemy.bubbled && overlaps(enemy, effect));
    if (target) { hitEnemy(game, target); return false; }
    return effect.distance < 6 * TILE;
  });
}

export function inSyrup(game, enemy) {
  return !enemy.boss && game.powerObjects?.some(effect => effect.kind === 'syrup' && overlaps(effect, enemy));
}

export function landOnCloud(game, player, previousBottom) {
  if (player.vy < 0) return false;
  for (const effect of game.powerObjects || []) {
    if (effect.kind !== 'cloud' || previousBottom > effect.y + .1 || player.y + player.h < effect.y ||
        player.x >= effect.x + effect.w || player.x + player.w <= effect.x) continue;
    player.y = effect.y - player.h;
    player.vy = 0;
    player.grounded = true;
    return true;
  }
  return false;
}

// This velocity is added only for the collision step, so a dash leaves no extra momentum.
export function stepMotionPower(player, dt) {
  const power = player.motionPower;
  if (!power) return 0;
  if (power.pending > 0 && !player.grounded) {
    power.pending -= dt;
    if (power.pending <= 1e-8) delete player.motionPower;
    return 0;
  }
  power.pending = 0;
  const step = Math.min(dt, power.remaining);
  power.remaining -= step;
  if (power.kind === 'glide') {
    player.vy = Math.min(player.vy, 85);
    if (player.grounded) power.remaining = 0;
  }
  if (power.remaining < 1e-8) delete player.motionPower;
  return power.kind === 'dash' ? power.facing * 320 * step / dt : 0;
}

export function drawSuperpowers(ctx, game) {
  ctx.save();
  for (const effect of game.powerObjects || []) {
    const { x, y, w, h, kind } = effect;
    ctx.fillStyle = kind === 'bean' ? '#b9fc67' : kind === 'syrup' ? '#ffb62e' : '#eefbff';
    ctx.strokeStyle = kind === 'bean' ? '#477831' : kind === 'syrup' ? '#874720' : '#5495bb';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (kind === 'cloud') {
      ctx.moveTo(x + 4, y + h);
      ctx.quadraticCurveTo(x - 3, y + 3, x + 7, y + 2);
      ctx.quadraticCurveTo(x + 12, y - 6, x + 19, y + 1);
      ctx.quadraticCurveTo(x + 29, y - 3, x + w, y + 5);
      ctx.quadraticCurveTo(x + w, y + h + 1, x + w - 5, y + h);
      ctx.closePath();
    } else {
      ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, kind === 'bean' ? -.45 : 0, 0, 2 * Math.PI);
    }
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + w * .25, y + h * .25, Math.max(3, w / 4), 2);
  }
  for (const p of game.players || [game.player]) {
    const power = p.motionPower;
    if (!power || power.pending > 0 || p.respawn) continue;
    ctx.strokeStyle = power.kind === 'dash' ? '#ffcf44' : '#b4f7ff';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) {
      const dash = power.kind === 'dash';
      const x = dash ? p.x + (power.facing < 0 ? p.w : 0) : p.x + i * 7;
      const y = dash ? p.y + 5 + i * 7 : p.y + p.h;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - (dash ? 16 * power.facing : 3), y + (dash ? 0 : 7)); ctx.stroke();
    }
  }
  ctx.restore();
}
