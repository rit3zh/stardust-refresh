import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import type { FC } from 'react';
import { Appearance } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-splash-overlay';
import { PALETTE } from '@/constants/palette.const';

SplashScreen.preventAutoHideAsync();
if (process.env.EXPO_OS !== 'web') Appearance.setColorScheme('dark');

const RootLayout: FC = () => (
  <ThemeProvider value={DarkTheme}>
    <AnimatedSplashOverlay />
    <Stack
      screenOptions={{
        headerShown: false,
        statusBarStyle: 'light',
        contentStyle: { backgroundColor: PALETTE.background },
      }}
    />
  </ThemeProvider>
);

export default RootLayout;
