import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../src/store/authStore';
import { seedAdmin } from '../src/services/api';

export default function IndexScreen() {
  const router = useRouter();
  const { isAuthenticated, isLoading, user } = useAuthStore();

  useEffect(() => {
    // Seed admin on first load
    seedAdmin().catch(() => {});
  }, []);

  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated) {
        if (user?.is_admin) {
          router.replace('/admin');
        } else {
          router.replace('/(tabs)');
        }
      } else {
        router.replace('/login');
      }
    }
  }, [isLoading, isAuthenticated, user]);

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>XDCBIT</Text>
      <ActivityIndicator size="large" color="#00C853" />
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
  logo: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#00C853',
    marginBottom: 32,
  },
});
