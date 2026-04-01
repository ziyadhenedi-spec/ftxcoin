import React from 'react';
import { Stack } from 'expo-router';

export default function AdminLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#0D1421' },
      }}
    >
      <Stack.Screen name="index" />
    </Stack>
  );
}
