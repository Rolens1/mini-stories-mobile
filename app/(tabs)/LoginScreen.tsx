import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";
import { supabase } from "@/lib/supabase";
import { useRouter } from "expo-router";

interface LoginScreenProps {
  onLogin: () => void;
}

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const router = useRouter();

  async function signIn() {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (data && onLogin) {
      onLogin();
    }
    if (data) {
      router.replace("/TodayScreen");
    }

    if (error) {
      Alert.alert("Error", error.message);
    }
  }

  async function register() {
    const { error } = await supabase.auth.signUp({ email, password });
    if (!error) {
      Alert.alert("Success", "Check your email inbox");
    } else {
      Alert.alert("Error", error.message);
    }
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.iconContainer}>
            {/* Add your book icon component here */}
            <View style={styles.iconPlaceholder} />
          </View>
          <Text style={styles.title}>Mini Stories</Text>
          <Text style={styles.subtitle}>
            Sign in to capture your daily moments
          </Text>
        </View>

        <View style={styles.cardContent}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              placeholder="Enter your email"
              style={styles.input}
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="Enter your password"
              style={styles.input}
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <TouchableOpacity style={styles.button} onPress={signIn}>
            <Text style={styles.buttonText}>Sign in</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={register}>
            <Text style={styles.registerText}>Register</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = {
  container: {
    flexGrow: 1,
    justifyContent: "center" as const,
    alignItems: "center" as const,
    padding: 16,
    backgroundColor: "#f8fafc",
  },
  card: {
    alignSelf: "stretch" as const,
    maxWidth: 400,
    backgroundColor: "white",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
    padding: 24,
  },
  cardHeader: {
    alignItems: "center" as const,
    marginBottom: 24,
  },
  iconContainer: {
    padding: 12,
    backgroundColor: "#dbeafe",
    borderRadius: 9999,
    marginBottom: 16,
  },
  iconPlaceholder: {
    width: 32,
    height: 32,
    backgroundColor: "#3b82f6",
    borderRadius: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold" as const,
    color: "#1f2937",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center" as const,
  },
  cardContent: {
    gap: 16,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#374151",
  },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "white",
    color: "#1f2937",
  },
  button: {
    backgroundColor: "#3b82f6",
    padding: 16,
    borderRadius: 8,
    alignItems: "center" as const,
    marginTop: 8,
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600" as const,
  },
  registerText: {
    color: "#3b82f6",
    fontSize: 16,
    fontWeight: "600" as const,
    textAlign: "center" as const,
    marginTop: 12,
  },
};
