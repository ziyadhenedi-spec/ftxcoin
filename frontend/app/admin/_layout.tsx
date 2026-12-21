// @ts-nocheck
/**
 * RECONSTRUCTED FILE - NOT THE ORIGINAL SOURCE.
 * Rebuilt from the minified production bundle published at ftxcoin.pages.dev (Cloudflare Pages,
 * entry-2640dac0aa4987594aba1476c1668c40.js, April 2026), module id 919 (app/admin/_layout.tsx).
 * No source maps existed: names of local variables/functions were re-derived mechanically,
 * comments and type annotations are lost. Logic, JSX structure, styles and strings come from the bundle.
 */
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { loadAsync } from 'expo-font';
import { FontAwesome, Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';

export default function AdminLayout() {
  const [flag1, setFlag1] = useState(false);
  useEffect(() => {
    !(async function () {
      try {
        await loadAsync(Object.assign({}, Ionicons.font, FontAwesome.font));
        setFlag1(true);
      } catch (e) {
        console.warn('Admin font loading error:', e);
        setFlag1(true);
      }
    })();
  }, []);
  return flag1 ? (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#0D1421' } }}>
      <Stack.Screen name="index" />
    </Stack>
  ) : (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#00A3FF" />
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0D1421',
  },
});
