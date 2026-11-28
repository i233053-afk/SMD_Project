// useGame.js - connects the game rules (src/game) to React.
// It keeps the game state, makes the computer play after a short pause,
// remembers a Jack that is waiting for a suit, and saves the result to Firebase.
import { useEffect, useRef, useState } from 'react';
import { createGame, playAction, drawAction, nextRound, canPlay } from '../game/rules';
import { chooseBotMove } from '../game/bot';
import { saveGame } from '../firebase/history';

function newGame(player) {
  // player 0 is you, player 1 is the computer
  return createGame([{ name: player.name }, { name: 'Computer', isBot: true }]);
}

export function useGame(player) {
  const [state, setState] = useState(() => newGame(player));
  const [jackCard, setJackCard] = useState(null); // a Jack waiting for you to pick a suit
  const [saveStatus, setSaveStatus] = useState(''); // '', 'saved', 'off', 'error'
  const alreadySaved = useRef(false);

  const myTurn = state.current === 0 && !state.roundOver;

  // The computer plays one second after it becomes its turn.
  useEffect(() => {
    if (state.roundOver || state.current !== 1) return undefined;
    const timer = setTimeout(() => {
      const move = chooseBotMove(state);
      setState(move.type === 'draw' ? drawAction(state) : playAction(state, move.cardId, move.suit));
    }, 1000);
    return () => clearTimeout(timer);
  }, [state]);

  // When the whole game is over, save the result once.
  useEffect(() => {
    if (!state.gameOver || alreadySaved.current) return;
    alreadySaved.current = true;
    saveGame({
      playerName: player.name,
      avatar: player.avatar,
      winnerName: state.players[state.gameWinner].name,
      humanWon: state.gameWinner === 0,
      rounds: state.round,
      standings: state.players.map((p) => ({ name: p.name, score: p.score })),
    }).then((r) => setSaveStatus(r.ok ? 'saved' : r.reason === 'not-configured' ? 'off' : 'error'));
  }, [state.gameOver]);

  function playCard(card) {
    if (!myTurn || !canPlay(state, card)) return;
    if (card.rank === 'J') setJackCard(card); // ask for a suit first
    else setState(playAction(state, card.id));
  }

  function chooseSuit(suit) {
    setState(playAction(state, jackCard.id, suit));
    setJackCard(null);
  }

  function draw() {
    if (myTurn) setState(drawAction(state));
  }

  function restart() {
    alreadySaved.current = false;
    setSaveStatus('');
    setJackCard(null);
    setState(newGame(player));
  }

  return {
    state, myTurn, jackCard, saveStatus,
    playCard, chooseSuit, draw, restart,
    cancelJack: () => setJackCard(null),
    startNextRound: () => setState(nextRound(state)),
  };
}
