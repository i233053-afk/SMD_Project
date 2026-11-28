// GameScreen.js - the table, top to bottom:
//   computer (name, score, face-down cards)
//   middle:  message, draw pile, discard pile
//   you:     name, score, your hand, draw button
// All the game state and actions come from the useGame hook.
import React from 'react';
import { Alert, Pressable, ScrollView, Text, View, StyleSheet, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { ZoomIn } from 'react-native-reanimated';
import Button from '../components/Button';
import Card from '../components/Card';
import ResultModal from '../components/ResultModal';
import SuitPicker from '../components/SuitPicker';
import { useGame } from '../hooks/useGame';
import { canPlay, topCard } from '../game/rules';
import { SUITS, RANKS, SUIT_SYMBOL, SUIT_NAME } from '../game/constants';
import { colors } from '../theme';

// one bar with an emoji, a name, the score and the number of cards
function PlayerRow({ emoji, player, active, color }) {
  return (
    <View style={[styles.playerRow, { backgroundColor: color }, active && styles.activeRow]}>
      <Text style={styles.emoji}>{emoji}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.playerName}>{player.name}</Text>
        <Text style={styles.playerInfo}>{player.score} points</Text>
      </View>
      <Text style={styles.cardCount}>{player.hand.length} cards</Text>
    </View>
  );
}

// the computer's hand, shown face down (overlapped, at most 12 drawn)
function ComputerCards({ count }) {
  return (
    <View style={styles.computerCards}>
      {Array.from({ length: Math.min(count, 12) }).map((_, i) => (
        <View key={i} style={i > 0 && { marginLeft: -22 }}>
          <Card faceDown size="sm" />
        </View>
      ))}
    </View>
  );
}

function statusText(state, myTurn) {
  if (!myTurn) return 'Computer is playing...';
  if (state.pendingKind === 'two') return `Play another 2, or draw ${state.pendingDraw}`;
  if (state.pendingKind === 'ace') return 'Play an Ace to pass it on, or draw 5';
  if (state.pendingKind === 'skip') return 'You are skipped! Play an 8, or accept';
  if (state.chosenSuit) return `Play ${SUIT_NAME[state.chosenSuit]}, a Jack or the 7♥`;
  const top = topCard(state);
  return `Your turn: match ${top.rank}${SUIT_SYMBOL[top.suit]} or draw`;
}

function drawLabel(state) {
  if (state.pendingKind === 'skip') return 'Accept skip';
  if (state.pendingDraw > 0) return `Draw ${state.pendingDraw} cards`;
  return 'Draw a card';
}

