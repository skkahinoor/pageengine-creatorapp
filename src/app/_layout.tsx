import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';

import { AuthProvider, useAuth } from '../auth';
import { SplashView } from '../components/SplashView';

SplashScreen.preventAutoHideAsync();

const MIN_SPLASH_MS = 2200;

function Root() {
  const { ready, user } = useAuth();
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  const [waited, setWaited] = useState(false);
  const fontsDone = fontsLoaded || !!fontError;

  useEffect(() => {
    if (!fontsDone) return;
    SplashScreen.hideAsync();
    const timer = setTimeout(() => setWaited(true), MIN_SPLASH_MS);
    return () => clearTimeout(timer);
  }, [fontsDone]);

  if (!fontsDone) return null;
  if (!ready || !waited) return <SplashView />;

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="index" />
      </Stack.Protected>
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="creator" />
      </Stack.Protected>
      <Stack.Protected guard={!user}>
        <Stack.Screen name="login" />
      </Stack.Protected>
    </Stack>
  );
}

export default function Layout() {
  return (
    <AuthProvider>
      <Root />
    </AuthProvider>
  );
}
