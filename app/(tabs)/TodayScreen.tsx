import React, { useState, useEffect } from "react";
import { StyleSheet, Alert, ScrollView } from "react-native";
import {
  TextInput,
  Button,
  Card,
  Title,
  Paragraph,
  ActivityIndicator,
  List,
  Divider,
} from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { saveToday, fetchPastEntries } from "@/lib/api";

// Type for past entries
type Entry = {
  day: string;
  text: string;
  mood?: string;
  source?: string;
};

function isoDate(d = new Date()) {
  return d.toISOString().slice(0, 10);
}

export default function TodayScreen() {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(false);
  const [entriesError, setEntriesError] = useState("");

  async function onSave() {
    try {
      setBusy(true);
      await AsyncStorage.setItem("@today", text);
      await saveToday({ content: text, dateKey: isoDate().toString() });
      Alert.alert("Saved", "Your entry was saved.");
      fetchEntries();
    } catch (e: any) {
      Alert.alert("Error", e.message ?? String(e));
    } finally {
      setBusy(false);
    }
  }

  async function fetchEntries() {
    setLoadingEntries(true);
    setEntriesError("");
    try {
      const data = await fetchPastEntries();
      setEntries(data ?? []);
    } catch (e: any) {
      setEntriesError(e.message ?? String(e));
    } finally {
      setLoadingEntries(false);
    }
  }

  useEffect(() => {
    fetchEntries();
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.title}>Mini Stories</Title>
          <Paragraph style={styles.subtitle}>
            Capture your day, one line at a time
          </Paragraph>
          <TextInput
            mode="outlined"
            label="What happened today? (one sentence)"
            multiline
            value={text}
            onChangeText={setText}
            style={styles.input}
            placeholder="One line about your day…"
          />
          <Button
            mode="contained"
            onPress={onSave}
            loading={busy}
            disabled={busy || text.trim().length < 3}
            style={styles.button}
          >
            {busy ? "Saving…" : "Save Entry"}
          </Button>
        </Card.Content>
      </Card>

      <Card style={[styles.card, { marginTop: 24 }]}>
        <Card.Content>
          <Title style={{ fontSize: 20, color: "#1976d2", marginBottom: 8 }}>
            Past Entries
          </Title>
          <Button
            mode="outlined"
            onPress={fetchEntries}
            disabled={loadingEntries}
            style={{ marginBottom: 8 }}
          >
            {loadingEntries ? "Loading entries..." : "Refresh"}
          </Button>
          {entriesError ? (
            <Paragraph style={{ color: "red" }}>{entriesError}</Paragraph>
          ) : loadingEntries ? (
            <ActivityIndicator animating size="small" />
          ) : entries.length === 0 ? (
            <Paragraph>No past entries yet.</Paragraph>
          ) : (
            entries.map((entry, idx) => (
              <React.Fragment key={entry.day}>
                <List.Item
                  title={entry.text}
                  description={() => (
                    <>
                      <Paragraph>{entry.day}</Paragraph>
                      {entry.mood && <Paragraph>Mood: {entry.mood}</Paragraph>}
                      {entry.source && (
                        <Paragraph>Source: {entry.source}</Paragraph>
                      )}
                    </>
                  )}
                  left={(props) => <List.Icon {...props} icon="calendar" />}
                />
                {idx < entries.length - 1 && <Divider />}
              </React.Fragment>
            ))
          )}
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#e3f2fd",
    padding: 16,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    borderRadius: 16,
    elevation: 4,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1976d2",
    marginBottom: 4,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#607d8b",
    marginBottom: 16,
    textAlign: "center",
  },
  input: {
    marginBottom: 16,
    backgroundColor: "#f5f7fa",
  },
  button: {
    marginTop: 8,
  },
});
