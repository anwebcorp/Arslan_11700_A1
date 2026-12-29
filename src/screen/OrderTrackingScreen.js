import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, Linking, ScrollView, Text, TouchableOpacity, View, StyleSheet } from "react-native";
import { apiClient } from "../api/client";
import { useTheme } from "../context/ThemeContext";

export default function OrderTrackingScreen() {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [payingId, setPayingId] = useState("");

  const fetchOrders = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError("");
    try {
      setOrders(await apiClient("/orders/my"));
    } catch (fetchError) {
      setError(fetchError.message || "Could not load orders");
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  const payForOrder = async (order) => {
    setPayingId(order._id);
    try {
      const { paymentUrl } = await apiClient(`/orders/${order._id}/payoneer-link`);
      await Linking.openURL(paymentUrl);
      Alert.alert(
        "Payment started",
        `Pay PKR ${Number(order.total).toFixed(2)}. If Payoneer asks for a note, include order ${order._id}. The restaurant must verify the payment before preparing your order.`
      );
    } catch (paymentError) {
      Alert.alert("Could not open Payoneer", paymentError.message || "Please try again.");
    } finally {
      setPayingId("");
    }
  };

  const statusColor = (status) => {
    if (status === "Served") return theme.success;
    if (status === "Cancelled") return theme.danger;
    if (status === "Ready") return theme.accent;
    return theme.primary;
  };

  useEffect(() => {
    fetchOrders();
    const intervalId = setInterval(() => fetchOrders(false), 10000);
    return () => clearInterval(intervalId);
  }, [fetchOrders]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.heading}>
        <View>
          <Text style={styles.kicker}>YOUR MEALS, AT A GLANCE</Text>
          <Text style={styles.title}>My orders</Text>
          <Text style={styles.subtitle}>Track preparation and payment status.</Text>
        </View>
        <TouchableOpacity accessibilityRole="button" onPress={() => fetchOrders()}>
          <Text style={styles.refresh}>Refresh</Text>
        </TouchableOpacity>
      </View>
      {loading ? (
        <ActivityIndicator size="large" color={theme.primary} style={styles.loading} />
      ) : error ? (
        <View style={styles.empty}>
          <Text style={styles.stateTitle}>We couldn’t load your orders</Text>
          <Text style={styles.error}>{error}</Text>
          <TouchableOpacity style={styles.button} onPress={() => fetchOrders()}>
            <Text style={styles.buttonText}>Try again</Text>
          </TouchableOpacity>
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}><Text style={styles.emptyIconText}>▤</Text></View>
          <Text style={styles.stateTitle}>No orders yet</Text>
          <Text style={styles.emptyText}>Your order history and live updates will appear here.</Text>
        </View>
      ) : orders.map((order) => (
        <View key={order._id} style={styles.card}>
          <View style={styles.orderHeading}>
            <Text style={[styles.status, { color: statusColor(order.status), backgroundColor: theme.surfaceMuted }]}>
              {order.status}
            </Text>
            <Text style={styles.date}>
              {order.createdAt ? new Date(order.createdAt).toLocaleString() : ""}
            </Text>
          </View>
          <Text style={styles.orderId}>Order #{order._id}</Text>
          <View style={styles.itemsList}>
            {order.items.map((item, index) => (
              <View key={`${order._id}-${index}`} style={styles.itemRow}>
                <Text style={styles.itemQuantity}>{item.quantity} ×</Text>
                <Text style={styles.item}>{item.name}</Text>
              </View>
            ))}
          </View>
          <View style={styles.orderFooter}>
            <View>
              <Text style={styles.paymentLabel}>Payment</Text>
              <Text style={styles.paymentStatus}>
                {order.paymentMethod === "Payoneer" ? `Payoneer · ${order.paymentStatus}` : "Not tracked"}
              </Text>
            </View>
            <View style={styles.totalWrap}>
              <Text style={styles.totalLabel}>Order total</Text>
              <Text style={styles.total}>PKR {Number(order.total).toFixed(2)}</Text>
            </View>
          </View>
          {order.paymentStatus === "Unpaid" && order.status !== "Cancelled" ? (
            <View style={styles.paymentNotice}>
              <Text style={styles.paymentHelp}>Payment is confirmed manually by the restaurant.</Text>
              <TouchableOpacity
                accessibilityRole="button"
                style={[styles.payButton, payingId === order._id && styles.buttonDisabled]}
                disabled={payingId === order._id}
                onPress={() => payForOrder(order)}
              >
                <Text style={styles.payButtonText}>{payingId === order._id ? "Opening Payoneer…" : "Continue to Payoneer"}</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      ))}
    </ScrollView>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  content: { padding: 18, paddingBottom: 28 },
  heading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 18 },
  kicker: { color: theme.primary, fontSize: 9, fontWeight: "900", letterSpacing: 1.5, marginBottom: 5 },
  title: { color: theme.text, fontSize: 29, fontWeight: "900", letterSpacing: -0.7 },
  subtitle: { color: theme.muted, fontSize: 12, marginTop: 5 },
  refresh: { color: theme.primary, fontWeight: "800", fontSize: 12 },
  loading: { marginTop: 45 },
  card: { backgroundColor: theme.surface, borderRadius: 17, padding: 15, marginBottom: 12, borderWidth: 1, borderColor: theme.border },
  orderHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  status: { overflow: "hidden", borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5, fontWeight: "800", fontSize: 11 },
  date: { color: theme.muted, fontSize: 10, textAlign: "right", flexShrink: 1, marginLeft: 8 },
  orderId: { color: theme.muted, fontSize: 10, marginTop: 10, marginBottom: 9 },
  itemsList: { borderTopWidth: 1, borderTopColor: theme.border, borderBottomWidth: 1, borderBottomColor: theme.border, paddingVertical: 8 },
  itemRow: { flexDirection: "row", alignItems: "center", paddingVertical: 4 },
  itemQuantity: { color: theme.primary, width: 35, fontSize: 12, fontWeight: "800" },
  item: { color: theme.text, fontSize: 12, flex: 1 },
  orderFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: 12 },
  paymentLabel: { color: theme.muted, fontSize: 10 },
  paymentStatus: { color: theme.text, fontWeight: "800", fontSize: 12, marginTop: 4 },
  totalWrap: { alignItems: "flex-end" },
  totalLabel: { color: theme.muted, fontSize: 10 },
  total: { fontWeight: "900", color: theme.primary, fontSize: 15, marginTop: 3 },
  paymentNotice: { backgroundColor: theme.primarySoft, borderRadius: 12, padding: 12, marginTop: 12 },
  paymentHelp: { color: theme.muted, fontSize: 11, lineHeight: 16 },
  payButton: { backgroundColor: theme.primary, borderRadius: 10, paddingVertical: 11, paddingHorizontal: 14, alignSelf: "flex-start", marginTop: 10 },
  payButtonText: { color: "#FFFFFF", fontWeight: "800", fontSize: 12 },
  buttonDisabled: { opacity: 0.6 },
  empty: { alignItems: "center", marginTop: 38, padding: 25, borderRadius: 18, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface },
  emptyIcon: { width: 62, height: 62, borderRadius: 20, backgroundColor: theme.primarySoft, alignItems: "center", justifyContent: "center", marginBottom: 14 },
  emptyIconText: { color: theme.primary, fontSize: 27 },
  stateTitle: { color: theme.text, fontSize: 17, fontWeight: "900", textAlign: "center" },
  emptyText: { color: theme.muted, textAlign: "center", fontSize: 12, lineHeight: 18, marginTop: 7 },
  error: { color: theme.danger, textAlign: "center", fontSize: 12, marginTop: 8, marginBottom: 12 },
  button: { backgroundColor: theme.primary, paddingHorizontal: 18, paddingVertical: 11, borderRadius: 10, marginTop: 8 },
  buttonText: { color: "#FFFFFF", fontWeight: "800", fontSize: 12 },
});
