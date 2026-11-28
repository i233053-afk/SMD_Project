// Button.js - the one rounded button used everywhere.
import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { colors } from '../theme';

export default function Button({ label, onPress, color = colors.citrus, disabled, style }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: color },
        pressed && { transform: [{ scale: 0.97 }] },
        disabled && { opacity: 0.4 },
        style,
      ]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 2.5,
    borderBottomWidth: 5, // thicker bottom edge gives a little depth
    borderColor: colors.plum,
  },
  label: { fontSize: 18, fontWeight: '800', color: colors.plum },
});
