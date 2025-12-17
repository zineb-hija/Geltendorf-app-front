import * as Sentry from '@sentry/react-native';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect, useRef } from 'react';
import { AppState, LogBox } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { MainApp } from './src';
import { auth } from './src/auth';
import { namespace, secrets } from './src/config/secrets';
import { createFetchWithTimeout } from './src/helpers/fetchWithTimeout';

const sentryApi = secrets[namespace]?.sentryApi;
const hasSentry = Boolean(sentryApi && sentryApi.dsn);

if (hasSentry) {
  Sentry.init({
    dsn: sentryApi.dsn,
    enabled: !__DEV__,
  });
}

// Garde l'écran de splash visible pendant le chargement
SplashScreen.preventAutoHideAsync();

const App = () => {
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    // Suppress known render-html/table plugin warning about defaultProps on function components
    if (__DEV__) {
      LogBox.ignoreLogs([
        'HTMLTable: Support for defaultProps will be removed from function components',
        'Support for defaultProps will be removed from function components in a future major release'
      ]);
    }
    // Test de connectivité simple
    const testConnectivity = async () => {
      const cfg = secrets[namespace];
      const testUrl = `${cfg.serverUrl}/health`; // ou un endpoint simple
      console.log('🔍 Test de connectivité vers:', testUrl);
      
      try {
        const fetchWithTimeout = createFetchWithTimeout(5000);
        const response = await fetchWithTimeout(testUrl, { 
          method: 'GET'
        });
        console.log('✅ Connectivity test - Status:', response.status);
      } catch (err) {
        console.log('❌ Connectivity test failed:', err.message);
        console.log('💡 Make sure your backend is running on', cfg.serverUrl);
        console.log('💡 On a physical device, add "backendHost": "YOUR_PC_IP" in app.json -> expo.extra');
      }
    };
    
    testConnectivity();
    
    // Réexécute auth() quand l'app revient au premier plan
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        auth();
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <GestureHandlerRootView>
      <MainApp />
    </GestureHandlerRootView>
  );
};

export default hasSentry ? Sentry.wrap(App) : App;