export default function GameScreen({ player, onHome }) {
  const g = useGame(player);
  const { state, myTurn } = g;
  const me = state.players[0];
  const computer = state.players[1];
  const top = topCard(state);

  // on short phone screens use smaller piles so everything fits
  const { height } = useWindowDimensions();
  const pileSize = height < 700 ? 'md' : 'lg';

  // show my hand sorted by suit, then rank
  const hand = [...me.hand].sort(
    (a, b) => SUITS.indexOf(a.suit) - SUITS.indexOf(b.suit) || RANKS.indexOf(a.rank) - RANKS.indexOf(b.rank),
  );

  const confirm = (title, text, action) =>
    Alert.alert(title, text, [{ text: 'Cancel', style: 'cancel' }, { text: 'Yes', onPress: action }]);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.topBar}>
        <Pressable onPress={() => confirm('Leave game?', 'This game will be lost.', onHome)}>
          <Text style={styles.link}>‹ Home</Text>
        </Pressable>
        <Text style={styles.round}>Round {state.round}</Text>
        <Pressable onPress={() => confirm('Restart?', 'Start a new game?', g.restart)}>
          <Text style={styles.link}>Restart</Text>
        </Pressable>
      </View>

      {/* top: the computer */}
      <PlayerRow emoji="🤖" player={computer} active={state.current === 1} color={colors.tangerine} />
      <ComputerCards count={computer.hand.length} />

      {/* middle: message, piles, last move */}
      <View style={styles.table}>
        <Text style={styles.status}>{statusText(state, myTurn)}</Text>

        <View style={styles.piles}>
          <Pressable onPress={g.draw} style={styles.pile}>
            <Card faceDown size={pileSize} />
            <Text style={styles.pileLabel}>Draw ({state.draw.length})</Text>
          </Pressable>
          <View style={styles.pile}>
            <Animated.View key={top.id + state.discard.length} entering={ZoomIn.duration(250)}>
              <Card card={top} size={pileSize} />
            </Animated.View>
            <Text style={styles.pileLabel}>Discard</Text>
          </View>
        </View>

        <View>
          {!!state.chosenSuit && (
            <Text style={styles.chip}>Suit: {SUIT_SYMBOL[state.chosenSuit]} {SUIT_NAME[state.chosenSuit]}</Text>
          )}
          <Text style={styles.log} numberOfLines={2}>{state.log.slice(-2).join('. ')}</Text>
        </View>
      </View>

      {/* bottom: you */}
      <PlayerRow emoji={player.avatar} player={me} active={myTurn} color={colors.mint} />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0 }}
        contentContainerStyle={styles.hand}
      >
        {hand.map((card) => (
          <View key={card.id} style={styles.handCard}>
            <Card
              card={card}
              playable={myTurn && canPlay(state, card)}
              dimmed={myTurn && !canPlay(state, card)}
              onPress={() => g.playCard(card)}
            />
          </View>
        ))}
      </ScrollView>

      <Button label={drawLabel(state)} onPress={g.draw} disabled={!myTurn} style={styles.drawButton} />

      <SuitPicker visible={!!g.jackCard} onPick={g.chooseSuit} onCancel={g.cancelJack} />
      <ResultModal
        state={state}
        saveStatus={g.saveStatus}
        onNext={g.startNextRound}
        onRestart={g.restart}
        onHome={onHome}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ivory },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 6 },
  link: { fontSize: 16, fontWeight: '700', color: colors.soft },
  round: { fontSize: 17, fontWeight: '800', color: colors.plum },
  playerRow: {
    flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, padding: 8, borderRadius: 20,
    borderWidth: 2.5, borderColor: 'rgba(40,26,53,0.25)',
  },
  activeRow: { borderColor: colors.plum },
  emoji: { fontSize: 30, marginRight: 10 },
  playerName: { fontSize: 17, fontWeight: '800', color: colors.plum },
  playerInfo: { fontSize: 12, color: colors.plum },
  cardCount: { fontSize: 15, fontWeight: '800', color: colors.plum },
  computerCards: { flexDirection: 'row', justifyContent: 'center', height: 56, marginTop: 8 },
  table: {
    flex: 1, marginHorizontal: 16, marginVertical: 10, paddingVertical: 10, paddingHorizontal: 12,
    borderRadius: 28, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'space-evenly',
  },
  status: { fontSize: 15, fontWeight: '800', color: colors.plum, textAlign: 'center' },
  piles: { flexDirection: 'row', justifyContent: 'center' },
  pile: { alignItems: 'center', marginHorizontal: 18 },
  pileLabel: { marginTop: 6, fontSize: 13, fontWeight: '700', color: colors.plum },
  log: { fontSize: 13, color: colors.plum, textAlign: 'center' },
  chip: {
    alignSelf: 'center', marginBottom: 6, paddingHorizontal: 14, paddingVertical: 3, borderRadius: 16,
    overflow: 'hidden', backgroundColor: colors.citrus, fontWeight: '800', color: colors.plum, fontSize: 14,
  },
  hand: { paddingHorizontal: 16, paddingTop: 18, paddingBottom: 6 },
  handCard: { marginRight: 8 },
  drawButton: { marginHorizontal: 16, marginBottom: 10, marginTop: 4 },
});
