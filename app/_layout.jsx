import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RecordsProvider } from '../context/RecordsContext';
import { colors } from '../constants/theme';

// Root layout. It wraps every screen with the SQLite records context,
// then lets Expo Router show the four tabs.
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <RecordsProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="(tabs)" />
        </Stack>
      </RecordsProvider>
    </SafeAreaProvider>
  );
}
