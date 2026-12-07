import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { audioAssets, worldMusic } from '../audio.mjs';
import { blankLevel, createGame, stepGame, TILE } from '../engine.mjs';
import { createCoopGame, stepCoopGame } from '../coop.mjs';
import { stepWonderMagic } from '../wonder-magic.mjs';

test('the build and server manifest includes every supplied WAV and OGG', async () => {
  const waves = audioAssets.filter(path => path.endsWith('.wav'));
  const loops = audioAssets.filter(path => path.endsWith('.ogg'));
  assert.equal(new Set(waves).size, 35);
  assert.equal(new Set(loops).size, 6);
  await Promise.all(audioAssets.map(async path => {
    const bytes = await readFile(new URL('../../' + path, import.meta.url));
    assert.equal(bytes.toString('ascii', 0, 4), path.endsWith('.wav') ? 'RIFF' : 'OggS', path);
  }));
});

test('music follows the world, with priority for Pinball and reversed gravity', () => {
  const game = createGame(blankLevel());
  assert.equal(worldMusic(game), null);
  for (const [theme, track] of [['haunted', 'haunted'], ['underwater-night', 'underwater'], ['castle', 'castle']]) {
    game.theme = theme;
    assert.equal(worldMusic(game), track);
  }
  game.player.character = 'pinball';
  assert.equal(worldMusic(game), 'pinball');
  game.reversed = true;
  assert.equal(worldMusic(game), 'reverse');
  game.reversed = false;
  game.player.character = 'boaz';
  game.theme = 'grass';
  game.sceneLevel.background = 'teapots';
  assert.equal(worldMusic(game), 'crazy');
  game.wonderland = { gravity: 'right' };
  assert.equal(worldMusic(game), 'reverse');
});

test('a jump and its landing each emit one cue', () => {
  const game = createGame(blankLevel());
  for (let i = 0; i < 30; i++) stepGame(game);
  stepGame(game, { jump: true });
  assert.ok(game.events.includes('jump'));
  const cues = [];
  for (let i = 0; i < 150; i++) {
    stepGame(game);
    cues.push(...game.events);
  }
  assert.equal(cues.filter(cue => cue === 'land').length, 1);
});

test('the haunted doorway plays both ways and does not loop on contact', () => {
  const level = blankLevel();
  level.theme = 'haunted';
  level.tiles[13][9] = 62;
  const game = createGame(level);
  const player = game.player;
  Object.assign(player, { x: 9 * TILE + 5, y: 14 * TILE - player.h, grounded: true });
  stepGame(game);
  assert.ok(game.events.includes('haunteddoor'));
  assert.equal(game.theme, 'night');
  stepGame(game);
  assert.ok(!game.events.includes('haunteddoor'));
  Object.assign(player, { x: 2 * TILE + 5, y: 14 * TILE - player.h, grounded: true });
  stepGame(game);
  assert.ok(game.events.includes('haunteddoor'));
  assert.equal(game.theme, 'haunted');
});

test('Pinball tilt plays once per direction change, including for player two', () => {
  const game = createCoopGame(blankLevel(), 'boaz');
  game.players[1].character = 'pinball';
  stepCoopGame(game, [{}, { right: true }]);
  assert.equal(game.events.filter(cue => cue === 'pinballshift').length, 1);
  stepCoopGame(game, [{}, { right: true }]);
  assert.ok(!game.events.includes('pinballshift'));
  stepCoopGame(game, [{}, { left: true }]);
  assert.ok(game.events.includes('pinballshift'));
});

test('the gravity cue plays on change and again when the timer restores gravity', () => {
  const game = createGame(blankLevel());
  const { x, y, w, h } = game.player;
  game.wonderland = {
    gravity: 'down', gravityTime: 0, scale: 1, sizeTime: 0, reverse: 0,
    objects: [{ x, y, w, h, kind: 'up' }],
  };
  stepWonderMagic(game, {}, 1 / 120, () => true);
  assert.equal(worldMusic(game), 'reverse');
  assert.ok(game.events.includes('reverse'));
  game.events = [];
  game.wonderland.gravityTime = .001;
  stepWonderMagic(game, {}, 1 / 120, () => true);
  assert.equal(game.wonderland.gravity, 'down');
  assert.deepEqual(game.events, ['gravityreset']);
});
