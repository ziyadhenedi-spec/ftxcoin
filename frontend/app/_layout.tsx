// @ts-nocheck
/**
 * RECONSTRUCTED FILE - NOT THE ORIGINAL SOURCE.
 * Rebuilt from the minified production bundle published at ftxcoin.pages.dev (Cloudflare Pages,
 * entry-2640dac0aa4987594aba1476c1668c40.js, April 2026), module id 914 (app/_layout.tsx).
 * No source maps existed: names of local variables/functions were re-derived mechanically,
 * comments and type annotations are lost. Logic, JSX structure, styles and strings come from the bundle.
 */
import { useEffect, useState } from 'react';
import { useFonts } from 'expo-font';
import { FontAwesome, Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useAuthStore } from '../src/store/authStore';
import { useSettingsStore } from '../src/store/settingsStore';

export default function RootLayout() {
  const { loadUser: loadUser } = useAuthStore(),
    { fetchSettings: fetchSettings } = useSettingsStore(),
    [flag1, setFlag1] = useState(false),
    [fontsLoaded, fontError] = useFonts(Object.assign({}, Ionicons.font, FontAwesome.font));
  useEffect(() => {
    fontError && console.warn('Font loading error:', fontError);
  }, [fontError]);
  useEffect(() => {
    (fontsLoaded || fontError) && (SplashScreen.hideAsync().catch(() => {}), setFlag1(true));
  }, [fontsLoaded, fontError]);
  useEffect(() => {
    loadUser();
    fetchSettings();
  }, []);
  return flag1 ? (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#0D1421' } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="admin" />
      </Stack>
    </>
  ) : null;
}

SplashScreen.preventAutoHideAsync();
