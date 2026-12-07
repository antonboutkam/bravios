import test from 'node:test';
import assert from 'node:assert/strict';
import { blankLevel, createGame, PALETTE_GROUPS, randomLevel, stepGame, TILE, validateLevel, worldTheme } from '../engine.mjs';
import { createCoopGame, packCoopGame, stepCoopGame, unpackCoopGame } from '../coop.mjs';
import { enemyAnimation } from '../enemies/sprites.mjs';

const GHOST = 104;
const SKELETON = 105;

function hauntedLevel() {
  const level = blankLevel(40);
  level.theme = 'haunted';
  return level;
}

test('spookhuis behoudt omgeving en vijanden bij opslaan en heeft een speelbaar voorbeeld', () => {
  const level = randomLevel(20, 24, 'haunted', () => .5);
  assert.deepEqual(validateLevel(JSON.parse(JSON.stringify(level))), level);
  assert.deepEqual(PALETTE_GROUPS.find(group => group.id === 'haunted').items, [GHOST, SKELETON]);
  const game = createGame(level);
  assert.ok(game.enemies.some(enemy => enemy.tileId === GHOST));
  assert.ok(game.enemies.some(enemy => enemy.tileId === SKELETON));
  game.player.cat = true;
  assert.equal(worldTheme(game), 'haunted');
});

test('een spookje wacht buiten bereik en jaagt door een muur zodra de speler wegkijkt', () => {
  const level = hauntedLevel();
  level.tiles[10][10] = GHOST;
  for (let y = 9; y < 14; y++) level.tiles[y][9] = 2;
  const game = createGame(level);
  const [ghost] = game.enemies;
  const startX = game.player.x;
  game.player.x = 27 * TILE;
  stepGame(game);
  assert.equal(ghost.phase, 'idle');
  game.player.x = startX;
  stepGame(game, { right: true });
  assert.equal(ghost.phase, 'watched');
  assert.match(enemyAnimation(ghost).image, /watched\.png$/);
  const { x, y } = ghost;
  stepGame(game, { left: true });
  assert.equal(ghost.phase, 'chase');
  assert.ok(ghost.x < x && ghost.y > y);
  for (let tick = 0; tick < 80; tick++) stepGame(game);
  assert.ok(ghost.x + ghost.w < 9 * TILE);
  stepGame(game, { right: true });
  assert.equal(ghost.phase, 'watched');
  assert.equal(ghost.vx, 0);
  assert.equal(ghost.vy, 0);
});

test('het skelet rent bij nadering, stopt voor een muur en kan besprongen worden', () => {
  const level = hauntedLevel();
  level.tiles[13][13] = SKELETON;
  level.tiles[13][11] = 2;
  const game = createGame(level);
  const [skeleton] = game.enemies;
  const start = skeleton.x;
  stepGame(game);
  assert.equal(skeleton.phase, 'idle');
  assert.equal(skeleton.x, start);
  game.player.x = 9 * TILE;
  stepGame(game);
  assert.equal(skeleton.phase, 'chase');
  assert.ok(skeleton.x < start);
  assert.match(enemyAnimation(skeleton).image, /chase\.png$/);
  for (let tick = 0; tick < 60; tick++) stepGame(game);
  assert.equal(skeleton.x, 12 * TILE);
  assert.equal(skeleton.vx, 0);
  Object.assign(game.player, { x: skeleton.x + 3, y: skeleton.y - game.player.h - .5, vy: 120, grounded: false });
  stepGame(game);
  assert.equal(skeleton.alive, false);
  assert.ok(game.player.vy < 0);
});

test('een gast houdt het spookje stil in samenspel en de spelstand bewaart zijn toestand', () => {
  const level = hauntedLevel();
  level.tiles[12][10] = GHOST;
  const game = createCoopGame(level);
  const [host, guest] = game.players;
  const [ghost] = game.enemies;
  host.facing = -1;
  guest.facing = 1;
  stepCoopGame(game, [{}, {}]);
  assert.equal(ghost.phase, 'watched');
  const restored = unpackCoopGame(packCoopGame(game));
  assert.equal(restored.theme, 'haunted');
  assert.deepEqual(restored.enemies, game.enemies);
  guest.facing = -1;
  const { x, y } = ghost;
  stepCoopGame(game, [{}, {}]);
  assert.equal(ghost.phase, 'chase');
  assert.ok(Math.abs(Math.hypot(ghost.x - x, ghost.y - y) - 128 / 120) < 1e-8);
});
