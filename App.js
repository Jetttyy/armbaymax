import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { HealthProvider } from './src/context/HealthContext';
import AppNavigator from './src/navigation/AppNavigator';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function App() {
  return (
    <SafeAreaProvider>
      <HealthProvider>
        <StatusBar style="light" />
        <AppNavigator />
      </HealthProvider>
    </SafeAreaProvider>
  );
}
