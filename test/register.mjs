// Lets plain Node run the game files, which import without ".js" (Expo/Metro style).
import { register } from 'node:module';
register('./hooks.mjs', import.meta.url);
