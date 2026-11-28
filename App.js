// App.js - decides which screen to show: title, home, game or history.
// "player" (name + avatar) lives here so every screen can use it.
import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import TitleScreen from './src/screens/TitleScreen';
import HomeScreen from './src/screens/HomeScreen';
import GameScreen from './src/screens/GameScreen';
import HistoryScreen from './src/screens/HistoryScreen';

export default function App() {
  const [screen, setScreen] = useState('title');
  const [gameNumber, setGameNumber] = useState(0); // a new number = a brand new game
  const [player, setPlayer] = useState({ name: '', avatar: '🦊' });

  const startGame = () => {
    setGameNumber(gameNumber + 1);
    setScreen('game');
  };

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {screen === 'title' && <TitleScreen onStart={() => setScreen('home')} />}
      {screen === 'home' && (
        <HomeScreen
          player={player}
          setPlayer={setPlayer}
          onPlay={startGame}
          onHistory={() => setScreen('history')}
        />
      )}
      {screen === 'game' && (
        <GameScreen
          key={gameNumber}
          player={{ ...player, name: player.name.trim() }}
          onHome={() => setScreen('home')}
        />
      )}
      {screen === 'history' && <HistoryScreen onBack={() => setScreen('home')} />}
    </SafeAreaProvider>
  );
}
