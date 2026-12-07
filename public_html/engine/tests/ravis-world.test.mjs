import test from 'node:test';
import assert from 'node:assert/strict';
import { TILE, pipeConnections } from '../engine.mjs';
import { RAVI_FIELDS, raviArena } from '../games/ravis-world/fields.mjs';
import { createRaviGame, padGreen, padWarning, stepRaviGame } from '../games/ravis-world/game.mjs';

const roster = [{character: 'ravi'}, {character: 'boaz'}];
const solo = id => createRaviGame(id, roster.slice(0, 1));
function landAbove(player, body) {
  Object.assign(player, { x: body.x + (body.w - player.w) / 2, y: body.y - player.h - 1, vy: 250, grounded: false, raviPad: null });
}

test('only the five described fields are on the map', () => {
  assert.deepEqual(RAVI_FIELDS.map(field => field.id), [1, 2, 4, 5, 6]);
  assert.throws(() => raviArena(3), /Onbekend veld/);
});

test('the first field has a flat route and only one of its six balls turns red at a time', () => {
  const { level, pads } = raviArena(1);
  assert.equal(pads.length, 6);
  assert.equal(new Set(pads.map(pad => pad.y + pad.h)).size, 1);
  assert.ok(level.tiles.slice(0, -2).flat().every(tile => [0, 10, 11].includes(tile)));
  for (let time = 0; time <= 20; time += .25) {
    assert.ok(pads.slice(0, 2).every(pad => padGreen(pad, time) && !padWarning(pad, time)));
    assert.equal(pads.filter(pad => !padGreen(pad, time)).length, 1);
  }
  assert.ok(padWarning(pads[4], 4.5));
  assert.ok(!padGreen(pads[4], 5));
});

test('ball landings score green and damage red once', () => {
  const game = solo(1), player = game.player;
  const pads = game.ravi.pads;
  const green = pads[0], red = pads.find(pad => !padGreen(pad, 0));
  const health = player.health;
  landAbove(player, green);
  stepRaviGame(game, [{}]);
  assert.equal(player.raviPoints, 1);
  assert.equal(player.health, health);
  for (let i = 0; i < 10; i++) stepRaviGame(game, [{}]);
  assert.equal(player.raviPoints, 1, 'standing still does not repeatedly score');
  landAbove(player, red);
  stepRaviGame(game, [{}]);
  assert.equal(player.health, health - 1);
  assert.ok(game.events.includes('hurt'));
  for (let i = 0; i < 10; i++) stepRaviGame(game, [{}]);
  assert.equal(player.health, health - 1, 'standing still does not repeatedly damage');
});

test('walking from spawn through the two green balls reaches the flag', () => {
  const game = solo(1);
  for (let i = 0; i < 1200 && game.state === 'playing'; i++) stepRaviGame(game, [{ right: true }]);
  assert.equal(game.state, 'won');
  assert.ok(game.player.raviPoints >= 2);
});

test('rotating arms have safe tops, standing is dangerous and ducking clears a high arm', () => {
  const game = solo(2), player = game.player;
  const high = game.ravi.arms.find(arm => arm.high);
  game.time = Math.PI / 1.42;
  Object.assign(player, { x: high.pole.x + 14, y: high.pole.y - player.h, grounded: true });
  stepRaviGame(game, [{pipe:true}]);
  assert.ok(player.ducking);
  assert.equal(game.state, 'playing');
  stepRaviGame(game, [{}]);
  assert.equal(game.state, 'dead');
  assert.equal(player.health, 0);

  const stand = solo(2), platform = stand.ravi.arms[0];
  const startX = platform.end;
  landAbove(stand.player, platform);
  stepRaviGame(stand, [{}]);
  assert.ok(stand.player.grounded);
  assert.ok(Math.abs(stand.player.y + stand.player.h - platform.y) < .1);
  for (let i = 0; i < 12; i++) stepRaviGame(stand, [{}]);
  assert.notEqual(platform.end, startX);
  assert.equal(stand.state, 'playing');

  const jumper = solo(2);
  const low = jumper.ravi.arms.find(arm => !arm.high);
  Object.assign(jumper.player, { x: low.pole.x + 116, y: low.pole.y - jumper.player.h, grounded: true });
  stepRaviGame(jumper, [{jump:true, left:true}]);
  assert.ok(jumper.events.includes('jump'));
  assert.ok(jumper.player.vy < 0);
  for (let i = 0; i < 12; i++) stepRaviGame(jumper, [{jump:true, left:true}]);
  assert.equal(jumper.state, 'playing');
  assert.ok(jumper.player.x < low.end);
});

