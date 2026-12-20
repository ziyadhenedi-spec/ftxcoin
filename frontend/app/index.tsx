// @ts-nocheck
/**
 * RECONSTRUCTED FILE - NOT THE ORIGINAL SOURCE.
 * Rebuilt from the minified production bundle published at ftxcoin.pages.dev (Cloudflare Pages,
 * entry-2640dac0aa4987594aba1476c1668c40.js, April 2026), module id 921 (app/index.tsx).
 * No source maps existed: names of local variables/functions were re-derived mechanically,
 * comments and type annotations are lost. Logic, JSX structure, styles and strings come from the bundle.
 */
import { useEffect } from 'react';
import { ActivityIndicator, Image, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../src/store/authStore';

export default function Index() {
  const router = useRouter(),
    { isAuthenticated: isAuthenticated, isLoading: isLoading, user: user } = useAuthStore();
  useEffect(() => {
    (async () => {
      try {
        const { seedAdmin: e } = await import('../src/services/api');
        await e();
      } catch {}
    })();
  }, []);
  useEffect(() => {
    isLoading ||
      (isAuthenticated
        ? user?.is_admin
          ? router.replace('/admin')
          : router.replace('/(tabs)')
        : router.replace('/login'));
  }, [isLoading, isAuthenticated, user]);
  return (
    <View style={styles.container}>
      <Image source={{ uri: '/logo.png' }} style={styles.logoImage} resizeMode="contain" />
      <ActivityIndicator size="large" color="#00A3FF" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D1421',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoImage: { width: 300, height: 150, marginBottom: 32 },
});
