// TitleScreen.js - the first screen: game title and a Start button.
import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Button from '../components/Button';
import { colors } from '../theme';

export default function TitleScreen({ onStart }) {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.center}>
        <Text style={styles.suits}>♠ ♥ ♦ ♣</Text>
        <Animated.Text entering={FadeInDown.duration(600)} style={styles.title}>502</Animated.Text>
        <Animated.Text entering={FadeInDown.delay(200).duration(600)} style={styles.subtitle}>
          The Card Game
        </Animated.Text>
      </View>
      <View style={styles.bottom}>
        <Button label="Start" onPress={onStart} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ivory },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  suits: { fontSize: 32, color: colors.tangerine, letterSpacing: 8 },
  title: { fontSize: 110, fontWeight: '900', color: colors.plum, lineHeight: 120 },
  subtitle: { fontSize: 20, fontWeight: '700', color: colors.soft, letterSpacing: 3 },
  bottom: { padding: 24, paddingBottom: 40 },
});
