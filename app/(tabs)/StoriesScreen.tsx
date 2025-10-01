import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  Modal,
  TextInput,
} from "react-native";
import Markdown from "react-native-markdown-display";
import { compileStory, listStories, downloadMd, getSignedUrl } from "@/lib/api";
import { WebView } from "react-native-webview";
import { supabase } from "@/lib/supabase";

type StoryRow = {
  id: string;
  title: string;
  from_day: string;
  to_day: string;
  md_path: string | null;
  created_at: string;
};

const ymd = (d: Date) => d.toISOString().slice(0, 10); // YYYY-MM-DD

export default function StoriesScreen() {
  const [stories, setStories] = useState<StoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [viewMd, setViewMd] = useState<string>("");
  const [compilingId, setCompilingId] = useState<string | null>(null);
  const [useWebView, setUseWebView] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);
  const [days, setDays] = useState(7);
  const [creatingStory, setCreatingStory] = useState(false);

  async function refresh() {
    setLoading(true);
    try {
      const rows = await listStories();
      setStories(rows as any);
    } catch (e: any) {
      Alert.alert("Error", e.message ?? String(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function viewStory(s: StoryRow) {
    if (!s.md_path) return;
    setViewingId(s.id);

    try {
      if (useWebView) {
        const url = await getSignedUrl(s.md_path);
        setViewMd(`# Opening in WebView...\n\n${url}`);
      } else {
        const md = await downloadMd(s.md_path);
        setViewMd(md);
      }
    } catch (e: any) {
      Alert.alert("Error", e.message ?? String(e));
    }
  }

  async function recompile(s: StoryRow) {
    if (compilingId) return;
    setCompilingId(s.id);

    try {
      const out = await compileStory({
        from: s.from_day,
        to: s.to_day,
        title: s.title,
      });
      Alert.alert("Compiled", out.title ?? "Story created");
      await refresh();
    } catch (e: any) {
      Alert.alert("Compile failed", e.message ?? String(e));
    } finally {
      setCompilingId(null);
    }
  }

  async function createStoryFromEntries() {
    try {
      setCreatingStory(true);
      const to = new Date();
      const from = new Date();
      from.setDate(to.getDate() - (days - 1));
      await compileStory({
        from: ymd(from),
        to: ymd(to),
        title: `Story from ${ymd(from)} to ${ymd(to)}`,
      });
      Alert.alert("Success", "Story compiled successfully.");
      refresh();
    } catch (e: any) {
      Alert.alert("Error", e.message ?? String(e));
    } finally {
      setCreatingStory(false);
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={styles.loadingText}>Loading your stories...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Your Stories</Text>
          <Text style={styles.headerSubtitle}>
            AI-generated stories from your journal entries
          </Text>
        </View>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={refresh}
          disabled={loading}
        >
          <Text style={styles.refreshButtonText}>⟳</Text>
        </TouchableOpacity>
      </View>

      {stories.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📖</Text>
          <Text style={styles.emptyTitle}>No Stories Yet</Text>
          <Text style={styles.emptySubtitle}>
            Start writing daily entries to generate your first story!
          </Text>
        </View>
      ) : (
        <FlatList
          data={stories}
          keyExtractor={(s) => s.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item: s }) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.cardTitleContainer}>
                  <Text style={styles.cardIcon}>📚</Text>
                  <Text style={styles.cardTitle}>
                    {s.title || "(no title)"}
                  </Text>
                </View>
                <View
                  style={[
                    styles.badge,
                    s.md_path ? styles.badgeCompiled : styles.badgeDraft,
                  ]}
                >
                  <Text style={styles.badgeText}>
                    {s.md_path ? "Compiled" : "Draft"}
                  </Text>
                </View>
              </View>

              <View style={styles.cardDescription}>
                <Text style={styles.dateText}>
                  📅 {formatDate(s.from_day)} - {formatDate(s.to_day)}
                </Text>
              </View>

              <View style={styles.cardContent}>
                <View style={styles.buttonGroup}>
                  {!s.md_path && (
                    <TouchableOpacity
                      onPress={() => recompile(s)}
                      disabled={compilingId === s.id}
                      style={[
                        styles.button,
                        styles.primaryButton,
                        compilingId === s.id && styles.buttonDisabled,
                      ]}
                    >
                      <Text style={styles.primaryButtonText}>
                        {compilingId === s.id
                          ? "✨ Compiling..."
                          : "✨ Compile Story"}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {s.md_path && (
                    <TouchableOpacity
                      onPress={() => viewStory(s)}
                      disabled={viewingId === s.id}
                      style={[
                        styles.button,
                        styles.outlineButton,
                        viewingId === s.id && styles.buttonDisabled,
                      ]}
                    >
                      <Text style={styles.outlineButtonText}>
                        📄{" "}
                        {viewingId === s.id
                          ? "Loading..."
                          : viewingId === s.id
                          ? "Hide Story"
                          : "Read Story"}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>

                {compilingId === s.id && (
                  <View style={styles.alert}>
                    <Text style={styles.alertIcon}>✨</Text>
                    <Text style={styles.alertText}>
                      AI is weaving your journal entries into a beautiful
                      story...
                    </Text>
                  </View>
                )}

                {viewingId === s.id && !!s.md_path && (
                  <View style={styles.storyContent}>
                    {useWebView ? (
                      <View style={styles.webviewContainer}>
                        <WebView
                          source={{ uri: viewMd.split("\n").pop() || "" }}
                        />
                      </View>
                    ) : (
                      <ScrollView style={styles.markdownContainer}>
                        <Markdown>{viewMd || "Fetching markdown..."}</Markdown>
                      </ScrollView>
                    )}
                  </View>
                )}
              </View>
            </View>
          )}
        />
      )}

      {/* Compile New Story Button - Example: Compiles the first story */}
      {stories.length > 0 && (
        <TouchableOpacity
          style={styles.compileButton}
          onPress={() => setModalVisible(true)}
        >
          <Text style={styles.compileButtonText}>Compile New Story</Text>
        </TouchableOpacity>
      )}

      <Modal visible={isModalVisible} animationType="slide">
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Compile Story</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={String(days)}
            onChangeText={(value) => setDays(Number(value))}
            placeholder="Enter number of days"
          />
          <TouchableOpacity
            onPress={() => {
              setModalVisible(false);
              createStoryFromEntries();
            }}
            style={styles.createStoryButton}
          >
            <Text style={styles.createStoryButtonText}>Create Story</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setModalVisible(false)}
            style={styles.cancelButton}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f8fafc",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#3b82f6",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: "#6b7280",
  },
  refreshButton: {
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#d1d5db",
    backgroundColor: "white",
  },
  refreshButtonText: {
    fontSize: 16,
    color: "#374151",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f8fafc",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#6b7280",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
  },
  listContent: {
    paddingBottom: 24,
  },
  card: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  cardTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  cardIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1f2937",
    flex: 1,
  },
  cardDescription: {
    marginBottom: 16,
  },
  dateText: {
    fontSize: 14,
    color: "#6b7280",
  },
  cardContent: {
    gap: 12,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  badgeCompiled: {
    backgroundColor: "#3b82f6",
  },
  badgeDraft: {
    backgroundColor: "#6b7280",
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "white",
  },
  buttonGroup: {
    flexDirection: "row",
    gap: 8,
  },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
  },
  primaryButton: {
    backgroundColor: "#3b82f6",
    borderColor: "#3b82f6",
  },
  outlineButton: {
    backgroundColor: "transparent",
    borderColor: "#d1d5db",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 14,
  },
  outlineButtonText: {
    color: "#374151",
    fontWeight: "600",
    fontSize: 14,
  },
  alert: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#dbeafe",
    borderColor: "#93c5fd",
    borderWidth: 1,
    borderRadius: 6,
    padding: 12,
  },
  alertIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  alertText: {
    color: "#1e40af",
    fontSize: 14,
    flex: 1,
  },
  storyContent: {
    marginTop: 8,
  },
  webviewContainer: {
    height: 300,
    borderRadius: 8,
    overflow: "hidden",
  },
  markdownContainer: {
    backgroundColor: "#f9fafb",
    borderRadius: 8,
    padding: 16,
    maxHeight: 300,
  },
  compileButton: {
    marginTop: 16,
    paddingVertical: 12,
    borderRadius: 6,
    backgroundColor: "#3b82f6",
    alignItems: "center",
  },
  compileButtonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "white",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#374151",
    marginBottom: 16,
  },
  input: {
    height: 50,
    width: "100%",
    borderColor: "#d1d5db",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    color: "#374151",
    marginBottom: 16,
  },
  createStoryButton: {
    height: 50,
    width: "100%",
    borderRadius: 8,
    backgroundColor: "#3b82f6",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  createStoryButtonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 16,
  },
  cancelButton: {
    height: 50,
    width: "100%",
    borderRadius: 8,
    backgroundColor: "#f3f4f6",
    justifyContent: "center",
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#374151",
    fontWeight: "600",
    fontSize: 16,
  },
});