test('the two tower fields have opposite goals and track vertical travel in both directions', () => {
  for (const [id, direction] of [[2, -1], [5, 1]]) {
    const game = solo(id), p = game.player;
    assert.equal(Math.sign(game.finish.y - game.start.y), direction);
    p.y += 4 * TILE * direction;
    stepRaviGame(game, [{}]);
    assert.ok(p.raviPoints >= 3);
  }
});

test('cliff coins belong to the player who grabs them and bottom pipes return to the top', () => {
  const game = createRaviGame(4, roster);
  const [first, second] = game.players;
  assert.ok(game.totalCoins > 150);
  const pipes = pipeConnections(game.tiles);
  assert.equal(pipes.length, 3);
  assert.ok(pipes.every(({from, to}) => from.y - to.y >= 25));
  const row = game.tiles.findIndex(tiles => tiles.includes(4));
  const column = game.tiles[row].indexOf(4);
  Object.assign(second, { x: column * TILE + 6, y: row * TILE + 4 });
  stepRaviGame(game, [{}, {}]);
  assert.equal(first.raviPoints, 0);
  assert.equal(second.raviPoints, 1);
  const { from, to } = pipes[0];
  Object.assign(second, { x: from.x * TILE + 5, y: from.y * TILE - second.h, grounded:true });
  stepRaviGame(game, [{}, {pipe:true}]);
  assert.ok(game.events.includes('pipe'));
  assert.ok(second.y < to.y * TILE);
});

test('the shared clock reaches exactly sixty seconds even with two players', () => {
  const game = createRaviGame(4, roster);
  game.time = 60 - 2 / 120;
  game.coins = 1;
  stepRaviGame(game, [{}, {}]);
  assert.equal(game.state, 'playing');
  stepRaviGame(game, [{}, {}]);
  assert.ok(Math.abs(game.time - 60) < 1e-8);
  assert.equal(game.state, 'won');
});

test('a stone shelter interrupts a sweeping beam while a player in the open loses life', () => {
  const sheltered = solo(6), p = sheltered.player;
  // At its first extreme the beam is directly over the first stone canopy.
  sheltered.time = (Math.PI * 1.5) / 1.42;
  const emitter = sheltered.ravi.emitters[0];
  Object.assign(p, { x: emitter.left + 1, y: 16 * TILE - p.h, grounded: true });
  const health = p.health;
  stepRaviGame(sheltered, [{}]);
  assert.equal(p.health, health);
  assert.equal(sheltered.ravi.beams[0].y + sheltered.ravi.beams[0].h, 13 * TILE);

  const exposed = solo(6), exposedPlayer = exposed.player;
  const beam = exposed.ravi.beams[0];
  assert.equal(beam.y + beam.h, 16 * TILE);
  Object.assign(exposedPlayer, { x: beam.x - 6, y: 16 * TILE - exposedPlayer.h, grounded: true });
  stepRaviGame(exposed, [{}]);
  assert.equal(exposedPlayer.health, health - 1);
  assert.notEqual(exposed.ravi.beams[0].x, sheltered.ravi.beams[0].x);
});

test('two local players keep independent inputs and one can finish after the other is out', () => {
  const game = createRaviGame(6, roster);
  const [first, second] = game.players, initialX = second.x;
  for (let i = 0; i < 6; i++) stepRaviGame(game, [{}, {right:true}]);
  assert.ok(second.x > initialX);
  assert.equal(first.x, game.start.x * TILE + 5);
  first.y = game.tiles.length * TILE + 80;
  stepRaviGame(game, [{}, {}]);
  assert.equal(first.raviStatus, 'out');
  assert.equal(game.state, 'playing');
  const time = game.time;
  second.x = game.finish.x * TILE + 7;
  stepRaviGame(game, [{}, {}]);
  assert.equal(second.raviStatus, 'finished');
  assert.ok(game.time > time);
  assert.equal(game.state, 'won');
});
