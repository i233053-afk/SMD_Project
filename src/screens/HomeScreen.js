// HomeScreen.js - type your name, pick an emoji avatar, then press Play.
import React from 'react';
import { ScrollView, Pressable, Text, TextInput, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated'; // the animation package
import Button from '../components/Button';
import { colors } from '../theme';

const AVATARS = ['🦊', '🐼', '🐸', '🦁', '🐙', '🐧', '🦄', '🐯'];

export default function HomeScreen({ player, setPlayer, onPlay, onHistory }) {
  const hasName = player.name.trim().length > 0;

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Animated.View entering={FadeInDown.duration(500)} style={styles.header}>
          <Text style={styles.title}>502</Text>
          <Text style={styles.subtitle}>You vs the computer</Text>
        </Animated.View>

        {/* live preview of your player */}
        <View style={styles.preview}>
          <Text style={styles.previewEmoji}>{player.avatar}</Text>
          <Text style={styles.previewName}>{hasName ? player.name : 'Your name'}</Text>
        </View>

        <Text style={styles.label}>Your name</Text>
        <TextInput
          style={styles.input}
          value={player.name}
          onChangeText={(name) => setPlayer({ ...player, name })}
          placeholder="Type your name"
          placeholderTextColor="rgba(40,26,53,0.4)"
          maxLength={12}
        />

        <Text style={styles.label}>Choose your avatar</Text>
        <View style={styles.avatars}>
          {AVATARS.map((emoji) => (
            <Pressable
              key={emoji}
              onPress={() => setPlayer({ ...player, avatar: emoji })}
              style={[styles.avatar, player.avatar === emoji && styles.avatarSelected]}
            >
              <Text style={styles.avatarEmoji}>{emoji}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.buttons}>
          <Button label="Play" onPress={onPlay} disabled={!hasName} />
          <Button label="Game history" color={colors.lavender} onPress={onHistory} style={{ marginTop: 12 }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ivory },
  content: { padding: 20 },
  header: { alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 72, fontWeight: '900', color: colors.plum },
  subtitle: { fontSize: 16, color: colors.soft },
  preview: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.mint, borderRadius: 24,
    padding: 16, borderWidth: 3, borderColor: colors.plum,
  },
  previewEmoji: { fontSize: 52, marginRight: 14 },
  previewName: { fontSize: 26, fontWeight: '800', color: colors.plum, flex: 1 },
  label: { fontSize: 16, fontWeight: '800', color: colors.plum, marginTop: 20, marginBottom: 8 },
  input: {
    backgroundColor: colors.white, borderRadius: 16, borderWidth: 2.5, borderColor: colors.plum,
    padding: 14, fontSize: 18, fontWeight: '700', color: colors.plum,
  },
  avatars: { flexDirection: 'row', flexWrap: 'wrap' },
  avatar: {
    width: 66, height: 66, margin: 5, borderRadius: 33, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.white, borderWidth: 2.5, borderColor: 'rgba(40,26,53,0.15)',
  },
  avatarSelected: { backgroundColor: colors.citrus, borderColor: colors.plum },
  avatarEmoji: { fontSize: 34 },
  buttons: { marginTop: 26 },
});
