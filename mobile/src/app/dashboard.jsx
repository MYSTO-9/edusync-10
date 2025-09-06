import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import {
  BookOpen,
  Clock,
  Play,
  CheckCircle,
  Circle,
  GraduationCap,
  ArrowRight,
} from "lucide-react-native";
import { useTheme } from "./_layout";
import { useFonts, Inter_600SemiBold, Inter_700Bold, Inter_400Regular } from "@expo-google-fonts/inter";
import { useQuery } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";

export default function Dashboard() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [logoTaps, setLogoTaps] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  const [fontsLoaded] = useFonts({
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_400Regular,
  });

  // Fetch tests from backend
  const { data: tests = [], isLoading: testsLoading, refetch: refetchTests } = useQuery({
    queryKey: ['tests'],
    queryFn: async () => {
      const response = await fetch('/api/tests');
      if (!response.ok) throw new Error('Failed to fetch tests');
      return response.json();
    }
  });

  // Fetch subjects and chapters from backend
  const { data: subjects = [], isLoading: subjectsLoading, refetch: refetchSubjects } = useQuery({
    queryKey: ['subjects'],
    queryFn: async () => {
      const response = await fetch('/api/subjects');
      if (!response.ok) throw new Error('Failed to fetch subjects');
      return response.json();
    }
  });

  useEffect(() => {
    if (fontsLoaded) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [fontsLoaded]);

  const handleLogoTap = () => {
    setLogoTaps(prev => {
      const newCount = prev + 1;
      if (newCount >= 5) {
        router.push('/teacher-panel');
        return 0;
      }
      return newCount;
    });
    
    // Reset tap count after 2 seconds
    setTimeout(() => setLogoTaps(0), 2000);
  };

  const handleTestPress = (test) => {
    router.push({
      pathname: '/test-viewer',
      params: { 
        testId: test.id,
        title: test.title,
        duration: test.duration_minutes,
        pdfUrl: test.pdf_url
      }
    });
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchTests(), refetchSubjects()]);
    setRefreshing(false);
  };

  const getProgressPercentage = (chapters) => {
    if (!chapters || chapters.length === 0) return 0;
    const completed = chapters.filter(chapter => chapter.is_completed).length;
    return Math.round((completed / chapters.length) * 100);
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
      paddingTop: insets.top + 20,
      paddingHorizontal: 24,
      paddingBottom: 20,
    },
    headerContent: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    logo: {
      flexDirection: "row",
      alignItems: "center",
    },
    logoText: {
      fontFamily: "Inter_700Bold",
      fontSize: 28,
      color: theme.colors.text,
      marginLeft: 12,
    },
    greeting: {
      fontFamily: "Inter_400Regular",
      fontSize: 16,
      color: theme.colors.textSecondary,
      marginTop: 8,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: 24,
      paddingBottom: insets.bottom + 20,
    },
    section: {
      marginBottom: 32,
    },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 16,
    },
    sectionTitle: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 20,
      color: theme.colors.text,
      marginLeft: 8,
    },
    testCard: {
      borderRadius: 20,
      marginBottom: 16,
      overflow: "hidden",
    },
    testCardContent: {
      padding: 20,
    },
    testTitle: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 18,
      color: "#FFFFFF",
      marginBottom: 8,
    },
    testMeta: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 16,
    },
    testMetaText: {
      fontFamily: "Inter_400Regular",
      fontSize: 14,
      color: "rgba(255, 255, 255, 0.8)",
      marginLeft: 6,
      marginRight: 16,
    },
    testButton: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "rgba(255, 255, 255, 0.2)",
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 12,
      alignSelf: "flex-start",
    },
    testButtonText: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 14,
      color: "#FFFFFF",
      marginRight: 8,
    },
    subjectCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    subjectHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 16,
    },
    subjectTitle: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 16,
      color: theme.colors.text,
    },
    progressContainer: {
      flexDirection: "row",
      alignItems: "center",
    },
    progressText: {
      fontFamily: "Inter_400Regular",
      fontSize: 14,
      color: theme.colors.textSecondary,
      marginRight: 12,
    },
    progressBar: {
      width: 60,
      height: 4,
      backgroundColor: theme.colors.border,
      borderRadius: 2,
    },
    progressFill: {
      height: 4,
      backgroundColor: theme.colors.secondary,
      borderRadius: 2,
    },
    chapterItem: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 8,
    },
    chapterText: {
      fontFamily: "Inter_400Regular",
      fontSize: 14,
      color: theme.colors.text,
      marginLeft: 12,
      flex: 1,
    },
    completedChapterText: {
      color: theme.colors.textSecondary,
      textDecorationLine: "line-through",
    },
    emptyState: {
      alignItems: "center",
      paddingVertical: 32,
    },
    emptyText: {
      fontFamily: "Inter_400Regular",
      fontSize: 16,
      color: theme.colors.textSecondary,
      textAlign: "center",
      marginTop: 12,
    },
  });

  const testGradients = [
    ["#6366F1", "#8B5CF6"],
    ["#F59E0B", "#F97316"],
    ["#10B981", "#059669"],
    ["#EF4444", "#DC2626"],
    ["#8B5CF6", "#A855F7"],
  ];

  return (
    <View style={styles.container}>
      <StatusBar style={theme.colors.statusBarStyle} />
      
      {/* Header with Gradient */}
      <LinearGradient
        colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
        style={styles.header}
      >
        <Animated.View 
          style={[
            styles.headerContent,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
          ]}
        >
          <TouchableOpacity style={styles.logo} onPress={handleLogoTap}>
            <GraduationCap size={32} color="#FFFFFF" />
            <Text style={[styles.logoText, { color: "#FFFFFF" }]}>EduSync</Text>
          </TouchableOpacity>
        </Animated.View>
        <Text style={[styles.greeting, { color: "rgba(255, 255, 255, 0.8)" }]}>
          Welcome back, Student!
        </Text>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Available Tests Section */}
        <Animated.View 
          style={[
            styles.section,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
          ]}
        >
          <View style={styles.sectionHeader}>
            <BookOpen size={24} color={theme.colors.primary} />
            <Text style={styles.sectionTitle}>Available Tests</Text>
          </View>
          
          {testsLoading ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>Loading tests...</Text>
            </View>
          ) : tests.length === 0 ? (
            <View style={styles.emptyState}>
              <BookOpen size={48} color={theme.colors.textTertiary} />
              <Text style={styles.emptyText}>No tests available yet</Text>
            </View>
          ) : (
            tests.map((test, index) => (
              <TouchableOpacity
                key={test.id}
                onPress={() => handleTestPress(test)}
                style={styles.testCard}
              >
                <LinearGradient
                  colors={testGradients[index % testGradients.length]}
                  style={styles.testCardContent}
                >
                  <Text style={styles.testTitle}>{test.title}</Text>
                  <View style={styles.testMeta}>
                    <BookOpen size={16} color="rgba(255, 255, 255, 0.8)" />
                    <Text style={styles.testMetaText}>{test.subject}</Text>
                    <Clock size={16} color="rgba(255, 255, 255, 0.8)" />
                    <Text style={styles.testMetaText}>{test.duration_minutes} min</Text>
                  </View>
                  <TouchableOpacity style={styles.testButton}>
                    <Text style={styles.testButtonText}>Start Test</Text>
                    <ArrowRight size={16} color="#FFFFFF" />
                  </TouchableOpacity>
                </LinearGradient>
              </TouchableOpacity>
            ))
          )}
        </Animated.View>

        {/* Progress Tracker Section */}
        <Animated.View 
          style={[
            styles.section,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
          ]}
        >
          <View style={styles.sectionHeader}>
            <CheckCircle size={24} color={theme.colors.secondary} />
            <Text style={styles.sectionTitle}>Progress Tracker</Text>
          </View>
          
          {subjectsLoading ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>Loading progress...</Text>
            </View>
          ) : subjects.length === 0 ? (
            <View style={styles.emptyState}>
              <CheckCircle size={48} color={theme.colors.textTertiary} />
              <Text style={styles.emptyText}>No subjects added yet</Text>
            </View>
          ) : (
            subjects.map((subject) => {
              const progress = getProgressPercentage(subject.chapters);
              return (
                <View key={subject.id} style={styles.subjectCard}>
                  <View style={styles.subjectHeader}>
                    <Text style={styles.subjectTitle}>{subject.name}</Text>
                    <View style={styles.progressContainer}>
                      <Text style={styles.progressText}>{progress}%</Text>
                      <View style={styles.progressBar}>
                        <View
                          style={[
                            styles.progressFill,
                            { width: `${progress}%` }
                          ]}
                        />
                      </View>
                    </View>
                  </View>
                  
                  {subject.chapters && subject.chapters.map((chapter) => (
                    <View key={chapter.id} style={styles.chapterItem}>
                      {chapter.is_completed ? (
                        <CheckCircle size={20} color={theme.colors.secondary} />
                      ) : (
                        <Circle size={20} color={theme.colors.textTertiary} />
                      )}
                      <Text 
                        style={[
                          styles.chapterText,
                          chapter.is_completed && styles.completedChapterText
                        ]}
                      >
                        {chapter.name}
                      </Text>
                    </View>
                  ))}
                </View>
              );
            })
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}