import React from 'react';
import { useColorScheme } from 'react-native';
import { DarkTheme, DefaultTheme, createStaticNavigation } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RootStack } from './navigation';

const queryClient = new QueryClient();
const NavigationComponent = createStaticNavigation(RootStack);

export function App() {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? DarkTheme : DefaultTheme;

  return (
    <QueryClientProvider client={queryClient}>
      <NavigationComponent theme={theme} />
    </QueryClientProvider>
  );
}