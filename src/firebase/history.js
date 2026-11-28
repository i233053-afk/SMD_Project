// history.js - saves finished games to Firestore and reads them back (bonus task).
// Everything is wrapped so a missing config or no internet can never crash the app.
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  initializeFirestore, getFirestore, collection, addDoc, getDocs, query, orderBy, limit,
} from 'firebase/firestore';
import { firebaseConfig, isFirebaseConfigured } from './config';

let db = null;

function getDb() {
  if (db) return db;
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  try {
    // Long polling is the most reliable transport inside React Native.
    db = initializeFirestore(app, { experimentalAutoDetectLongPolling: true });
  } catch (e) {
    db = getFirestore(app); // already initialised (e.g. fast refresh)
  }
  return db;
}

// game = { winnerName, humanWon, rounds, standings: [{name, score, eliminated}] }
export async function saveGame(game) {
  if (!isFirebaseConfigured) return { ok: false, reason: 'not-configured' };
  try {
    await addDoc(collection(getDb(), 'games'), { ...game, createdAt: Date.now() });
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: 'error', message: String(e?.message ?? e) };
  }
}

export async function loadGames() {
  if (!isFirebaseConfigured) return { ok: false, reason: 'not-configured', games: [] };
  try {
    const q = query(collection(getDb(), 'games'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return { ok: true, games: snap.docs.map((d) => ({ id: d.id, ...d.data() })) };
  } catch (e) {
    return { ok: false, reason: 'error', message: String(e?.message ?? e), games: [] };
  }
}
