// constants.js
// Every rule number lives here (taken from the official 502 rules page).

export const SUITS = ['S', 'H', 'D', 'C']; // Spades, Hearts, Diamonds, Clubs
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export const SUIT_SYMBOL = { S: '♠', H: '♥', D: '♦', C: '♣' };
export const SUIT_NAME = { S: 'Spades', H: 'Hearts', D: 'Diamonds', C: 'Clubs' };

export const HAND_SIZE = 7;
export const ELIMINATION_SCORE = 502;
export const TWO_PENALTY = 2; // each 2 adds 2 cards to the pending penalty
export const ACE_PENALTY = 5; // Ace of Spades: 5 cards, never grows

// Points for a card left in hand at the end of a round.
export function cardPoints(card) {
  const { rank, suit } = card;
  if ((rank === '7' && suit === 'H') || (rank === 'A' && suit === 'S')) return 100;
  if (rank === '2' || rank === '8' || rank === 'J') return 30;
  if (rank === 'A') return 20; // Aces of Hearts, Diamonds, Clubs
  if (rank === '10' || rank === 'Q' || rank === 'K') return 10;
  return 5; // 3,4,5,6,9 and the other 7s
}
