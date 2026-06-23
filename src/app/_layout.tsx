import { Stack } from 'expo-router';
import { HealthProvider } from '../context/HealthContext';
import { AuthProvider } from '../context/AuthContext';
import { View, Platform } from 'react-native';
import { configureReanimatedLogger, ReanimatedLogLevel } from 'react-native-reanimated';
import '../global.css';

// Disable strict mode for Reanimated to silence false-positive warnings during complex SVG/Scroll animations
configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});

export default function RootLayout() {
  return (
    <AuthProvider>
      <HealthProvider>
        <View style={{ flex: 1, backgroundColor: '#000' }}>
          <View style={Platform.OS === 'web' ? { flex: 1, width: '100%', maxWidth: 450, alignSelf: 'center', overflow: 'hidden', backgroundColor: '#0B0F17' } : { flex: 1 }}>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#0B0F17' } }}>
              <Stack.Screen name="auth" />
              <Stack.Screen name="index" />
              <Stack.Screen name="onboarding" />
            </Stack>
          </View>
        </View>
      </HealthProvider>
    </AuthProvider>
  );
}
