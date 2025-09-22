import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Button,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import Markdown from "react-native-markdown-display";
import { compileStory, listStories, downloadMd, getSignedUrl } from "@/lib/api";
import { WebView } from "react-native-webview";

type StoryRow = {
  id: string;
  title: string;
  from_day: string;
  to_day: string;
  md_path: string | null;
  created_at: string;
};

export default function StoriesScreen() {
  const [stories, setStories] = useState<StoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [viewMd, setViewMd] = useState<string>("");
  const [compilingId, setCompilingId] = useState<string | null>(null);
  const [useWebView, setUseWebView] = useState(false); // toggle if you want WebView with signed URL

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
        // Signed URL approach
        const url = await getSignedUrl(s.md_path);
        setViewMd(`# Opening in WebView...\n\n${url}`);
      } else {
        // Download markdown and render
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
      // If you added usage caps, you’ll get a 429 with JSON
      Alert.alert("Compile failed", e.message ?? String(e));
    } finally {
      setCompilingId(null);
    }
  }

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <View
        style={{
          flexDirection: "row",
          gap: 8,
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <Button
          title={loading ? "Refreshing…" : "Refresh"}
          onPress={refresh}
          disabled={loading}
        />
        <Button
          title={useWebView ? "Use MD renderer" : "Use WebView"}
          onPress={() => setUseWebView(!useWebView)}
        />
      </View>

      {loading ? (
        <ActivityIndicator />
      ) : (
        <FlatList
          data={stories}
          keyExtractor={(s) => s.id}
          renderItem={({ item: s }) => (
            <View
              style={{
                borderWidth: 1,
                borderRadius: 8,
                padding: 12,
                marginBottom: 10,
              }}
            >
              <Text style={{ fontWeight: "700" }}>
                {s.title || "(no title)"}
              </Text>
              <Text style={{ color: "#6b7280", fontSize: 12 }}>
                {s.from_day} – {s.to_day}
              </Text>
              <Text style={{ fontSize: 12 }}>
                md_path: {s.md_path ?? "(empty)"}
              </Text>

              <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
                {!s.md_path && (
                  <TouchableOpacity
                    onPress={() => recompile(s)}
                    disabled={compilingId === s.id}
                    style={{
                      borderWidth: 1,
                      borderRadius: 6,
                      paddingVertical: 6,
                      paddingHorizontal: 10,
                    }}
                  >
                    <Text>
                      {compilingId === s.id ? "Compiling…" : "Re-compile"}
                    </Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={() => viewStory(s)}
                  disabled={!s.md_path || viewingId === s.id}
                  style={{
                    borderWidth: 1,
                    borderRadius: 6,
                    paddingVertical: 6,
                    paddingHorizontal: 10,
                  }}
                >
                  <Text>{viewingId === s.id ? "Loading…" : "View"}</Text>
                </TouchableOpacity>
              </View>

              {viewingId === s.id &&
                !!s.md_path &&
                (useWebView ? (
                  <View style={{ height: 300, marginTop: 10 }}>
                    <WebView source={{ uri: viewMd.split("\n").pop() || "" }} />
                  </View>
                ) : (
                  <View style={{ marginTop: 10 }}>
                    <Markdown>{viewMd || "Fetching markdown…"}</Markdown>
                  </View>
                ))}
            </View>
          )}
        />
      )}
    </View>
  );
}
