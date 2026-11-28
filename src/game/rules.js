// rules.js - pure game logic (no React). Every function takes a state and
// returns a NEW state, which keeps it easy to test and to explain in the viva.
//
// pendingKind tells us what the current player must deal with before normal play:
//   null   - nothing pending, normal turn
//   'two'  - a stack of 2-penalties (pendingDraw cards). Answer: another 2.
//   'ace'  - the Ace of Spades penalty (pendingDraw = 5). Answer: any Ace.
//   'skip' - an 8 was played; you are skipped. Answer: play an 8 yourself.
import {
  HAND_SIZE, ELIMINATION_SCORE, TWO_PENALTY, ACE_PENALTY, SUIT_SYMBOL, SUIT_NAME, cardPoints,
} from './constants';
import { buildDeck, shuffle } from './deck';

export const isAceOfSpades = (c) => c.rank === 'A' && c.suit === 'S';
export const isSevenOfHearts = (c) => c.rank === '7' && c.suit === 'H';

export const handPoints = (hand) => hand.reduce((sum, c) => sum + cardPoints(c), 0);

export const topCard = (state) => state.discard[state.discard.length - 1];


function nextAliveIndex(state, from) {
  const n = state.players.length;
  let idx = from;
  do {
    idx = (idx + 1) % n;
  } while (state.players[idx].eliminated);
  return idx;
}

// ---------------------------------------------------------------- setup
export function createGame(playerDefs, rng = Math.random) {
  const players = playerDefs.map((p, i) => ({
    id: i, name: p.name, isBot: !!p.isBot, hand: [], score: 0, eliminated: false,
  }));
  return dealRound(
    { players, round: 0, startIndex: 0, gameOver: false, gameWinner: null }, rng,
  );
}

// Deal a fresh round to every player still in the game.
export function dealRound(prev, rng = Math.random) {
  const deck = shuffle(buildDeck(), rng); // top of the pile is the END of the array
  const players = prev.players.map((p) => ({ ...p, hand: [] }));
  for (let r = 0; r < HAND_SIZE; r++) {
    for (const p of players) {
      if (!p.eliminated) p.hand.push(deck.pop());
    }
  }
  // Starting card must be neutral: not a 2, Jack, any Ace or the 7 of Hearts.
  // A bad starter goes to the BOTTOM of the deck and we turn another.
  let starter = deck.pop();
  while (
    starter.rank === '2' || starter.rank === 'J' || starter.rank === 'A' || isSevenOfHearts(starter)
  ) {
    deck.unshift(starter);
    starter = deck.pop();
  }
  const round = (prev.round ?? 0) + 1;
  return {
    ...prev,
    players,
    draw: deck,
    discard: [starter],
    current: prev.startIndex ?? 0,
    pendingDraw: 0,
    pendingKind: null,
    chosenSuit: null, // suit named by the last Jack
    roundOver: false,
    roundWinner: null,
    roundScores: null,
    roundReason: null,
    round,
    log: [`Round ${round} begins`],
  };
}

// ---------------------------------------------------------------- legality
export function canPlay(state, card) {
  switch (state.pendingKind) {
    case 'two': return card.rank === '2';
    case 'ace': return card.rank === 'A';
    case 'skip': return card.rank === '8';
    default: break;
  }
  // Normal turn: Jack and 7 of Hearts are wild.
  if (card.rank === 'J' || isSevenOfHearts(card)) return true;
  // After a Jack, only the named suit (or another wild) may be played.
  if (state.chosenSuit) return card.suit === state.chosenSuit;
  const top = topCard(state);
  return card.suit === top.suit || card.rank === top.rank;
}

export function legalMoves(state) {
  return state.players[state.current].hand.filter((c) => canPlay(state, c));
}

// ---------------------------------------------------------------- draw pile
function refillDraw(state, rng) {
  if (state.draw.length > 0 || state.discard.length <= 1) return state;
  const top = topCard(state);
  return { ...state, draw: shuffle(state.discard.slice(0, -1), rng), discard: [top] };
}

function giveCards(state, playerIdx, count, rng) {
  let s = state;
  const drawn = [];
  for (let i = 0; i < count; i++) {
    s = refillDraw(s, rng);
    if (s.draw.length === 0) break; // every card is in someone's hand
    const draw = [...s.draw];
    drawn.push(draw.pop());
    s = { ...s, draw };
  }
  const players = s.players.map((p, i) =>
    (i === playerIdx ? { ...p, hand: [...p.hand, ...drawn] } : p));
  return { ...s, players, lastDrawCount: drawn.length };
}

// ---------------------------------------------------------------- actions

