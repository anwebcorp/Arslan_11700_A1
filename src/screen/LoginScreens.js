import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ImageBackground,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { apiClient } from "../api/client";

const utf8ByteLength = (value) => [...value].reduce((length, character) => {
  const codePoint = character.codePointAt(0);
  return length + (codePoint <= 0x7f ? 1 : codePoint <= 0x7ff ? 2 : codePoint <= 0xffff ? 3 : 4);
}, 0);

export default function LoginScreen({ navigation, storageWarning }) {
  const { login } = useAuth();
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const { width } = useWindowDimensions();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    const nextErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = "Enter a valid email address.";
    if (!password) nextErrors.password = "Password is required.";
    if (!isLoginMode) {
      if (!fullName.trim() || fullName.trim().length > 80) nextErrors.fullName = "Enter a name of at most 80 characters.";
      if (password.length < 12 || utf8ByteLength(password) > 72) {
        nextErrors.password = "Use a password of 12-72 UTF-8 bytes.";
      }
      if (password !== confirmPassword) nextErrors.confirmPassword = "Passwords do not match.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    setIsSubmitting(true);
    try {
      if (isLoginMode) {
        const result = await apiClient("/auth/login", "POST", { email, password });
        await login(result.user, result.token);
        navigation.replace(["manager", "admin"].includes(result.user.role) ? "ManagerDashboard" : "MainApp");
      } else {
        await apiClient("/auth/register", "POST", { name: fullName.trim(), email, password });
        Alert.alert("Welcome to MeatMunchersGo", "Your account is ready. Please sign in.");
        setIsLoginMode(true);
      }
    } catch (error) {
      Alert.alert(isLoginMode ? "Sign in failed" : "Registration failed", error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldProps = (field) => ({
    style: [styles.input, errors[field] && styles.inputError],
    placeholderTextColor: theme.muted,
    onChangeText: (value) => {
      if (field === "email") setEmail(value);
      if (field === "password") setPassword(value);
      if (field === "fullName") setFullName(value);
      if (field === "confirmPassword") setConfirmPassword(value);
      setErrors((current) => ({ ...current, [field]: null }));
    },
  });

  return (
    <View style={styles.container}>
      {width >= 850 && (
        <ImageBackground
          source={{ uri: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1400&q=88" }}
          style={styles.hero}
        >
          <View style={styles.heroOverlay}>
            <Image source={require("../../assets/brand/logo-mark.png")} style={styles.heroBrandImage} />
            <View style={styles.heroCopy}>
              <Text style={styles.heroKicker}>FIRE. FLAVOR. FEAST.</Text>
              <Text style={styles.heroTitle}>Meat worth{"\n"}coming for.</Text>
              <Text style={styles.heroText}>Premium cuts, bold sauces, and comfort food delivered fresh.</Text>
            </View>
          </View>
        </ImageBackground>
      )}

      <ScrollView contentContainerStyle={[styles.formSide, width >= 850 && styles.formSideWide]} keyboardShouldPersistTaps="handled">
        <View style={styles.formCard}>
          {width < 850 && (
            <View style={styles.mobileBrand}>
              <Image source={require("../../assets/brand/brand-horizontal.png")} style={styles.mobileBrandImage} resizeMode="contain" />
            </View>
          )}
          {storageWarning && <Text accessibilityRole="alert" style={styles.storageWarning}>{storageWarning}</Text>}
          <Text style={styles.kicker}>{isLoginMode ? "MEMBER ACCESS" : "JOIN THE TABLE"}</Text>
          <Text style={styles.title}>{isLoginMode ? "Welcome back" : "Create your account"}</Text>
          <Text style={styles.subtitle}>{isLoginMode ? "Sign in to order your favorites." : "Start with a few details."}</Text>

          {!isLoginMode && (
            <>
              <Text style={styles.label}>Full name</Text>
              <TextInput {...fieldProps("fullName")} placeholder="Alex Morgan" value={fullName} />
              {errors.fullName && <Text style={styles.error}>{errors.fullName}</Text>}
            </>
          )}

          <Text style={styles.label}>Email address</Text>
          <TextInput {...fieldProps("email")} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" value={email} />
          {errors.email && <Text style={styles.error}>{errors.email}</Text>}

          <Text style={styles.label}>Password</Text>
          <TextInput {...fieldProps("password")} placeholder={isLoginMode ? "Password" : "At least 12 characters"} secureTextEntry value={password} />
          {errors.password && <Text style={styles.error}>{errors.password}</Text>}

          {!isLoginMode && (
            <>
              <Text style={styles.label}>Confirm password</Text>
              <TextInput {...fieldProps("confirmPassword")} placeholder="Repeat your password" secureTextEntry value={confirmPassword} />
              {errors.confirmPassword && <Text style={styles.error}>{errors.confirmPassword}</Text>}
            </>
          )}

          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? <ActivityIndicator color="#FFF" /> : (
              <Text style={styles.submitText}>{isLoginMode ? "Sign in" : "Create account"}</Text>
            )}
          </TouchableOpacity>

          <View style={styles.switchRow}>
            <Text style={styles.switchCopy}>{isLoginMode ? "New to MeatMunchersGo?" : "Already have an account?"}</Text>
            <TouchableOpacity onPress={() => { setIsLoginMode(!isLoginMode); setErrors({}); }}>
              <Text style={styles.switchText}>{isLoginMode ? " Create account" : " Sign in"}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, flexDirection: "row", backgroundColor: theme.background },
  hero: { flex: 1.05 },
  heroOverlay: { flex: 1, backgroundColor: "rgba(25,35,29,0.56)", padding: 48, justifyContent: "space-between" },
  heroBrandImage: { width: 64, height: 64 },
  heroCopy: { maxWidth: 520 },
  heroKicker: { color: theme.accent, fontSize: 12, fontWeight: "900", letterSpacing: 2, marginBottom: 12 },
  heroTitle: { color: "#FFF", fontSize: 64, lineHeight: 68, fontWeight: "900", letterSpacing: -2 },
  heroText: { color: "#F3EEE6", fontSize: 17, lineHeight: 26, marginTop: 18, maxWidth: 420 },
  formSide: { flex: 1, width: "100%", justifyContent: "center", paddingHorizontal: 24, paddingVertical: 32 },
  formSideWide: { maxWidth: 620, alignSelf: "center", paddingHorizontal: 64 },
  formCard: { width: "100%", maxWidth: 460, alignSelf: "center", backgroundColor: theme.surface, borderRadius: 22, borderWidth: 1, borderColor: theme.border, padding: 26 },
  mobileBrand: { alignItems: "center", marginBottom: 28 },
  mobileBrandImage: { width: 260, height: 68 },
  storageWarning: { color: theme.warning, fontSize: 13, lineHeight: 19, marginBottom: 16 },
  kicker: { color: theme.primary, fontSize: 11, fontWeight: "900", letterSpacing: 1.8, marginBottom: 8 },
  title: { color: theme.text, fontSize: 34, lineHeight: 40, fontWeight: "900", letterSpacing: -1 },
  subtitle: { color: theme.muted, fontSize: 14, lineHeight: 21, marginTop: 8, marginBottom: 24 },
  label: { color: theme.text, fontSize: 12, fontWeight: "800", marginBottom: 7, marginTop: 10 },
  input: { height: 50, borderWidth: 1, borderColor: theme.border, borderRadius: 12, backgroundColor: theme.background, paddingHorizontal: 15, color: theme.text, outlineStyle: "none" },
  inputError: { borderColor: theme.danger },
  error: { color: theme.danger, fontSize: 12, marginTop: 5 },
  submitButton: { height: 52, borderRadius: 12, backgroundColor: theme.primary, alignItems: "center", justifyContent: "center", marginTop: 22, shadowColor: theme.primary, shadowOpacity: 0.2, shadowRadius: 12, elevation: 3 },
  submitText: { color: "#FFF", fontSize: 16, fontWeight: "900" },
  switchRow: { flexDirection: "row", justifyContent: "center", marginTop: 18, flexWrap: "wrap" },
  switchCopy: { color: theme.muted, fontSize: 13 },
  switchText: { color: theme.primary, fontSize: 13, fontWeight: "900" },
});
