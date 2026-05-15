import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { CinzelDecorative_400Regular } from '@expo-google-fonts/cinzel-decorative';
import {
  CrimsonText_400Regular,
  CrimsonText_600SemiBold,
  CrimsonText_400Regular_Italic,
} from '@expo-google-fonts/crimson-text';
import { ShareTechMono_400Regular } from '@expo-google-fonts/share-tech-mono';
import { AuthProvider } from '@/src/context/AuthContext';
import { RunProvider } from '@/src/context/RunContext';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    CinzelDecorative_400Regular,
    CrimsonText_400Regular,
    CrimsonText_600SemiBold,
    CrimsonText_400Regular_Italic,
    ShareTechMono_400Regular,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <AuthProvider>
      <RunProvider>
        <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(hub)" />
          <Stack.Screen name="auth" />
          <Stack.Screen name="run" />
        </Stack>
        <StatusBar style="light" backgroundColor="#0a0a0f" />
      </RunProvider>
    </AuthProvider>
  );
}
