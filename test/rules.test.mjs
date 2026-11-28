// Scenario tests that check the code against the written rules.
import assert from 'node:assert/strict';
import {
  createGame, playAction, drawAction, nextRound, handPoints, canPlay,
} from '../src/game/rules.js';

const c = (rank, suit) => ({ id: `${rank}${suit}`, rank, suit });
const mk = (n = 4) =>
  createGame(Array.from({ length: n }, (_, i) => ({ name: `P${i}`, isBot: i > 0 })));
// Build a controlled state: hands, top card, who is to play.
function setup(hands, top, current = 0) {
  const s = mk(hands.length);
  return {
    ...s,
    players: s.players.map((p, i) => ({ ...p, hand: hands[i] })),
    discard: [top], draw: s.draw, current, pendingDraw: 0, pendingKind: null, chosenSuit: null,
  };
}
const filler = [c('3', 'C'), c('4', 'C')];

// scoring example from the rules page: A♠ + J♦ + 4♣ = 135
assert.equal(handPoints([c('A', 'S'), c('J', 'D'), c('4', 'C')]), 135);
assert.equal(handPoints([c('7', 'H'), c('7', 'S'), c('A', 'H'), c('K', 'D'), c('2', 'C')]), 100 + 5 + 20 + 10 + 30);

// 2s stack, penalty grows by 2, only a 2 may answer
let s = setup([[c('2', 'S'), ...filler], [c('2', 'H'), c('9', 'D')], [c('5', 'D'), c('6', 'D')], filler], c('6', 'S'));
s = playAction(s, '2S');
assert.equal(s.pendingDraw, 2); assert.equal(s.current, 1);
assert.equal(canPlay(s, c('9', 'D')), false);
assert.equal(playAction(s, '9D'), s); // invalid move ignored
s = playAction(s, '2H');
assert.equal(s.pendingDraw, 4); assert.equal(s.current, 2);
const before = s.players[2].hand.length;
s = drawAction(s);
assert.equal(s.players[2].hand.length, before + 4);
assert.equal(s.current, 3); assert.equal(s.pendingKind, null);

// Jack and 7♥ cannot cancel a penalty
s = setup([[c('2', 'S'), filler[0]], [c('J', 'C'), c('7', 'H'), c('2', 'D')], filler, filler], c('6', 'S'));
s = playAction(s, '2S');
assert.equal(canPlay(s, c('J', 'C')), false);
assert.equal(canPlay(s, c('7', 'H')), false);

// Ace of Spades: 5 cards; another Ace passes 5 on (never grows); A♠ top not answerable by a 2
s = setup([[c('A', 'S'), filler[0]], [c('A', 'H'), c('2', 'D')], filler, filler], c('9', 'S'));
s = playAction(s, 'AS');
assert.equal(s.pendingDraw, 5);
assert.equal(canPlay(s, c('2', 'D')), false);
s = playAction(s, 'AH');
assert.equal(s.pendingDraw, 5); assert.equal(s.current, 2);

// Plain Ace has no effect
s = setup([[c('A', 'H'), filler[0]], filler, filler, filler], c('9', 'H'));
s = playAction(s, 'AH');
assert.equal(s.pendingKind, null); assert.equal(s.current, 1);

// 8: skipped player without an 8 loses turn, draws nothing
s = setup([[c('8', 'S'), filler[0]], [c('5', 'D'), c('6', 'D')], [c('5', 'H'), c('6', 'H')], filler], c('6', 'S'));
s = playAction(s, '8S');
assert.equal(s.current, 2); assert.equal(s.players[1].hand.length, 2);

// 8 answered by another 8: skip passes to the player after
s = setup([[c('8', 'S'), filler[0]], [c('8', 'H'), c('6', 'D')], [c('5', 'H'), c('6', 'H')], [c('9', 'C'), c('9', 'D')]], c('6', 'S'));
s = playAction(s, '8S');
assert.equal(s.current, 1); assert.equal(s.pendingKind, 'skip');
assert.equal(canPlay(s, c('6', 'D')), false);
s = playAction(s, '8H');
assert.equal(s.current, 3); // P2 had no 8 so is skipped; P3 next
assert.equal(s.pendingKind, null);

// Skipped player with an 8 may decline: accepting the skip draws nothing
s = setup([[c('8', 'S'), filler[0]], [c('8', 'H'), c('6', 'D')], filler, filler], c('6', 'S'));
s = playAction(s, '8S');
const len = s.players[1].hand.length;
s = drawAction(s);
assert.equal(s.players[1].hand.length, len); assert.equal(s.current, 2);

// Jack: any card, next must follow named suit / Jack / 7♥
s = setup([[c('J', 'S'), filler[0]], [c('5', 'D'), c('5', 'H'), c('J', 'C'), c('7', 'H')], filler, filler], c('6', 'H'));
s = playAction(s, 'JS'); assert.equal(s, playAction(s, 'JS')); // (JS no longer in hand)
s = setup([[c('J', 'S'), filler[0]], [c('5', 'D'), c('5', 'H'), c('J', 'C'), c('7', 'H')], filler, filler], c('6', 'H'));
assert.equal(playAction(s, 'JS'), s); // suit required
s = playAction(s, 'JS', 'D');
assert.equal(canPlay(s, c('5', 'D')), true);
assert.equal(canPlay(s, c('5', 'H')), false);
assert.equal(canPlay(s, c('J', 'C')), true);
assert.equal(canPlay(s, c('7', 'H')), true);

// 7♥ ends the round instantly; its holder still counts remaining cards, and is never eliminated that round
s = setup([[c('7', 'H'), c('A', 'S'), c('K', 'D')], [c('3', 'D')], [c('4', 'D')], [c('9', 'D')]], c('6', 'S'));
s = { ...s, players: s.players.map((p, i) => (i === 0 ? { ...p, score: 450 } : p)) };
s = playAction(s, '7H');
assert.equal(s.roundOver, true); assert.equal(s.roundWinner, 0);
assert.equal(s.roundScores[0], 110); // A♠ 100 + K 10
assert.equal(s.players[0].score, 560);
assert.equal(s.players[0].eliminated, false);
assert.equal(s.players[1].score, 5);
// winner starts next round
s = nextRound(s); assert.equal(s.current, 0); assert.equal(s.round, 2);

// Going out on a 2: next player must draw the penalty before scoring
s = setup([[c('2', 'S')], [c('3', 'D'), c('4', 'D')], filler, filler], c('6', 'S'));
s = playAction(s, '2S');
assert.equal(s.roundOver, true);
assert.equal(s.players[1].hand.length, 4);
assert.equal(s.roundScores[0], 0);

// Elimination at 502, game over when one left
s = setup([[c('3', 'S')], [c('K', 'D')], [c('K', 'H')]], c('6', 'S'));
s = { ...s, players: s.players.map((p, i) => ({ ...p, score: i === 0 ? 0 : 495 })) };
s = playAction(s, '3S');
assert.equal(s.players[1].eliminated && s.players[2].eliminated, true);
assert.equal(s.gameOver, true); assert.equal(s.gameWinner, 0);

// Starter card is always neutral
for (let i = 0; i < 500; i++) {
  const g = mk(4); const t = g.discard[0];
  assert.ok(!(t.rank === '2' || t.rank === 'J' || t.rank === 'A' || (t.rank === '7' && t.suit === 'H')));
}
console.log('rules.test: all scenarios passed');
