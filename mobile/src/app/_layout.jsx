import { useAuth } from "@/utils/auth/useAuth";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, createContext, useContext } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useColorScheme } from "react-native";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      cacheTime: 1000 * 60 * 30, // 30 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Create theme context for EduSync
const ThemeContext = createContext();

export function useTheme() {
  return useContext(ThemeContext);
}

function ThemeProvider({ children }) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const theme = {
    isDark,
    colors: {
      // Background colors with premium gradients
      background: isDark ? "#0B0B0B" : "#F8FAFC",
      surface: isDark ? "#1A1A1A" : "#FFFFFF",
      surfaceElevated: isDark ? "#1E1E1E" : "#FFFFFF",
      surfaceHighest: isDark ? "#262626" : "#F8FAFC",

      // Text colors
      text: isDark ? "#FFFFFF" : "#1E293B",
      textSecondary: isDark ? "#BEBEBE" : "#64748B",
      textTertiary: isDark ? "#8A8A8A" : "#94A3B8",

      // Border colors with glassmorphism
      border: isDark ? "#2A2A2A" : "#E2E8F0",
      borderLight: isDark ? "#1E1E1E" : "#F1F5F9",

      // EduSync brand colors
      primary: "#6366F1",
      primaryLight: "#A5B4FC",
      secondary: "#10B981",
      accent: "#F59E0B",
      danger: "#EF4444",

      // Glassmorphism colors
      glass: isDark ? "rgba(30, 30, 30, 0.8)" : "rgba(255, 255, 255, 0.8)",
      glassBlur: isDark ? "rgba(0, 0, 0, 0.3)" : "rgba(255, 255, 255, 0.3)",

      // Gradient colors
      gradientStart: "#6366F1",
      gradientEnd: "#8B5CF6",

      // Status bar style
      statusBarStyle: isDark ? "light" : "dark",
    },
  };

  return (
    <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>
  );
}

export default function RootLayout() {
  const { initiate, isReady } = useAuth();

  useEffect(() => {
    initiate();
  }, [initiate]);

  useEffect(() => {
    if (isReady) {
      SplashScreen.hideAsync();
    }
  }, [isReady]);

  if (!isReady) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ThemeProvider>
          <Stack
            screenOptions={{ headerShown: false }}
            initialRouteName="dashboard"
          >
            <Stack.Screen name="dashboard" />
            <Stack.Screen name="test-viewer" />
            <Stack.Screen name="teacher-panel" />
          </Stack>
        </ThemeProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
