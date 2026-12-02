import assert from 'node:assert/strict';
import { createGame, currentWord, placePair, possibleWords, restartGame, undoPair, useHint } from '../game/src/engine.js';

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok ${passed} - ${name}`);
}

check('start state is playable', () => {
  const game = createGame(1);
  assert.equal(game.status, 'playing');
  assert.equal(game.roundIndex, 0);
  assert.equal(currentWord(game), '··V··');
  assert.equal(possibleWords(game).length, 2);
});

check('valid mirror pair keeps an echo alive', () => {
  const game = placePair(createGame(1), 'L');
  assert.equal(game.lastEvent, 'valid');
  assert.equal(currentWord(game), 'L·V·L');
  assert.equal(possibleWords(game).length, 1);
});

check('invalid dead echo is labelled and undo repairs it', () => {
  const game = placePair(createGame(1), 'E');
  assert.equal(game.lastEvent, 'dead');
  assert.match(game.message, /Dead echo/);
  undoPair(game);
  assert.equal(currentWord(game), '··V··');
  assert.equal(possibleWords(game).length, 2);
});

check('letter outside the rack is rejected without changing the board', () => {
  const game = placePair(createGame(1), 'Z');
  assert.equal(game.lastEvent, 'invalid');
  assert.equal(currentWord(game), '··V··');
});

check('hint names the next pair and costs points', () => {
  const game = createGame(1);
  game.score = 40;
  useHint(game);
  assert.equal(game.hintLetter, 'L');
  assert.equal(game.score, 25);
});

check('invalid completed word costs a heart and returns the last pair', () => {
  const game = createGame(1);
  placePair(game, 'E');
  placePair(game, 'L');
  assert.equal(game.hearts, 2);
  assert.equal(game.streak, 0);
  assert.equal(currentWord(game), 'E·V·E');
});

check('full winning run reaches the end state', () => {
  const game = createGame(1);
  for (const letter of ['L', 'E', 'T', 'E', 'R', 'A', 'C', 'R', 'E', 'V', 'R', 'E', 'D', 'I']) {
    placePair(game, letter);
  }
  assert.equal(game.status, 'won');
  assert.equal(game.bestWord, 'REDIVIDER');
  assert.ok(game.score > 0);
});

check('restart resets score, hearts, round, and board', () => {
  const game = createGame(1);
  placePair(game, 'L');
  placePair(game, 'E');
  const fresh = restartGame(game);
  assert.equal(fresh.status, 'playing');
  assert.equal(fresh.score, 0);
  assert.equal(fresh.hearts, 3);
  assert.equal(fresh.roundIndex, 0);
  assert.equal(currentWord(fresh), '··V··');
});

console.log(`smoke: ${passed}/8 passed`);
