import { Stack } from 'expo-router';
import { COLORS } from '@/src/constants/theme';

export default function RunLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        contentStyle: { backgroundColor: COLORS.background },
        gestureEnabled: false, // Prevent back swipe during run
      }}
    />
  );
}
