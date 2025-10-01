import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import LoginScreen from "@/app/(tabs)/LoginScreen";
import TodayScreen from "@/app/(tabs)/TodayScreen";
import StoriesScreen from "@/app/(tabs)/StoriesScreen";
import SettingsScreen from "@/app/(tabs)/SettingsScreen";
import { supabase } from "@/lib/supabase";

export default function HomeTab() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"today" | "stories" | "settings">(
    "today"
  );

  useEffect(() => {
    // Check initial authentication state
    checkAuthState();

    // Listen for auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("Auth state changed:", event, session);
      setIsLoggedIn(!!session);
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkAuthState = async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      console.log("Current session:", session);
      setIsLoggedIn(!!session);
    } catch (error) {
      console.error("Error checking auth state:", error);
      setIsLoggedIn(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setActiveTab("today");
  };

  const renderContent = () => {
    switch (activeTab) {
      case "today":
        return <TodayScreen />;
      case "stories":
        return <StoriesScreen />;
      case "settings":
        return <SettingsScreen onLogout={handleLogout} />;
      default:
        return <TodayScreen />;
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!isLoggedIn) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mini Stories</Text>
      </View>

      {/* Content */}
      <View style={styles.content}>{renderContent()}</View>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={[
            styles.navItem,
            activeTab === "today" && styles.navItemActive,
          ]}
          onPress={() => setActiveTab("today")}
        >
          <Text
            style={[
              styles.navIcon,
              activeTab === "today" && styles.navIconActive,
            ]}
          >
            📝
          </Text>
          <Text
            style={[
              styles.navLabel,
              activeTab === "today" && styles.navLabelActive,
            ]}
          >
            Today
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.navItem,
            activeTab === "stories" && styles.navItemActive,
          ]}
          onPress={() => setActiveTab("stories")}
        >
          <Text
            style={[
              styles.navIcon,
              activeTab === "stories" && styles.navIconActive,
            ]}
          >
            📚
          </Text>
          <Text
            style={[
              styles.navLabel,
              activeTab === "stories" && styles.navLabelActive,
            ]}
          >
            Stories
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.navItem,
            activeTab === "settings" && styles.navItemActive,
          ]}
          onPress={() => setActiveTab("settings")}
        >
          <Text
            style={[
              styles.navIcon,
              activeTab === "settings" && styles.navIconActive,
            ]}
          >
            ⚙️
          </Text>
          <Text
            style={[
              styles.navLabel,
              activeTab === "settings" && styles.navLabelActive,
            ]}
          >
            Settings
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  header: {
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#3b82f6",
  },
  content: {
    flex: 1,
    maxWidth: 400,
    width: "100%",
    alignSelf: "center",
  },
  bottomNav: {
    flexDirection: "row",
    backgroundColor: "white",
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
    paddingBottom: 20,
    paddingTop: 8,
  },
  navItem: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
  },
  navItemActive: {
    backgroundColor: "#dbeafe",
  },
  navIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  navIconActive: {
    color: "#3b82f6",
  },
  navLabel: {
    fontSize: 12,
    color: "#6b7280",
  },
  navLabelActive: {
    color: "#3b82f6",
    fontWeight: "600",
  },
});
