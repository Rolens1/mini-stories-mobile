import React, { useState } from "react";
import TodayScreen from "./TodayScreen";
import StoriesScreen from "./StoriesScreen";
import SettingsScreen from "./SettingsScreen";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function MainApp({ onLogout }: { onLogout: () => void }) {
  const [activeTab, setActiveTab] = useState("today");

  const renderContent = () => {
    switch (activeTab) {
      case "today":
        return <TodayScreen />;
      case "stories":
        return <StoriesScreen />;
      case "settings":
        return <SettingsScreen />;
      default:
        return <TodayScreen />;
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerText}>Mini Stories</Text>
      </View>

      {/* Content */}
      <View style={styles.content}>{renderContent()}</View>

      {/* Bottom Navigation */}
      <View style={styles.navbar}>
        <TouchableOpacity
          style={[
            styles.navItem,
            activeTab === "today" && styles.activeNavItem,
          ]}
          onPress={() => setActiveTab("today")}
        >
          <Ionicons
            name="create"
            size={24}
            color={activeTab === "today" ? "#1976d2" : "#607d8b"}
          />
          <Text
            style={[
              styles.navText,
              activeTab === "today" && styles.activeNavText,
            ]}
          >
            Today
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.navItem,
            activeTab === "stories" && styles.activeNavItem,
          ]}
          onPress={() => setActiveTab("stories")}
        >
          <Ionicons
            name="book"
            size={24}
            color={activeTab === "stories" ? "#1976d2" : "#607d8b"}
          />
          <Text
            style={[
              styles.navText,
              activeTab === "stories" && styles.activeNavText,
            ]}
          >
            Stories
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.navItem,
            activeTab === "settings" && styles.activeNavItem,
          ]}
          onPress={() => setActiveTab("settings")}
        >
          <Ionicons
            name="settings"
            size={24}
            color={activeTab === "settings" ? "#1976d2" : "#607d8b"}
          />
          <Text
            style={[
              styles.navText,
              activeTab === "settings" && styles.activeNavText,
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
  container: {
    flex: 1,
    backgroundColor: "#e3f2fd",
  },
  header: {
    backgroundColor: "#fff",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  headerText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1976d2",
    textAlign: "center",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  navbar: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#ddd",
  },
  navItem: {
    flex: 1,
    alignItems: "center",
    padding: 12,
  },
  activeNavItem: {
    backgroundColor: "#e3f2fd",
  },
  navText: {
    fontSize: 12,
    color: "#607d8b",
  },
  activeNavText: {
    color: "#1976d2",
  },
});
