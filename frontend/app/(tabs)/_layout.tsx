// @ts-nocheck
/**
 * RECONSTRUCTED FILE - NOT THE ORIGINAL SOURCE.
 * Rebuilt from the minified production bundle published at ftxcoin.pages.dev (Cloudflare Pages,
 * entry-2640dac0aa4987594aba1476c1668c40.js, April 2026), module id 10 (app/(tabs)/_layout.tsx).
 * No source maps existed: names of local variables/functions were re-derived mechanically,
 * comments and type annotations are lost. Logic, JSX structure, styles and strings come from the bundle.
 */
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { loadAsync } from 'expo-font';
import { FontAwesome, Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useLanguageStore } from '../../src/store/languageStore';

export default function TabLayout() {
  const { t: translate } = useLanguageStore(),
    [flag1, setFlag1] = useState(false);
  useEffect(() => {
    !(async function () {
      try {
        await loadAsync(Object.assign({}, Ionicons.font, FontAwesome.font));
        setFlag1(true);
      } catch (e) {
        console.warn('Font loading error:', e);
        setFlag1(true);
      }
    })();
  }, []);
  return flag1 ? (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: '#00A3FF',
        tabBarInactiveTintColor: '#666',
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: translate('home'),
          tabBarIcon: ({ color: e, size: o }) => <Ionicons name="home" size={o} color={e} />,
        }}
      />
      <Tabs.Screen
        name="markets"
        options={{
          title: translate('market'),
          tabBarIcon: ({ color: e, size: o }) => <Ionicons name="stats-chart" size={o} color={e} />,
        }}
      />
      <Tabs.Screen
        name="futures"
        options={{
          title: translate('futures'),
          tabBarIcon: ({ color: e, size: o }) => <Ionicons name="time" size={o} color={e} />,
        }}
      />
      <Tabs.Screen
        name="perpetual"
        options={{
          title: translate('perpetual'),
          tabBarIcon: ({ color: e, size: o }) => <Ionicons name="trending-up" size={o} color={e} />,
        }}
      />
      <Tabs.Screen
        name="wallet"
        options={{
          title: translate('assets'),
          tabBarIcon: ({ color: e, size: o }) => <Ionicons name="wallet" size={o} color={e} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: translate('profile'),
          tabBarIcon: ({ color: e, size: o }) => <Ionicons name="person" size={o} color={e} />,
        }}
      />
    </Tabs>
  ) : (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#00A3FF" />
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#0D1421',
    borderTopColor: '#1A2332',
    borderTopWidth: 1,
    height: 70,
    paddingBottom: 8,
    paddingTop: 8,
  },
  tabLabel: { fontSize: 12, fontWeight: '500' },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0D1421',
  },
});
