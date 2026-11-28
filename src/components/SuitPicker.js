// SuitPicker.js - popup shown after you play a Jack: tap the suit you want next.
import React from 'react';
import { Modal, Pressable, Text, View, StyleSheet } from 'react-native';
import Button from './Button';
import { colors } from '../theme';
import { SUITS, SUIT_SYMBOL, SUIT_NAME } from '../game/constants';

export default function SuitPicker({ visible, onPick, onCancel }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.box}>
          <Text style={styles.title}>Choose a suit</Text>
          <View style={styles.grid}>
            {SUITS.map((suit) => (
              <Pressable key={suit} style={styles.tile} onPress={() => onPick(suit)}>
                <Text style={[styles.symbol, (suit === 'H' || suit === 'D') && { color: colors.red }]}>
                  {SUIT_SYMBOL[suit]}
                </Text>
                <Text style={styles.name}>{SUIT_NAME[suit]}</Text>
              </Pressable>
            ))}
          </View>
          <Button label="Cancel" color={colors.lavender} onPress={onCancel} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(40,26,53,0.6)', justifyContent: 'center', padding: 24 },
  box: { backgroundColor: colors.ivory, borderRadius: 28, padding: 20, borderWidth: 3, borderColor: colors.plum },
  title: { fontSize: 24, fontWeight: '800', color: colors.plum, textAlign: 'center', marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  tile: {
    width: '46%', margin: '2%', paddingVertical: 14, alignItems: 'center',
    backgroundColor: colors.white, borderRadius: 18, borderWidth: 2, borderColor: colors.plum,
  },
  symbol: { fontSize: 44, color: colors.plum },
  name: { fontSize: 14, fontWeight: '700', color: colors.plum },
});
