import { registerRootComponent } from 'expo';
import App from './App';
// Registers the background GPS task before the app renders (required by expo-task-manager).
import './src/lib/backgroundLocation';

registerRootComponent(App);
