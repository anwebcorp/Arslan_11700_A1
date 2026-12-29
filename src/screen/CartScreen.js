import React, { useState } from "react";
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, Image } from "react-native";
import { useCart } from "../context/CartContext";
import { useTheme } from "../context/ThemeContext";
import { apiClient } from "../api/client";
import { calculateOrderTotals } from "../utils/orderPricing";

export default function CartScreen({ navigation }) {
  const { state, dispatch } = useCart();
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const [promoInput, setPromoInput] = useState("");
  const [applyingPromo, setApplyingPromo] = useState(false);
  const totals = calculateOrderTotals(state.items, state.discountPercent);

  const applyPromo = async () => {
    if (!promoInput.trim() || state.items.length === 0) return;
    setApplyingPromo(true);
    try {
      const deal = await apiClient("/deals/validate", "POST", { code: promoInput });
      dispatch({ type: "APPLY_PROMO", payload: deal });
    } catch (error) {
      dispatch({ type: "PROMO_ERROR", payload: error.message });
    } finally {
      setApplyingPromo(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heading}>
          <View>
            <Text style={styles.kicker}>YOUR SELECTION</Text>
            <Text style={styles.title}>Your cart</Text>
          </View>
          {state.items.length > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{state.items.reduce((count, item) => count + item.quantity, 0)} items</Text>
            </View>
          )}
        </View>

        {state.items.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconWrap}>
              <Text style={styles.emptyIcon}>▢</Text>
            </View>
            <Text style={styles.emptyTitle}>Your cart is empty</Text>
            <Text style={styles.emptyText}>Browse the menu and add something made fresh for you.</Text>
            <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate("Menu")}>
              <Text style={styles.secondaryButtonText}>Explore the menu</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Items</Text>
              <Text style={styles.sectionHint}>Adjust quantity or add a note</Text>
            </View>
            {state.items.map((item) => (
              <View key={item.id} style={styles.card}>
                <Image
                  source={item.image ? { uri: item.image } : require("../../assets/brand/logo-mark.png")}
                  style={styles.image}
                />
                <View style={styles.itemDetails}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.price}>PKR {(Number(item.price) * item.quantity).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Text>
                  <TextInput
                    style={styles.noteInput}
                    placeholder="Add a note (e.g. no onions)"
                    placeholderTextColor={theme.muted}
                    value={item.notes}
                    onChangeText={(notes) => dispatch({ type: "UPDATE_NOTE", payload: { id: item.id, notes } })}
                  />
                </View>
                <View style={styles.controls}>
                  <View style={styles.stepper}>
                    <TouchableOpacity
                      accessibilityRole="button"
                      accessibilityLabel={`Remove one ${item.name}`}
                      style={styles.stepButton}
                      onPress={() => dispatch({ type: "DECREMENT", payload: item.id })}
                    >
                      <Text style={styles.stepText}>−</Text>
                    </TouchableOpacity>
                    <Text style={styles.quantity}>{item.quantity}</Text>
                    <TouchableOpacity
                      accessibilityRole="button"
                      accessibilityLabel={`Add one ${item.name}`}
                      style={styles.stepButton}
                      onPress={() => dispatch({ type: "INCREMENT", payload: item.id })}
                    >
                      <Text style={styles.stepText}>+</Text>
                    </TouchableOpacity>
                  </View>
                  <TouchableOpacity
                    accessibilityRole="button"
                    onPress={() => dispatch({ type: "REMOVE_ITEM", payload: item.id })}
                  >
                    <Text style={styles.removeText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            <View style={styles.promoCard}>
              <Text style={styles.sectionTitle}>Have a promo code?</Text>
              <View style={styles.promoRow}>
                <TextInput
                  style={styles.promoInput}
                  placeholder="Enter code"
                  placeholderTextColor={theme.muted}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  value={promoInput}
                  onChangeText={setPromoInput}
                  editable={!applyingPromo}
                />
                <TouchableOpacity
                  style={[styles.promoButton, (!promoInput.trim() || applyingPromo) && styles.buttonDisabled]}
                  onPress={applyPromo}
                  disabled={applyingPromo || !promoInput.trim()}
                >
                  <Text style={styles.promoButtonText}>{applyingPromo ? "Checking…" : "Apply"}</Text>
                </TouchableOpacity>
              </View>
              {state.error ? <Text style={styles.errorText}>{state.error}</Text> : null}
              {state.discountPercent > 0 && (
                <View style={styles.appliedPromo}>
                  <Text style={styles.appliedPromoText}>{state.promoCode} · {state.discountPercent}% off</Text>
                  <TouchableOpacity onPress={() => dispatch({ type: "REMOVE_PROMO" })}>
                    <Text style={styles.removeText}>Remove</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            <View style={styles.totalCard}>
              <Text style={styles.sectionTitle}>Price details</Text>
              <View style={styles.totalRow}><Text style={styles.totalLabel}>Subtotal</Text><Text style={styles.totalValue}>PKR {totals.subtotal.toFixed(2)}</Text></View>
              <View style={styles.totalRow}><Text style={styles.totalLabel}>Service charge (5%)</Text><Text style={styles.totalValue}>PKR {totals.serviceCharge.toFixed(2)}</Text></View>
              <View style={styles.totalRow}><Text style={styles.totalLabel}>Sales tax (15%)</Text><Text style={styles.totalValue}>PKR {totals.salesTax.toFixed(2)}</Text></View>
              {totals.discount > 0 && (
                <View style={styles.totalRow}><Text style={styles.discountLabel}>Discount</Text><Text style={styles.discountValue}>− PKR {totals.discount.toFixed(2)}</Text></View>
              )}
              <View style={styles.totalDivider} />
              <View style={styles.totalRow}><Text style={styles.grandTotalLabel}>Total</Text><Text style={styles.grandTotal}>PKR {totals.grandTotal.toFixed(2)}</Text></View>
            </View>
          </>
        )}
      </ScrollView>
      {state.items.length > 0 && (
        <View style={styles.checkoutBar}>
          <View>
            <Text style={styles.checkoutCaption}>Total</Text>
            <Text style={styles.checkoutAmount}>PKR {totals.grandTotal.toFixed(2)}</Text>
          </View>
          <TouchableOpacity style={styles.checkoutButton} onPress={() => navigation.navigate("Summary")}>
            <Text style={styles.checkoutText}>Review order  ›</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  content: { padding: 18, paddingBottom: 24 },
  heading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 18 },
  kicker: { color: theme.primary, fontSize: 10, fontWeight: "900", letterSpacing: 1.8, marginBottom: 5 },
  title: { color: theme.text, fontSize: 30, fontWeight: "900", letterSpacing: -0.8 },
  countBadge: { backgroundColor: theme.primarySoft, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 8 },
  countText: { color: theme.primary, fontSize: 12, fontWeight: "800" },
  sectionHeading: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", marginBottom: 10 },
  sectionTitle: { color: theme.text, fontSize: 17, fontWeight: "800" },
  sectionHint: { color: theme.muted, fontSize: 11 },
  card: { flexDirection: "row", padding: 12, backgroundColor: theme.surface, borderRadius: 16, marginBottom: 10, alignItems: "center", borderWidth: 1, borderColor: theme.border },
  image: { width: 68, height: 68, borderRadius: 12, backgroundColor: theme.surfaceMuted },
  itemDetails: { flex: 1, marginLeft: 12, minWidth: 0 },
  name: { color: theme.text, fontWeight: "800", fontSize: 14 },
  price: { color: theme.primary, fontWeight: "800", marginTop: 4, fontSize: 13 },
  noteInput: { borderWidth: 1, borderColor: theme.border, borderRadius: 9, backgroundColor: theme.background, paddingHorizontal: 9, paddingVertical: 7, fontSize: 11, marginTop: 8, color: theme.text },
  controls: { alignItems: "center", marginLeft: 8, gap: 7 },
  stepper: { flexDirection: "row", alignItems: "center", backgroundColor: theme.surfaceMuted, borderRadius: 20, paddingHorizontal: 4, height: 32 },
  stepButton: { width: 27, height: 28, alignItems: "center", justifyContent: "center" },
  stepText: { fontSize: 17, color: theme.text, fontWeight: "700" },
  quantity: { minWidth: 20, textAlign: "center", color: theme.text, fontSize: 12, fontWeight: "800" },
  removeText: { color: theme.danger, fontSize: 11, fontWeight: "700" },
  promoCard: { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, borderRadius: 16, padding: 15, marginTop: 6 },
  promoRow: { flexDirection: "row", marginTop: 12 },
  promoInput: { flex: 1, minWidth: 0, borderWidth: 1, borderColor: theme.border, borderRadius: 10, paddingHorizontal: 12, height: 44, color: theme.text, backgroundColor: theme.background, marginRight: 9 },
  promoButton: { backgroundColor: theme.text, justifyContent: "center", paddingHorizontal: 16, borderRadius: 10 },
  promoButtonText: { color: theme.surface, fontWeight: "800", fontSize: 12 },
  buttonDisabled: { opacity: 0.5 },
  errorText: { color: theme.danger, fontSize: 12, marginTop: 9 },
  appliedPromo: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 12, padding: 10, borderRadius: 10, backgroundColor: theme.accentSoft },
  appliedPromoText: { color: theme.success, fontSize: 12, fontWeight: "800" },
  totalCard: { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, borderRadius: 16, padding: 16, marginTop: 14 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 12 },
  totalLabel: { color: theme.muted, fontSize: 13 },
  totalValue: { color: theme.text, fontSize: 13, fontWeight: "600" },
  discountLabel: { color: theme.success, fontSize: 13 },
  discountValue: { color: theme.success, fontSize: 13, fontWeight: "700" },
  totalDivider: { height: 1, backgroundColor: theme.border, marginTop: 14 },
  grandTotalLabel: { color: theme.text, fontSize: 15, fontWeight: "800" },
  grandTotal: { color: theme.primary, fontSize: 17, fontWeight: "900" },
  checkoutBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingVertical: 12, borderTopWidth: 1, borderTopColor: theme.border, backgroundColor: theme.surface },
  checkoutCaption: { color: theme.muted, fontSize: 10, fontWeight: "600" },
  checkoutAmount: { color: theme.text, fontSize: 16, fontWeight: "900", marginTop: 2 },
  checkoutButton: { backgroundColor: theme.primary, paddingHorizontal: 18, paddingVertical: 13, borderRadius: 12, alignItems: "center" },
  checkoutText: { color: "#FFFFFF", fontWeight: "800", fontSize: 13 },
  emptyCard: { alignItems: "center", justifyContent: "center", padding: 28, paddingVertical: 46, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, borderRadius: 20 },
  emptyIconWrap: { width: 70, height: 70, borderRadius: 24, backgroundColor: theme.primarySoft, alignItems: "center", justifyContent: "center", marginBottom: 18 },
  emptyIcon: { color: theme.primary, fontSize: 32 },
  emptyTitle: { color: theme.text, fontSize: 20, fontWeight: "900" },
  emptyText: { color: theme.muted, fontSize: 13, lineHeight: 20, textAlign: "center", maxWidth: 280, marginTop: 8 },
  secondaryButton: { backgroundColor: theme.text, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 11, marginTop: 20 },
  secondaryButtonText: { color: theme.surface, fontWeight: "800", fontSize: 13 },
});