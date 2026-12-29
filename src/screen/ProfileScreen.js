import React from "react";
import { Alert, View, Text, Switch, TouchableOpacity, StyleSheet } from "react-native";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme, theme } = useTheme();
  const styles = createStyles(theme);
  const initials = (user?.name || "Guest")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  const handleLogout = async () => {
    try {
      await logout();
      navigation.replace("Login");
    } catch (error) {
      Alert.alert("Sign out failed", error.message);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <Text style={styles.kicker}>YOUR ACCOUNT</Text>
        <Text style={styles.title}>Profile</Text>
        <Text style={styles.subtitle}>Manage your account and app preferences.</Text>
      </View>

      <View style={styles.card}>
        <View style={styles.identity}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{initials}</Text></View>
          <View style={styles.identityCopy}>
            <Text style={styles.name}>{user?.name || "Guest"}</Text>
            <Text style={styles.email}>{user?.email || "No email available"}</Text>
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.accountRow}>
          <Text style={styles.detailLabel}>Account type</Text>
          <View style={styles.roleBadge}><Text style={styles.roleText}>{user?.role || "Customer"}</Text></View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.preferenceRow}>
          <View style={styles.preferenceCopy}>
            <Text style={styles.preferenceTitle}>Dark appearance</Text>
            <Text style={styles.preferenceHint}>Use a darker color scheme throughout the app.</Text>
          </View>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: theme.border, true: theme.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      <TouchableOpacity accessibilityRole="button" style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Sign out</Text>
      </TouchableOpacity>
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background, padding: 20 },
  heading: { marginTop: 16, marginBottom: 22 },
  kicker: { color: theme.primary, fontSize: 10, fontWeight: "900", letterSpacing: 1.8, marginBottom: 5 },
  title: { color: theme.text, fontSize: 30, fontWeight: "900", letterSpacing: -0.7 },
  subtitle: { color: theme.muted, fontSize: 13, marginTop: 6 },
  card: { padding: 16, borderRadius: 17, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface, marginBottom: 14 },
  identity: { flexDirection: "row", alignItems: "center" },
  avatar: { width: 54, height: 54, borderRadius: 18, backgroundColor: theme.primarySoft, alignItems: "center", justifyContent: "center" },
  avatarText: { color: theme.primary, fontSize: 18, fontWeight: "900" },
  identityCopy: { flex: 1, marginLeft: 13 },
  name: { color: theme.text, fontSize: 16, fontWeight: "800" },
  email: { color: theme.muted, fontSize: 12, marginTop: 4 },
  divider: { height: 1, backgroundColor: theme.border, marginVertical: 15 },
  accountRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  detailLabel: { color: theme.muted, fontSize: 12 },
  roleBadge: { backgroundColor: theme.surfaceMuted, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  roleText: { color: theme.text, fontWeight: "700", fontSize: 11, textTransform: "capitalize" },
  sectionTitle: { color: theme.text, fontSize: 15, fontWeight: "800", marginBottom: 12 },
  preferenceRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  preferenceCopy: { flex: 1, paddingRight: 12 },
  preferenceTitle: { color: theme.text, fontSize: 13, fontWeight: "700" },
  preferenceHint: { color: theme.muted, fontSize: 11, lineHeight: 16, marginTop: 4 },
  logoutButton: { borderWidth: 1, borderColor: theme.danger, padding: 14, borderRadius: 12, alignItems: "center", marginTop: 6 },
  logoutText: { color: theme.danger, fontWeight: "800", fontSize: 14 },
});