import React, { useState } from "react";
import { ActivityIndicator, Image, Text, TouchableOpacity, View, StyleSheet, useWindowDimensions } from "react-native";
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { AuthProvider } from "./src/context/AuthContext";
import { CartProvider } from "./src/context/CartContext";
import { ThemeProvider, useTheme } from "./src/context/ThemeContext";
import { useAuth } from "./src/context/AuthContext";
import LoginScreen from "./src/screen/LoginScreens";
import MenuScreen from "./src/screen/MenuScreen";
import CartScreen from "./src/screen/CartScreen";
import ReservationScreen from "./src/screen/ReservationScreen";
import ProfileScreen from "./src/screen/ProfileScreen";
import OrderSummaryScreen from "./src/screen/OrderSummaryScreen";
import OrderTrackingScreen from "./src/screen/OrderTrackingScreen";
import ManagerDashboardScreen from "./src/screen/ManagerDashboardScreen";

const tabScreens = {
  Menu: MenuScreen,
  Cart: CartScreen,
  Reservation: ReservationScreen,
  Orders: OrderTrackingScreen,
  Profile: ProfileScreen,
};

const flowScreens = {
  Summary: OrderSummaryScreen,
};

function AppContent() {
  const { user, isReady, storageError } = useAuth();
  const [tab, setTab] = useState("Menu");
  const [activeRoute, setActiveRoute] = useState(null);
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const isWide = width >= 900;

  const navigateTo = (name) => {
    if (name === "MainApp") {
      setTab("Menu");
      setActiveRoute(null);
    } else if (name === "Tracking") {
      setTab("Orders");
      setActiveRoute(null);
    } else if (Object.prototype.hasOwnProperty.call(flowScreens, name)) {
      setActiveRoute(name);
    } else if (Object.prototype.hasOwnProperty.call(tabScreens, name)) {
      setTab(name);
      setActiveRoute(null);
    }
  };

  const navigation = {
    replace: navigateTo,
    navigate: navigateTo,
  };

  if (!isReady) {
    return (
      <SafeAreaView style={[styles.loading, { backgroundColor: theme.background }]} edges={["top", "right", "bottom", "left"]}>
        <Image source={require("./assets/brand/logo-mark.png")} style={styles.loadingLogo} />
        <Text style={[styles.loadingName, { color: theme.text }]}>MeatMunchersGo</Text>
        <ActivityIndicator size="small" color={theme.primary} style={{ marginTop: 18 }} />
      </SafeAreaView>
    );
  }

  if (!user) {
    return (
      <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]} edges={["top", "right", "bottom", "left"]}>
        <LoginScreen
          navigation={navigation}
          storageWarning={storageError ? "We couldn't restore your saved sign-in. Please sign in again." : null}
        />
      </SafeAreaView>
    );
  }

  const brandLogo = require("./assets/brand/brand-horizontal.png");

  if (["manager", "admin"].includes(user.role)) {
    return (
      <SafeAreaView style={[styles.screen, { backgroundColor: theme.background }]} edges={["top", "right", "bottom", "left"]}>
        <View style={[styles.mobileHeader, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
          <Image source={brandLogo} style={styles.brandLogo} resizeMode="contain" />
        </View>
        <ManagerDashboardScreen />
      </SafeAreaView>
    );
  }

  const ActiveScreen = activeRoute ? flowScreens[activeRoute] : tabScreens[tab];

  return (
    <SafeAreaView style={[styles.app, { backgroundColor: theme.background }]} edges={["top", "right", "left"]}>
      <View style={[styles.screen, isWide && styles.wideScreen, { backgroundColor: theme.background }]}>
        {isWide && (
          <View style={[styles.desktopHeader, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
            <View style={styles.desktopBrand}>
              <Image source={brandLogo} style={styles.brandLogo} resizeMode="contain" />
            </View>
          </View>
        )}
        {!isWide && (
          <View style={[styles.mobileHeader, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
            <Image source={brandLogo} style={styles.brandLogo} resizeMode="contain" />
          </View>
        )}
        <ActiveScreen navigation={navigation} />
      </View>
      <View style={[styles.tabs, isWide && styles.desktopTabs, { paddingBottom: insets.bottom, backgroundColor: theme.surface, borderTopColor: theme.border }]}>
        {Object.entries(tabScreens).map(([name]) => (
          <TouchableOpacity
            key={name}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === name }}
            style={[styles.tab, tab === name && { backgroundColor: theme.primarySoft }]}
            onPress={() => {
              setTab(name);
              setActiveRoute(null);
            }}
          >
            <Text style={[styles.tabIcon, { color: tab === name ? theme.primary : theme.muted }]}>
              {{ Menu: "⌂", Cart: "◉", Reservation: "◷", Orders: "▣", Profile: "●" }[name]}
            </Text>
            <Text style={[styles.tabText, { color: tab === name ? theme.primary : theme.muted }]}>
              {name === "Reservation" ? "Reserve" : name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <AppContent />
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1 },
  screen: { flex: 1 },
  wideScreen: { maxWidth: 1200, width: "100%", alignSelf: "center" },
  desktopHeader: { height: 72, flexDirection: "row", alignItems: "center", paddingHorizontal: 30, borderBottomWidth: 1 },
  mobileHeader: { height: 62, flexDirection: "row", alignItems: "center", paddingHorizontal: 16, borderBottomWidth: 1 },
  desktopBrand: { flexDirection: "row", alignItems: "center" },
  brandLogo: { width: 220, height: 58 },
  tabs: { flexDirection: "row", borderTopWidth: 1, paddingHorizontal: 4 },
  desktopTabs: { justifyContent: "center", width: "100%", maxWidth: 1200, alignSelf: "center" },
  tab: { flex: 1, maxWidth: 170, alignItems: "center", justifyContent: "center", paddingVertical: 8, borderRadius: 14, marginHorizontal: 3, marginVertical: 5 },
  tabIcon: { fontSize: 18, lineHeight: 20 },
  tabText: { fontSize: 11, marginTop: 3, fontWeight: "700" },
  loading: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingLogo: { width: 76, height: 76 },
  loadingName: { fontSize: 18, fontWeight: "800", marginTop: 14 },
});
