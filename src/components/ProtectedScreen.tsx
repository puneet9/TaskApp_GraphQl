import React, { ReactNode, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'expo-router';

interface Props {
  children: ReactNode;
}

const ProtectedScreen: React.FC<Props> = ({ children }) => {
  const { isLoading, token } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !token) {
      try {
        router.replace('/login');
      } catch (e) {
        // ignore
      }
    }
  }, [isLoading, token, router]);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (!token) {
    // If not authenticated and not loading, the effect will redirect; render nothing
    return null;
  }

  return <>{children}</>;
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
});

export default ProtectedScreen;
