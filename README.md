# 502 (React Native / Expo)

A 1 vs 1 mobile version of the **502** card game: you against the computer.
Rules follow the original: https://502-game.vercel.app/rules

## Run it
```bash
npm install
npx expo start        # scan the QR code with Expo Go
npm test              # rule scenarios + 2,000 simulated games
```

## package.json: what each package is for
| Package | Used for |
|---|---|
| `react-native-reanimated` | animations (title fade-in, card landing on the discard pile) |
| `react-native-safe-area-context` | keeps screens away from the notch |
| `firebase` | bonus: game history in Firestore |
| `expo`, `expo-status-bar`, `react`, `react-native` | the base of every Expo app |

## Firebase score history (bonus)
1. Firebase console -> create a project -> add a **Web app** -> copy the config.
2. Build -> **Firestore Database** -> create (test mode is fine for the demo).
3. Paste the config into `src/firebase/config.js`.
When a game ends it is saved to the `games` collection; the **Game history** screen reads it.
Without keys the app still works and says "Firebase is not set up yet".

## Files (explain these in the viva)
| File | What it does |
|---|---|
| `index.js` | Starts the app. |
| `App.js` | Chooses the screen (home / game / history) and keeps the player's name + avatar. |
| `src/theme.js` | The six colors. |
| **Game rules (no React)** | |
| `src/game/constants.js` | Suits, ranks, 7 cards each, 502 limit, penalties, card points. |
| `src/game/deck.js` | Builds the 52-card deck and shuffles it. |
| `src/game/rules.js` | **All the rules**: dealing, which cards can be played, 2 / Ace of Spades / 8 / Jack / 7♥, drawing, scoring, elimination. |
| `src/game/bot.js` | The computer's move: play a legal card, otherwise draw. |
| `src/hooks/useGame.js` | Connects the rules to React: state, computer's turn timer, Jack waiting for a suit, saving the result. |
| **Screens** | |
| `src/screens/TitleScreen.js` | First screen: game title and a Start button. |
| `src/screens/HomeScreen.js` | Name, avatar, Play, History. |
| `src/screens/GameScreen.js` | The table: computer, draw/discard piles, you, your hand. |
| `src/screens/HistoryScreen.js` | Past games from Firebase. |
| **Small parts** | |
| `src/components/Card.js` | One playing card (face up or down). |
| `src/components/Button.js` | The rounded button. |
| `src/components/SuitPicker.js` | Popup to choose a suit after a Jack. |
| `src/components/ResultModal.js` | Round result and game result (Next round / Play again / Home). |
| `src/firebase/config.js`, `history.js` | Firebase keys; `saveGame()` and `loadGames()`. |
| `test/` | Checks every rule from the rules page and plays 2,000 full games. |

## How the rules work
`rules.js` stores what the current player must deal with in `pendingKind`:
`null` (normal turn), `'two'` (stacked 2s), `'ace'` (Ace of Spades, 5 cards) or `'skip'` (an 8).
While something is pending, `canPlay()` only allows the matching card (2 / any Ace / 8).
Jacks and the 7♥ can be played on anything in a normal turn. After a Jack, `chosenSuit` forces the next suit.