// "Draw / accept" button. Depending on what is pending this means:
//   2 or Ace penalty -> draw the whole penalty
//   skip             -> lose the turn, draw nothing
//   nothing pending  -> draw one card
// In every case the turn then passes to the next player.
export function drawAction(state, rng = Math.random) {
  if (state.roundOver) return state;
  const who = state.current;
  const name = state.players[who].name;
  let s = state;
  let message;
  if (state.pendingKind === 'skip') {
    message = `${name} was skipped`;
  } else {
    const count = state.pendingDraw > 0 ? state.pendingDraw : 1;
    s = giveCards(s, who, count, rng);
    message = `${name} drew ${count} card${count > 1 ? 's' : ''}`;
  }
  return {
    ...s,
    pendingDraw: 0,
    pendingKind: null,
    current: nextAliveIndex(s, who),
    log: [...s.log, message],
  };
}

// Skipped players who hold no 8 simply lose their turn (no draw).
function autoSkip(state) {
  let s = state;
  while (s.pendingKind === 'skip') {
    const p = s.players[s.current];
    if (p.hand.some((c) => c.rank === '8')) break; // they may answer with an 8
    s = {
      ...s,
      pendingKind: null,
      current: nextAliveIndex(s, s.current),
      log: [...s.log, `${p.name} was skipped`],
    };
  }
  return s;
}

// Play a card. `suit` is required for a Jack. Invalid moves return the
// same state object unchanged.
export function playAction(state, cardId, suit = null, rng = Math.random) {
  if (state.roundOver) return state;
  const who = state.current;
  const player = state.players[who];
  const card = player.hand.find((c) => c.id === cardId);
  if (!card || !canPlay(state, card)) return state;
  if (card.rank === 'J' && !suit) return state;

  const hand = player.hand.filter((c) => c.id !== cardId);
  let s = {
    ...state,
    players: state.players.map((p, i) => (i === who ? { ...p, hand } : p)),
    discard: [...state.discard, card],
    chosenSuit: card.rank === 'J' ? suit : null,
    log: [...state.log, `${player.name} played ${card.rank}${SUIT_SYMBOL[card.suit]}`],
  };

  // 7 of Hearts ends the round at once, even with cards left in hand.
  if (isSevenOfHearts(card)) return endRound(s, who, 'seven');

  // Work out the new pending state caused by this card.
  let pendingDraw = state.pendingDraw;
  let pendingKind = state.pendingKind;
  if (card.rank === '2') {
    pendingDraw += TWO_PENALTY;
    pendingKind = 'two';
  } else if (isAceOfSpades(card)) {
    pendingDraw = ACE_PENALTY;
    pendingKind = 'ace';
  } else if (card.rank === 'A' && state.pendingKind === 'ace') {
    pendingDraw = ACE_PENALTY; // another Ace passes the 5 cards on; it never grows
    pendingKind = 'ace';
  } else if (card.rank === '8') {
    pendingDraw = 0;
    pendingKind = 'skip';
  } else {
    pendingDraw = 0;
    pendingKind = null;
  }
  if (card.rank === 'J') s = { ...s, log: [...s.log, `${player.name} chose ${SUIT_NAME[suit]}`] };

  const next = nextAliveIndex(s, who);

  // Going out: if the last card carries a penalty, the next player must still
  // draw it (without a chance to answer) before the round is scored.
  if (hand.length === 0) {
    if (pendingKind === 'two' || pendingKind === 'ace') {
      s = giveCards(s, next, pendingDraw, rng);
      s = {
        ...s,
        log: [...s.log, `${s.players[next].name} had to draw ${pendingDraw}`],
      };
    }
    return endRound(s, who, 'out');
  }

  return autoSkip({ ...s, pendingDraw, pendingKind, current: next });
}

// ---------------------------------------------------------------- scoring
function endRound(state, winnerIdx, reason) {
  const roundScores = state.players.map((p) => (p.eliminated ? 0 : handPoints(p.hand)));
  // The round winner is never eliminated this round, even if past 502.
  const players = state.players.map((p, i) => {
    const score = p.score + roundScores[i];
    const out = p.eliminated || (score >= ELIMINATION_SCORE && i !== winnerIdx);
    return { ...p, score, eliminated: out };
  });
  let s = {
    ...state, players, roundOver: true, roundWinner: winnerIdx, roundScores, roundReason: reason,
  };
  const alive = players.filter((p) => !p.eliminated);
  if (alive.length <= 1) {
    s = { ...s, gameOver: true, gameWinner: alive.length === 1 ? alive[0].id : winnerIdx };
  } else if (players.some((p) => !p.isBot && p.eliminated)) {
    // The human player is out: the game is over, lowest remaining total "wins".
    const best = alive.reduce((a, b) => (a.score <= b.score ? a : b));
    s = { ...s, gameOver: true, gameWinner: best.id };
  }
  return s;
}

// Deal the next round (the previous round's winner starts).
export function nextRound(state, rng = Math.random) {
  if (!state.roundOver || state.gameOver) return state;
  return dealRound({ ...state, startIndex: state.roundWinner }, rng);
}
