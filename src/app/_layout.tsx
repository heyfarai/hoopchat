import '../global.css';
import { Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { OverlayProvider } from 'stream-chat-expo';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { DevUserToggle } from '../components/DevUserToggle';
import { NotificationProvider } from '../components/NotificationProvider';

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <OverlayProvider>
          <NotificationProvider>
            <Stack>
              <Stack.Screen name="index" options={{ headerShown: false }} />
              <Stack.Screen name="(auth)" options={{ headerShown: false }} />
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="modals" options={{ presentation: 'modal' }} />
            </Stack>
            <DevUserToggle />
          </NotificationProvider>
        </OverlayProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}