// config.js - paste your Firebase web-app settings here (Firebase console ->
// Project settings -> Your apps -> Web app -> SDK setup and configuration).
// Create a Firestore database (test mode is fine for the demo) in the same project.
export const firebaseConfig = {
  apiKey: 'AIzaSyBb7OR_C5Iz56QsOY-7NY6IJ0gu7HZ4i-U',
  authDomain: 'smd-project-e7b1b.firebaseapp.com',
  projectId: 'smd-project-e7b1b',
  storageBucket: 'smd-project-e7b1b.firebasestorage.app',
  messagingSenderId: '797936980199',
  appId: '1:797936980199:web:9bceaee1989c73c16fd242',
};

// The app still runs perfectly while these are placeholders - history just
// shows a "Firebase not configured" message instead of saving.
export const isFirebaseConfigured = !firebaseConfig.apiKey.startsWith('PASTE');
