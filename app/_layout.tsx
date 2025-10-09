import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import React, { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';

// Apollo + Auth providers for the app
import { ApolloProvider } from '@apollo/client/react';
import client from '../src/graphql/client';
import { AuthProvider, useAuth } from '../src/context/AuthContext';

function AuthGuard() {
  const router = useRouter();
  const segments = useSegments();
  const { token, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;

    // Determine which route segment we're on
    const onLoginRoute = segments && segments.length > 0 && segments[0] === 'login';

    // If the user is authenticated and somehow landed on /login, send them to /home
    if (token && onLoginRoute) {
      try {
        router.replace('/home');
      } catch (e) {
        // ignore
      }
      return;
    }

    // If the user is NOT authenticated and they're not on the login screen,
    // redirect them to /login. This covers logout flows where we clear token
    // and need to send the user back to the login page.
    if (!token && !onLoginRoute) {
      try {
        router.replace('/login');
      } catch (e) {
        // ignore
      }
    }
  }, [token, isLoading, segments, router]);

  return null;
}

export default function RootLayout() {
  // Force dark mode UI per request
  const colorScheme = 'dark';
  // We render a brief full-screen loader while the auth provider checks stored credentials
  // to avoid flashing the login screen on app start.
  const AuthLoader: React.FC = () => {
    const { isLoading } = useAuth();
    if (isLoading) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5' }}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      );
    }
    return null;
  };

  return (
  <ThemeProvider value={DarkTheme}>
      <ApolloProvider client={client}>
        <AuthProvider>
          <AuthGuard />
            <AuthLoader />
            <Stack>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="login" options={{ headerShown: false }} />
            <Stack.Screen name="home" options={{ headerShown: false }} />
          </Stack>
          <StatusBar style="light" />
        </AuthProvider>
      </ApolloProvider>
    </ThemeProvider>
  );
}
