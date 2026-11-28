// Runs thousands of full bot-vs-bot games to check the logic never crashes,
// never gets stuck, and keeps 52 cards in play.
import { createGame, playAction, drawAction, nextRound, legalMoves } from '../src/game/rules.js';
import { chooseBotMove } from '../src/game/bot.js';

let games = 0, rounds = 0, stuck = 0, badCount = 0;
for (let g = 0; g < 2000; g++) {
  let s = createGame([
    { name: 'You' }, { name: 'Computer', isBot: true },
  ]);
  let turns = 0;
  while (!s.gameOver && turns < 20000) {
    if (s.roundOver) { s = nextRound(s); rounds++; continue; }
    const total = s.draw.length + s.discard.length + s.players.reduce((n, p) => n + p.hand.length, 0);
    if (total !== 52) { badCount++; break; }
    const m = chooseBotMove(s);
    const before = s;
    s = m.type === 'draw' ? drawAction(s) : playAction(s, m.cardId, m.suit);
    if (m.type === 'play' && s === before) { badCount++; break; }
    turns++;
  }
  if (!s.gameOver) stuck++;
  games++;
}
console.log({ games, rounds, stuck, badCount });
if (stuck || badCount) process.exit(1);
console.log('OK');
