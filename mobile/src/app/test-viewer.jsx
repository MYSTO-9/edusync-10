import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  AppState,
  Animated,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowLeft, Clock, AlertTriangle, FileText } from "lucide-react-native";
import { useTheme } from "./_layout";
import { useFonts, Inter_600SemiBold, Inter_700Bold, Inter_400Regular } from "@expo-google-fonts/inter";
import { WebView } from "react-native-webview";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";

export default function TestViewer() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const { testId, title, duration, pdfUrl } = params;
  
  const [timeLeft, setTimeLeft] = useState(parseInt(duration) * 60); // Convert minutes to seconds
  const [isActive, setIsActive] = useState(true);
  const [warningShown, setWarningShown] = useState(false);
  const [appStateActive, setAppStateActive] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const warningTimeoutRef = useRef(null);

  const [fontsLoaded] = useFonts({
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_400Regular,
  });

  useEffect(() => {
    if (fontsLoaded) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
    }
  }, [fontsLoaded]);

  // Timer logic
  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0 && appStateActive) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft => {
          if (timeLeft <= 1) {
            handleTestEnd("Time's up!");
            return 0;
          }
          return timeLeft - 1;
        });
      }, 1000);
    } else if (timeLeft === 0) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, appStateActive]);

  // Timer pulse animation when less than 5 minutes
  useEffect(() => {
    if (timeLeft <= 300 && timeLeft > 0) { // 5 minutes or less
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [timeLeft]);

  // App state monitoring for anti-cheat
  useEffect(() => {
    const handleAppStateChange = (nextAppState) => {
      if (nextAppState === 'background' || nextAppState === 'inactive') {
        setAppStateActive(false);
        if (!warningShown) {
          setWarningShown(true);
          // Start 1-2 minute countdown to auto-end test
          warningTimeoutRef.current = setTimeout(() => {
            handleTestEnd("Test ended due to app switching");
          }, 90000); // 1.5 minutes
        }
      } else if (nextAppState === 'active') {
        setAppStateActive(true);
        if (warningTimeoutRef.current) {
          clearTimeout(warningTimeoutRef.current);
          warningTimeoutRef.current = null;
        }
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription?.remove();
  }, [warningShown]);

  const handleTestEnd = (reason) => {
    setIsActive(false);
    Alert.alert(
      "Test Ended",
      reason,
      [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ],
      { cancelable: false }
    );
  };

  const handleBackPress = () => {
    Alert.alert(
      "End Test",
      "Are you sure you want to end this test? Your progress will be lost.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "End Test",
          style: "destructive",
          onPress: () => router.back(),
        },
      ]
    );
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getTimerColor = () => {
    if (timeLeft <= 60) return theme.colors.danger; // Red for last minute
    if (timeLeft <= 300) return theme.colors.accent; // Orange for last 5 minutes
    return "#FFFFFF";
  };

  if (!fontsLoaded) {
    return null;
  }

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    header: {
      paddingTop: insets.top,
      paddingHorizontal: 20,
      paddingBottom: 16,
    },
    headerContent: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    headerLeft: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
    },
    backButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: "rgba(255, 255, 255, 0.2)",
      justifyContent: "center",
      alignItems: "center",
      marginRight: 16,
    },
    headerTitle: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 18,
      color: "#FFFFFF",
      flex: 1,
    },
    timerContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "rgba(255, 255, 255, 0.2)",
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
    },
    timerText: {
      fontFamily: "Inter_700Bold",
      fontSize: 16,
      marginLeft: 8,
    },
    webViewContainer: {
      flex: 1,
      margin: 16,
      borderRadius: 16,
      overflow: "hidden",
      backgroundColor: theme.colors.surface,
    },
    webView: {
      flex: 1,
    },
    loadingContainer: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: theme.colors.surface,
    },
    loadingText: {
      fontFamily: "Inter_400Regular",
      fontSize: 16,
      color: theme.colors.textSecondary,
      marginTop: 16,
    },
    warningOverlay: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "rgba(0, 0, 0, 0.8)",
    },
    warningCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: 20,
      padding: 24,
      margin: 20,
      alignItems: "center",
    },
    warningIcon: {
      marginBottom: 16,
    },
    warningTitle: {
      fontFamily: "Inter_700Bold",
      fontSize: 20,
      color: theme.colors.text,
      marginBottom: 8,
      textAlign: "center",
    },
    warningText: {
      fontFamily: "Inter_400Regular",
      fontSize: 16,
      color: theme.colors.textSecondary,
      textAlign: "center",
      lineHeight: 24,
    },
    noDocumentContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: 40,
    },
    noDocumentText: {
      fontFamily: "Inter_400Regular",
      fontSize: 16,
      color: theme.colors.textSecondary,
      textAlign: "center",
      marginTop: 16,
    },
  });

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      {/* Header with Gradient */}
      <LinearGradient
        colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
        style={styles.header}
      >
        <Animated.View 
          style={[
            styles.headerContent,
            { opacity: fadeAnim }
          ]}
        >
          <View style={styles.headerLeft}>
            <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
              <ArrowLeft size={20} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle} numberOfLines={1}>{title}</Text>
          </View>
          
          <Animated.View 
            style={[
              styles.timerContainer,
              { transform: [{ scale: pulseAnim }] }
            ]}
          >
            <Clock size={20} color={getTimerColor()} />
            <Text style={[styles.timerText, { color: getTimerColor() }]}>
              {formatTime(timeLeft)}
            </Text>
          </Animated.View>
        </Animated.View>
      </LinearGradient>

      {/* WebView for PDF */}
      <Animated.View 
        style={[
          styles.webViewContainer,
          { opacity: fadeAnim }
        ]}
      >
        {pdfUrl ? (
          <>
            <WebView
              style={styles.webView}
              source={{ uri: pdfUrl }}
              startInLoadingState={true}
              onLoadStart={() => setIsLoading(true)}
              onLoadEnd={() => setIsLoading(false)}
              onError={() => setIsLoading(false)}
              scalesPageToFit={true}
              javaScriptEnabled={true}
              domStorageEnabled={true}
              allowsBackForwardNavigationGestures={false}
            />
            
            {isLoading && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={styles.loadingText}>Loading test document...</Text>
              </View>
            )}
          </>
        ) : (
          <View style={styles.noDocumentContainer}>
            <FileText size={64} color={theme.colors.textTertiary} />
            <Text style={styles.noDocumentText}>
              No test document available
            </Text>
          </View>
        )}
      </Animated.View>

      {/* Anti-cheat Warning Overlay */}
      {warningShown && !appStateActive && (
        <BlurView intensity={20} style={styles.warningOverlay}>
          <View style={styles.warningCard}>
            <View style={styles.warningIcon}>
              <AlertTriangle size={48} color={theme.colors.danger} />
            </View>
            <Text style={styles.warningTitle}>Warning!</Text>
            <Text style={styles.warningText}>
              You switched away from the test app. The test will automatically end in 90 seconds if you don't return to the app.
            </Text>
          </View>
        </BlurView>
      )}
    </View>
  );
}