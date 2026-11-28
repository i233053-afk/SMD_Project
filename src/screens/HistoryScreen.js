// HistoryScreen.js - past games, loaded from Firebase Firestore (bonus task).
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Text, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../components/Button';
import { loadGames } from '../firebase/history';
import { colors } from '../theme';

export default function HistoryScreen({ onBack }) {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  async function load() {
    setLoading(true);
    const result = await loadGames();
    setGames(result.games);
    if (result.reason === 'not-configured') setMessage('Firebase is not set up yet. Add your keys in src/firebase/config.js');
    else if (!result.ok) setMessage('Could not load history. Check your internet and Firebase rules.');
    else if (result.games.length === 0) setMessage('No games yet. Finish a game and it will appear here.');
    else setMessage('');
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const renderGame = ({ item }) => (
    <View style={[styles.item, { backgroundColor: item.humanWon ? colors.citrus : colors.tangerine }]}>
      <Text style={styles.emoji}>{item.avatar ?? '🙂'}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.result}>{item.humanWon ? 'You won' : 'You lost'}</Text>
        <Text style={styles.detail}>
          {item.standings.map((s) => `${s.name} ${s.score}`).join('  vs  ')}
        </Text>
        <Text style={styles.detail}>
          {new Date(item.createdAt).toLocaleString()} · {item.rounds} rounds
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.title}>Game history</Text>
      {loading ? (
        <ActivityIndicator size="large" color={colors.plum} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={games}
          keyExtractor={(game) => game.id}
          renderItem={renderGame}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={<Text style={styles.message}>{message}</Text>}
        />
      )}
      <View style={styles.buttons}>
        <Button label="Refresh" color={colors.lavender} onPress={load} style={{ flex: 1, marginRight: 10 }} />
        <Button label="Back" onPress={onBack} style={{ flex: 1 }} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ivory },
  title: { fontSize: 30, fontWeight: '900', color: colors.plum, textAlign: 'center', marginTop: 10 },
  item: {
    flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 20, marginBottom: 12,
    borderWidth: 2.5, borderColor: colors.plum,
  },
  emoji: { fontSize: 36, marginRight: 12 },
  result: { fontSize: 19, fontWeight: '800', color: colors.plum },
  detail: { fontSize: 13, color: colors.plum, marginTop: 2 },
  message: { textAlign: 'center', color: colors.soft, fontSize: 16, marginTop: 40, paddingHorizontal: 20 },
  buttons: { flexDirection: 'row', padding: 16 },
});
