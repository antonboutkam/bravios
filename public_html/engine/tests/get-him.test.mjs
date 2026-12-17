import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGetHimGame, packCoopGame, stepCoopGame, unpackCoopGame } from '../coop.mjs';
import { createGame, TILE } from '../engine.mjs?v=46';
import { CAMPAIGN_FIELDS, campaignLevel } from '../levels.mjs';

const roster = ['boaz', 'ravi', 'boaz', 'ravi'].map(character => ({ character, appearance: null }));
const dt = 1 / 120;
const round = () => {
  const game = createGetHimGame(campaignLevel(0), roster);
  game.getHim.countdown = 0;
  return game;
};

test('regular fields keep their enemies and give every player a clear start', () => {
  for (const index of CAMPAIGN_FIELDS.keys()) {
    const level = campaignLevel(index);
    const game = createGetHimGame(level, roster);
    const normal = createGame(level);
    assert.deepEqual(game.players[0].spawn, { x: normal.player.x, y: normal.player.y });
    assert.deepEqual(game.enemies, normal.enemies);
    for (const [i, player] of game.players.entries()) {
      if (i) assert.ok(player.x > game.players[i - 1].x + game.players[i - 1].w);
      assert.equal(level.tiles[Math.floor((player.y + player.h) / TILE)][Math.floor(player.x / TILE)], 1);
    }
    stepCoopGame(game, [{ right: true }], 1);
    assert.equal(game.time, 0);
    assert.equal(game.players[0].x, normal.player.x);
  }
});

for (const [attacker, target] of [[0, 3], [2, 0]]) {
  test(`player ${attacker + 1} stomps player ${target + 1} and sends them to their own start`, () => {
    const game = round();
    const jumper = game.players[attacker], victim = game.players[target];
    Object.assign(victim, { x: 240, grounded: true });
    Object.assign(jumper, { x: 240, y: victim.y - jumper.h - 1, vy: 240 });
    stepCoopGame(game, [], dt);
    assert.ok(game.events.includes('stomp'));
    assert.ok(jumper.vy < 0);
    assert.ok(victim.respawn > 0);
    for (let i = 0; i < 60; i++) stepCoopGame(game, [], dt);
    assert.deepEqual({ x: victim.x, y: victim.y }, victim.spawn);
    assert.equal(victim.character, roster[target].character);
  });
}

test('side contact, challenger on challenger and a recently respawned target do not count', () => {
  for (const [attacker, target, offset, grace] of [[0, 1, 0, 0], [1, 2, 29, 0], [0, 1, 29, .5]]) {
    const game = round();
    const jumper = game.players[attacker], victim = game.players[target];
    Object.assign(victim, { x: 240, grounded: true, stompGrace: grace });
    Object.assign(jumper, { x: 240, y: victim.y - offset, vy: 240 });
    stepCoopGame(game, [], dt);
    assert.equal(victim.respawn, 0);
  }
});

test('the first finisher wins on the host and all challenger snapshots', () => {
  const game = round();
  const winner = game.players[3];
  Object.assign(winner, { x: game.finish.x * TILE, y: game.finish.y * TILE + 4 });
  stepCoopGame(game, [{}, {}, {}, { right: true }], dt);
  assert.equal(game.state, 'won');
  assert.equal(game.getHim.winner, 3);
  const snapshot = packCoopGame(game);
  const otherView = unpackCoopGame(snapshot, 2);
  assert.equal(otherView.getHim.winner, 3);
  assert.equal(otherView.player, otherView.players[2]);
  stepCoopGame(game, [{ right: true }], dt);
  assert.equal(game.getHim.winner, 3);
});
