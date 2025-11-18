import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { AuthProvider, useAuth } from '../src/context/authContext';

function RootLayoutNav() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === 'auth';

    if (!user && !inAuthGroup) {
      router.replace('/auth/login');
    } else if (user && inAuthGroup) {
      router.replace('../pokemon');
    }
  }, [user, loading, segments]);

  if (loading) {
    return null;
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#DC0A2D',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen 
        name="auth" 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="pokemon" 
        options={{ headerShown: false }} 
      />
      <Stack.Screen 
        name="pokemon/[id]"
        options={{ title: 'Detalles del Pokémon' }} 
      />
      <Stack.Screen 
        name="pokemon/modal"
        options={{ 
          presentation: 'modal',
          title: 'Crear Pokémon' 
        }} 
      />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}