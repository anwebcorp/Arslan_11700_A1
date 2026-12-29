import React, { useMemo, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert, Linking, ScrollView, ActivityIndicator } from "react-native";
import { useCart } from "../context/CartContext";
import { useTheme } from "../context/ThemeContext";
import { apiClient } from "../api/client";
import { calculateOrderTotals } from "../utils/orderPricing";

export default function OrderSummaryScreen({ navigation }) {
  const { state, dispatch } = useCart();
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [placing, setPlacing] = useState(false);

  const totals = useMemo(
    () => calculateOrderTotals(state.items, state.discountPercent),
    [state.items, state.discountPercent]
  );

  const placeOrder = async () => {
    if (state.items.length === 0) {
      Alert.alert("Empty Cart", "Add at least one menu item before placing an order.");
      return;
    }

    setPlacing(true);
    try {
      const order = await apiClient("/orders", "POST", {
        type: "Takeaway",
        promoCode: state.promoCode,
        items: state.items.map((item) => ({
          menuItemId: item._id || item.id,
          quantity: item.quantity,
          notes: item.notes || "",
        })),
      });
      dispatch({ type: "CLEAR_CART" });
      navigation.navigate("Tracking");
      try {
        if (!order.paymentUrl) throw new Error("Payoneer payment link was not returned by the server.");
        await Linking.openURL(order.paymentUrl);
        Alert.alert(
          "Payment started",
          `Pay PKR ${Number(order.total).toFixed(2)}. If Payoneer asks for a note, include order ${order._id}. Your order remains unpaid until the restaurant verifies the payment.`
        );
      } catch (paymentError) {
        Alert.alert(
          "Order created",
          `Your order is unpaid. Open My Orders and tap Pay via Payoneer to retry. ${paymentError.message}`
        );
      }
    } catch (error) {
      Alert.alert("Order Failed", error.message);
    } finally {
      setPlacing(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heading}>
          <View style={styles.headingCopy}>
            <Text style={styles.kicker}>ALMOST THERE</Text>
            <Text style={styles.title}>Review your order</Text>
          </View>
          <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate("Cart")}>
            <Text style={styles.editCart}>Edit cart</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.subtitle}>Check your items and total before continuing to payment.</Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Your items</Text>
          {state.items.map((item) => (
            <View key={item.id} style={styles.itemRow}>
              <View style={styles.itemQuantity}><Text style={styles.itemQuantityText}>{item.quantity}</Text></View>
              <View style={styles.itemDetails}>
                <Text style={styles.itemName}>{item.name}</Text>
                {item.notes ? <Text style={styles.itemNote}>Note: {item.notes}</Text> : null}
              </View>
              <Text style={styles.itemPrice}>PKR {(Number(item.price) * item.quantity).toFixed(2)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Price details</Text>
          <View style={styles.totalRow}><Text style={styles.rowLabel}>Subtotal</Text><Text style={styles.rowValue}>PKR {totals.subtotal.toFixed(2)}</Text></View>
          <View style={styles.totalRow}><Text style={styles.rowLabel}>Service charge (5%)</Text><Text style={styles.rowValue}>PKR {totals.serviceCharge.toFixed(2)}</Text></View>
          <View style={styles.totalRow}><Text style={styles.rowLabel}>Sales tax (15%)</Text><Text style={styles.rowValue}>PKR {totals.salesTax.toFixed(2)}</Text></View>
          {totals.discount > 0 && (
            <View style={styles.totalRow}>
              <Text style={styles.discountLabel}>Discount{state.promoCode ? ` · ${state.promoCode}` : ""}</Text>
              <Text style={styles.discountValue}>− PKR {totals.discount.toFixed(2)}</Text>
            </View>
          )}
          <View style={styles.divider} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total to pay</Text>
            <Text style={styles.total}>PKR {totals.grandTotal.toFixed(2)}</Text>
          </View>
        </View>

        <View style={styles.paymentCard}>
          <View style={styles.paymentIcon}><Text style={styles.paymentIconText}>P</Text></View>
          <View style={styles.paymentCopy}>
            <Text style={styles.paymentTitle}>Pay with Payoneer</Text>
            <Text style={styles.paymentText}>You’ll complete payment on Payoneer. The restaurant will verify it manually before preparing your order.</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View>
          <Text style={styles.footerLabel}>Total</Text>
          <Text style={styles.footerTotal}>PKR {totals.grandTotal.toFixed(2)}</Text>
        </View>
        <TouchableOpacity style={[styles.btn, placing && styles.buttonDisabled]} onPress={placeOrder} disabled={placing}>
          {placing ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.btnText}>Place order & pay  ›</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  content: { padding: 18, paddingBottom: 24 },
  heading: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  headingCopy: { flex: 1, paddingRight: 8 },
  kicker: { color: theme.primary, fontSize: 10, fontWeight: "900", letterSpacing: 1.8, marginBottom: 5 },
  title: { color: theme.text, fontSize: 28, lineHeight: 34, fontWeight: "900", letterSpacing: -0.7 },
  editCart: { color: theme.primary, fontSize: 12, fontWeight: "800", paddingBottom: 5 },
  subtitle: { color: theme.muted, fontSize: 13, lineHeight: 20, marginTop: 7, marginBottom: 18 },
  card: { backgroundColor: theme.surface, borderRadius: 16, borderWidth: 1, borderColor: theme.border, padding: 16, marginBottom: 12 },
  sectionTitle: { color: theme.text, fontSize: 16, fontWeight: "800", marginBottom: 12 },
  itemRow: { flexDirection: "row", alignItems: "center", paddingVertical: 10, borderTopWidth: 1, borderTopColor: theme.border },
  itemQuantity: { width: 26, height: 26, borderRadius: 9, backgroundColor: theme.surfaceMuted, alignItems: "center", justifyContent: "center", marginRight: 10 },
  itemQuantityText: { color: theme.text, fontSize: 12, fontWeight: "800" },
  itemDetails: { flex: 1 },
  itemName: { color: theme.text, fontSize: 13, fontWeight: "700" },
  itemNote: { color: theme.muted, fontSize: 11, marginTop: 3 },
  itemPrice: { color: theme.text, fontSize: 12, fontWeight: "700", marginLeft: 8 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 10 },
  rowLabel: { color: theme.muted, fontSize: 13 },
  rowValue: { color: theme.text, fontSize: 13, fontWeight: "600" },
  discountLabel: { color: theme.success, fontSize: 13 },
  discountValue: { color: theme.success, fontSize: 13, fontWeight: "700" },
  divider: { height: 1, backgroundColor: theme.border, marginTop: 14 },
  totalLabel: { color: theme.text, fontSize: 14, fontWeight: "800" },
  total: { color: theme.primary, fontSize: 18, fontWeight: "900" },
  paymentCard: { flexDirection: "row", alignItems: "flex-start", backgroundColor: theme.primarySoft, borderRadius: 16, padding: 15, marginTop: 3 },
  paymentIcon: { width: 32, height: 32, borderRadius: 11, backgroundColor: theme.primary, alignItems: "center", justifyContent: "center", marginRight: 11 },
  paymentIconText: { color: "#FFFFFF", fontSize: 15, fontWeight: "900" },
  paymentCopy: { flex: 1 },
  paymentTitle: { color: theme.text, fontSize: 13, fontWeight: "800" },
  paymentText: { color: theme.muted, fontSize: 12, lineHeight: 18, marginTop: 4 },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: theme.surface, borderTopWidth: 1, borderTopColor: theme.border, paddingHorizontal: 18, paddingVertical: 12 },
  footerLabel: { color: theme.muted, fontSize: 10, fontWeight: "600" },
  footerTotal: { color: theme.text, fontSize: 16, fontWeight: "900", marginTop: 2 },
  btn: { backgroundColor: theme.primary, paddingHorizontal: 18, paddingVertical: 14, borderRadius: 12, alignItems: "center", justifyContent: "center", minHeight: 48 },
  btnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 13 },
  buttonDisabled: { opacity: 0.65 },
});