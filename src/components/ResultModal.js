// ResultModal.js - shown when a round ends, and again (with Play again) when the game ends.
import React from 'react';
import { Modal, Text, View, StyleSheet } from 'react-native';
import Button from './Button';
import { colors } from '../theme';
import { ELIMINATION_SCORE } from '../game/constants';

const SAVE_TEXT = {
  saved: 'Result saved to history',
  off: 'Firebase not set up, result not saved',
  error: 'Could not save result',
};

export default function ResultModal({ state, saveStatus, onNext, onRestart, onHome }) {
  if (!state.roundOver) return null;

  const winner = state.players[state.roundWinner];
  let title = `${winner.name} won the round`;
  if (state.gameOver) title = `${state.players[state.gameWinner].name} won the game!`;

  return (
    <Modal visible transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.box}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.sub}>
            {state.roundReason === 'seven' ? 'Played the 7 of Hearts' : 'Emptied their hand'}
          </Text>

          <View style={styles.row}>
            <Text style={[styles.cell, styles.head, { flex: 2 }]}>Player</Text>
            <Text style={[styles.cell, styles.head]}>Round</Text>
            <Text style={[styles.cell, styles.head]}>Total</Text>
          </View>
          {state.players.map((p) => (
            <View key={p.id} style={styles.row}>
              <Text style={[styles.cell, { flex: 2, fontWeight: '800' }]}>
                {p.name}{p.eliminated ? ' (out)' : ''}
              </Text>
              <Text style={styles.cell}>+{state.roundScores[p.id]}</Text>
              <Text style={[styles.cell, p.eliminated && { color: colors.red }]}>
                {p.score}/{ELIMINATION_SCORE}
              </Text>
            </View>
          ))}

          {state.gameOver ? (
            <>
              {!!SAVE_TEXT[saveStatus] && <Text style={styles.save}>{SAVE_TEXT[saveStatus]}</Text>}
              <Button label="Play again" onPress={onRestart} style={styles.button} />
              <Button label="Home" color={colors.lavender} onPress={onHome} style={styles.button} />
            </>
          ) : (
            <Button label="Next round" onPress={onNext} style={styles.button} />
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(40,26,53,0.6)', justifyContent: 'center', padding: 20 },
  box: { backgroundColor: colors.ivory, borderRadius: 28, padding: 20, borderWidth: 3, borderColor: colors.plum },
  title: { fontSize: 25, fontWeight: '800', color: colors.plum, textAlign: 'center' },
  sub: { color: colors.soft, textAlign: 'center', marginTop: 2, marginBottom: 14, fontSize: 15 },
  row: { flexDirection: 'row', paddingVertical: 7 },
  cell: { flex: 1, color: colors.plum, fontSize: 16 },
  head: { color: colors.soft, fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  save: { textAlign: 'center', color: colors.soft, marginTop: 10 },
  button: { marginTop: 10 },
});
