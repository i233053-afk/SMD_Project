// bot.js - simple computer opponent.
// Plays a legal card when it can (shedding the most dangerous points first),
// otherwise draws / accepts the penalty.
import { SUITS, cardPoints } from './constants';
import { legalMoves, isSevenOfHearts } from './rules';

export function chooseBotMove(state) {
  const moves = legalMoves(state);
  if (moves.length === 0) return { type: 'draw' };

  // 7 of Hearts ends the round instantly with the bot as winner.
  const win = moves.find(isSevenOfHearts);
  if (win) return { type: 'play', cardId: win.id };

  // Shed the highest-point card first, but keep wild Jacks for last.
  const sorted = [...moves].sort((a, b) => {
    const ja = a.rank === 'J' ? 1 : 0;
    const jb = b.rank === 'J' ? 1 : 0;
    if (ja !== jb) return ja - jb;
    return cardPoints(b) - cardPoints(a);
  });
  const card = sorted[0];
  if (card.rank === 'J') return { type: 'play', cardId: card.id, suit: bestSuit(state) };
  return { type: 'play', cardId: card.id };
}

// Name the suit the bot holds most of.
function bestSuit(state) {
  const hand = state.players[state.current].hand.filter((c) => c.rank !== 'J');
  const counts = Object.fromEntries(SUITS.map((s) => [s, 0]));
  hand.forEach((c) => { counts[c.suit] += 1; });
  return SUITS.reduce((a, b) => (counts[b] > counts[a] ? b : a), SUITS[0]);
}
