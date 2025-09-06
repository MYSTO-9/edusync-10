import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Modal,
  TextInput,
  Alert,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import {
  ArrowLeft,
  Plus,
  BookOpen,
  CheckCircle,
  Settings,
  Trash2,
  Edit3,
  Clock,
  FileText,
  X,
  Save,
} from "lucide-react-native";
import { useTheme } from "./_layout";
import { useFonts, Inter_600SemiBold, Inter_700Bold, Inter_400Regular } from "@expo-google-fonts/inter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import KeyboardAvoidingAnimatedView from "@/components/KeyboardAvoidingAnimatedView";

export default function TeacherPanel() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("tests");
  const [refreshing, setRefreshing] = useState(false);
  
  // Modal states
  const [testModalVisible, setTestModalVisible] = useState(false);
  const [subjectModalVisible, setSubjectModalVisible] = useState(false);
  const [chapterModalVisible, setChapterModalVisible] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(null);
  
  // Form states
  const [testForm, setTestForm] = useState({
    title: "",
    subject: "",
    pdf_url: "",
    duration_minutes: "",
  });
  const [subjectForm, setSubjectForm] = useState({ name: "" });
  const [chapterForm, setChapterForm] = useState({ name: "", subject_id: "" });
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  const [fontsLoaded] = useFonts({
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_400Regular,
  });

  // Fetch tests
  const { data: tests = [], isLoading: testsLoading, refetch: refetchTests } = useQuery({
    queryKey: ['tests'],
    queryFn: async () => {
      const response = await fetch('/api/tests');
      if (!response.ok) throw new Error('Failed to fetch tests');
      return response.json();
    }
  });

  // Fetch subjects
  const { data: subjects = [], isLoading: subjectsLoading, refetch: refetchSubjects } = useQuery({
    queryKey: ['subjects'],
    queryFn: async () => {
      const response = await fetch('/api/subjects');
      if (!response.ok) throw new Error('Failed to fetch subjects');
      return response.json();
    }
  });

  // Create test mutation
  const createTestMutation = useMutation({
    mutationFn: async (testData) => {
      const response = await fetch('/api/tests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testData),
      });
      if (!response.ok) throw new Error('Failed to create test');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['tests']);
      setTestModalVisible(false);
      setTestForm({ title: "", subject: "", pdf_url: "", duration_minutes: "" });
    },
  });

  // Delete test mutation
  const deleteTestMutation = useMutation({
    mutationFn: async (testId) => {
      const response = await fetch(`/api/tests?id=${testId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete test');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['tests']);
    },
  });

  // Create subject mutation
  const createSubjectMutation = useMutation({
    mutationFn: async (subjectData) => {
      const response = await fetch('/api/subjects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subjectData),
      });
      if (!response.ok) throw new Error('Failed to create subject');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['subjects']);
      setSubjectModalVisible(false);
      setSubjectForm({ name: "" });
    },
  });

  // Create chapter mutation
  const createChapterMutation = useMutation({
    mutationFn: async (chapterData) => {
      const response = await fetch('/api/chapters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(chapterData),
      });
      if (!response.ok) throw new Error('Failed to create chapter');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['subjects']);
      setChapterModalVisible(false);
      setChapterForm({ name: "", subject_id: "" });
    },
  });

  // Update chapter completion mutation
  const updateChapterMutation = useMutation({
    mutationFn: async ({ id, is_completed }) => {
      const response = await fetch('/api/chapters', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, is_completed }),
      });
      if (!response.ok) throw new Error('Failed to update chapter');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['subjects']);
    },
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

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchTests(), refetchSubjects()]);
    setRefreshing(false);
  };

  const handleDeleteTest = (testId) => {
    Alert.alert(
      "Delete Test",
      "Are you sure you want to delete this test?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteTestMutation.mutate(testId),
        },
      ]
    );
  };

  const handleCreateTest = () => {
    if (!testForm.title || !testForm.subject || !testForm.pdf_url || !testForm.duration_minutes) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }
    createTestMutation.mutate(testForm);
  };

  const handleCreateSubject = () => {
    if (!subjectForm.name) {
      Alert.alert("Error", "Please enter a subject name");
      return;
    }
    createSubjectMutation.mutate(subjectForm);
  };

  const handleCreateChapter = () => {
    if (!chapterForm.name || !chapterForm.subject_id) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }
    createChapterMutation.mutate(chapterForm);
  };

  const handleToggleChapter = (chapterId, currentStatus) => {
    updateChapterMutation.mutate({
      id: chapterId,
      is_completed: !currentStatus,
    });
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
    headerLeft: {
      flexDirection: "row",
      alignItems: "center",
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
      fontFamily: "Inter_700Bold",
      fontSize: 24,
      color: "#FFFFFF",
    },
    tabContainer: {
      flexDirection: "row",
      backgroundColor: theme.colors.surface,
      marginHorizontal: 24,
      borderRadius: 12,
      padding: 4,
      marginBottom: 20,
    },
    tab: {
      flex: 1,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 8,
      alignItems: "center",
    },
    activeTab: {
      backgroundColor: theme.colors.primary,
    },
    tabText: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 14,
      color: theme.colors.textSecondary,
    },
    activeTabText: {
      color: "#FFFFFF",
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: 24,
      paddingBottom: insets.bottom + 20,
    },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 16,
    },
    sectionTitle: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 18,
      color: theme.colors.text,
    },
    fab: {
      width: 56,
      height: 56,
      borderRadius: 28,
      justifyContent: "center",
      alignItems: "center",
      elevation: 8,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
    },
    testCard: {
      backgroundColor: theme.colors.surface,
      borderRadius: 16,
      padding: 20,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    testHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 12,
    },
    testTitle: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 16,
      color: theme.colors.text,
      flex: 1,
      marginRight: 12,
    },
    deleteButton: {
      padding: 8,
      borderRadius: 8,
      backgroundColor: theme.colors.danger + "20",
    },
    testMeta: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 16,
    },
    testMetaItem: {
      flexDirection: "row",
      alignItems: "center",
    },
    testMetaText: {
      fontFamily: "Inter_400Regular",
      fontSize: 14,
      color: theme.colors.textSecondary,
      marginLeft: 6,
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
    addChapterButton: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.colors.primary + "20",
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
    },
    addChapterText: {
      fontFamily: "Inter_400Regular",
      fontSize: 12,
      color: theme.colors.primary,
      marginLeft: 4,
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
    modalOverlay: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "rgba(0, 0, 0, 0.5)",
    },
    modalContent: {
      backgroundColor: theme.colors.surface,
      borderRadius: 20,
      padding: 24,
      margin: 20,
      width: "90%",
      maxWidth: 400,
    },
    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 20,
    },
    modalTitle: {
      fontFamily: "Inter_700Bold",
      fontSize: 18,
      color: theme.colors.text,
    },
    closeButton: {
      padding: 8,
      borderRadius: 8,
      backgroundColor: theme.colors.border,
    },
    input: {
      backgroundColor: theme.colors.background,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: theme.colors.border,
      fontFamily: "Inter_400Regular",
      fontSize: 16,
      color: theme.colors.text,
    },
    inputLabel: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 14,
      color: theme.colors.text,
      marginBottom: 8,
    },
    modalButtons: {
      flexDirection: "row",
      justifyContent: "flex-end",
      gap: 12,
      marginTop: 20,
    },
    modalButton: {
      paddingHorizontal: 20,
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: "center",
    },
    cancelButton: {
      backgroundColor: theme.colors.border,
    },
    saveButton: {
      backgroundColor: theme.colors.primary,
    },
    modalButtonText: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 14,
    },
    cancelButtonText: {
      color: theme.colors.textSecondary,
    },
    saveButtonText: {
      color: "#FFFFFF",
    },
    emptyState: {
      alignItems: "center",
      paddingVertical: 40,
    },
    emptyText: {
      fontFamily: "Inter_400Regular",
      fontSize: 16,
      color: theme.colors.textSecondary,
      textAlign: "center",
      marginTop: 12,
    },
  });

  return (
    <KeyboardAvoidingAnimatedView style={styles.container} behavior="padding">
      <StatusBar style="light" />
      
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
          <View style={styles.headerLeft}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <ArrowLeft size={20} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Teacher Panel</Text>
          </View>
        </Animated.View>
      </LinearGradient>

      {/* Tab Navigation */}
      <Animated.View 
        style={[
          styles.tabContainer,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
        ]}
      >
        <TouchableOpacity
          style={[styles.tab, activeTab === "tests" && styles.activeTab]}
          onPress={() => setActiveTab("tests")}
        >
          <Text style={[styles.tabText, activeTab === "tests" && styles.activeTabText]}>
            Tests
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "checklist" && styles.activeTab]}
          onPress={() => setActiveTab("checklist")}
        >
          <Text style={[styles.tabText, activeTab === "checklist" && styles.activeTabText]}>
            Checklist
          </Text>
        </TouchableOpacity>
      </Animated.View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {activeTab === "tests" && (
          <Animated.View 
            style={[
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
            ]}
          >
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Manage Tests</Text>
              <LinearGradient
                colors={[theme.colors.primary, theme.colors.primaryLight]}
                style={styles.fab}
              >
                <TouchableOpacity
                  style={{ width: 56, height: 56, justifyContent: "center", alignItems: "center" }}
                  onPress={() => setTestModalVisible(true)}
                >
                  <Plus size={24} color="#FFFFFF" />
                </TouchableOpacity>
              </LinearGradient>
            </View>
            
            {testsLoading ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>Loading tests...</Text>
              </View>
            ) : tests.length === 0 ? (
              <View style={styles.emptyState}>
                <BookOpen size={48} color={theme.colors.textTertiary} />
                <Text style={styles.emptyText}>No tests created yet</Text>
              </View>
            ) : (
              tests.map((test) => (
                <View key={test.id} style={styles.testCard}>
                  <View style={styles.testHeader}>
                    <Text style={styles.testTitle}>{test.title}</Text>
                    <TouchableOpacity
                      style={styles.deleteButton}
                      onPress={() => handleDeleteTest(test.id)}
                    >
                      <Trash2 size={18} color={theme.colors.danger} />
                    </TouchableOpacity>
                  </View>
                  <View style={styles.testMeta}>
                    <View style={styles.testMetaItem}>
                      <BookOpen size={16} color={theme.colors.textSecondary} />
                      <Text style={styles.testMetaText}>{test.subject}</Text>
                    </View>
                    <View style={styles.testMetaItem}>
                      <Clock size={16} color={theme.colors.textSecondary} />
                      <Text style={styles.testMetaText}>{test.duration_minutes} min</Text>
                    </View>
                    <View style={styles.testMetaItem}>
                      <FileText size={16} color={theme.colors.textSecondary} />
                      <Text style={styles.testMetaText}>PDF</Text>
                    </View>
                  </View>
                </View>
              ))
            )}
          </Animated.View>
        )}

        {activeTab === "checklist" && (
          <Animated.View 
            style={[
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
            ]}
          >
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Manage Checklist</Text>
              <LinearGradient
                colors={[theme.colors.secondary, theme.colors.secondary + "CC"]}
                style={styles.fab}
              >
                <TouchableOpacity
                  style={{ width: 56, height: 56, justifyContent: "center", alignItems: "center" }}
                  onPress={() => setSubjectModalVisible(true)}
                >
                  <Plus size={24} color="#FFFFFF" />
                </TouchableOpacity>
              </LinearGradient>
            </View>
            
            {subjectsLoading ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>Loading subjects...</Text>
              </View>
            ) : subjects.length === 0 ? (
              <View style={styles.emptyState}>
                <CheckCircle size={48} color={theme.colors.textTertiary} />
                <Text style={styles.emptyText}>No subjects created yet</Text>
              </View>
            ) : (
              subjects.map((subject) => (
                <View key={subject.id} style={styles.subjectCard}>
                  <View style={styles.subjectHeader}>
                    <Text style={styles.subjectTitle}>{subject.name}</Text>
                    <TouchableOpacity
                      style={styles.addChapterButton}
                      onPress={() => {
                        setSelectedSubject(subject);
                        setChapterForm({ ...chapterForm, subject_id: subject.id });
                        setChapterModalVisible(true);
                      }}
                    >
                      <Plus size={14} color={theme.colors.primary} />
                      <Text style={styles.addChapterText}>Add Chapter</Text>
                    </TouchableOpacity>
                  </View>
                  
                  {subject.chapters && subject.chapters.map((chapter) => (
                    <TouchableOpacity
                      key={chapter.id}
                      style={styles.chapterItem}
                      onPress={() => handleToggleChapter(chapter.id, chapter.is_completed)}
                    >
                      {chapter.is_completed ? (
                        <CheckCircle size={20} color={theme.colors.secondary} />
                      ) : (
                        <View style={{
                          width: 20,
                          height: 20,
                          borderRadius: 10,
                          borderWidth: 2,
                          borderColor: theme.colors.textTertiary,
                        }} />
                      )}
                      <Text style={styles.chapterText}>{chapter.name}</Text>
                    </TouchableOpacity>
                  ))}
                  
                  {(!subject.chapters || subject.chapters.length === 0) && (
                    <Text style={[styles.emptyText, { textAlign: "left", marginTop: 0 }]}>
                      No chapters added yet
                    </Text>
                  )}
                </View>
              ))
            )}
          </Animated.View>
        )}
      </ScrollView>

      {/* Test Creation Modal */}
      <Modal
        visible={testModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setTestModalVisible(false)}
      >
        <BlurView intensity={20} style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create New Test</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setTestModalVisible(false)}
              >
                <X size={18} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.inputLabel}>Test Title</Text>
            <TextInput
              style={styles.input}
              value={testForm.title}
              onChangeText={(text) => setTestForm({ ...testForm, title: text })}
              placeholder="Enter test title"
              placeholderTextColor={theme.colors.textTertiary}
            />
            
            <Text style={styles.inputLabel}>Subject</Text>
            <TextInput
              style={styles.input}
              value={testForm.subject}
              onChangeText={(text) => setTestForm({ ...testForm, subject: text })}
              placeholder="Enter subject"
              placeholderTextColor={theme.colors.textTertiary}
            />
            
            <Text style={styles.inputLabel}>PDF URL</Text>
            <TextInput
              style={styles.input}
              value={testForm.pdf_url}
              onChangeText={(text) => setTestForm({ ...testForm, pdf_url: text })}
              placeholder="Enter PDF URL"
              placeholderTextColor={theme.colors.textTertiary}
            />
            
            <Text style={styles.inputLabel}>Duration (minutes)</Text>
            <TextInput
              style={styles.input}
              value={testForm.duration_minutes}
              onChangeText={(text) => setTestForm({ ...testForm, duration_minutes: text })}
              placeholder="Enter duration in minutes"
              placeholderTextColor={theme.colors.textTertiary}
              keyboardType="numeric"
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setTestModalVisible(false)}
              >
                <Text style={[styles.modalButtonText, styles.cancelButtonText]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleCreateTest}
              >
                <Text style={[styles.modalButtonText, styles.saveButtonText]}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </BlurView>
      </Modal>

      {/* Subject Creation Modal */}
      <Modal
        visible={subjectModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSubjectModalVisible(false)}
      >
        <BlurView intensity={20} style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create New Subject</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setSubjectModalVisible(false)}
              >
                <X size={18} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.inputLabel}>Subject Name</Text>
            <TextInput
              style={styles.input}
              value={subjectForm.name}
              onChangeText={(text) => setSubjectForm({ ...subjectForm, name: text })}
              placeholder="Enter subject name"
              placeholderTextColor={theme.colors.textTertiary}
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setSubjectModalVisible(false)}
              >
                <Text style={[styles.modalButtonText, styles.cancelButtonText]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleCreateSubject}
              >
                <Text style={[styles.modalButtonText, styles.saveButtonText]}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </BlurView>
      </Modal>

      {/* Chapter Creation Modal */}
      <Modal
        visible={chapterModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setChapterModalVisible(false)}
      >
        <BlurView intensity={20} style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Add Chapter to {selectedSubject?.name}
              </Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setChapterModalVisible(false)}
              >
                <X size={18} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.inputLabel}>Chapter Name</Text>
            <TextInput
              style={styles.input}
              value={chapterForm.name}
              onChangeText={(text) => setChapterForm({ ...chapterForm, name: text })}
              placeholder="Enter chapter name"
              placeholderTextColor={theme.colors.textTertiary}
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setChapterModalVisible(false)}
              >
                <Text style={[styles.modalButtonText, styles.cancelButtonText]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleCreateChapter}
              >
                <Text style={[styles.modalButtonText, styles.saveButtonText]}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </BlurView>
      </Modal>
    </KeyboardAvoidingAnimatedView>
  );
}