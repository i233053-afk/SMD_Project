// Card.js - draws one playing card (face up or face down).
import React from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { colors } from '../theme';
import { SUIT_SYMBOL } from '../game/constants';

// size "md" is used in the hand, "lg" on the table
export default function Card({ card, faceDown, playable, dimmed, size = 'md', onPress }) {
  const big = size === 'lg';

  if (faceDown) {
    // "sm" is the tiny face-down card used for the computer's hand
    return (
      <View style={[styles.card, big && styles.big, size === 'sm' && styles.small, styles.back]}>
        {size !== 'sm' && <Text style={styles.backText}>502</Text>}
      </View>
    );
  }

  const color = card.suit === 'H' || card.suit === 'D' ? colors.red : colors.plum;
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        big && styles.big,
        playable && styles.playable,
        dimmed && { opacity: 0.45 },
      ]}
    >
      <Text style={[styles.rank, big && { fontSize: 30 }, { color }]}>{card.rank}</Text>
      <Text style={[styles.suit, big && { fontSize: 44 }, { color }]}>{SUIT_SYMBOL[card.suit]}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 62,
    height: 88,
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(40,26,53,0.2)',
    padding: 6,
  },
  big: { width: 86, height: 120 },
  small: { width: 38, height: 54, borderRadius: 8, borderWidth: 2, padding: 0 },
  playable: { borderColor: colors.plum, transform: [{ translateY: -12 }] },
  rank: { fontSize: 22, fontWeight: '800' },
  suit: { position: 'absolute', right: 8, bottom: 6, fontSize: 30 },
  back: { backgroundColor: colors.plum, borderColor: colors.lavender, alignItems: 'center', justifyContent: 'center' },
  backText: { color: colors.citrus, fontSize: 22, fontWeight: '800' },
});
