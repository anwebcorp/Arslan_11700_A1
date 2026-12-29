import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { apiClient } from "../api/client";

const managerSections = ["Orders", "Reservations", "Menu"];
const nextOrderStatus = {
  Pending: "Preparing",
  Preparing: "Ready",
  Ready: "Served",
};

export default function ManagerDashboardScreen() {
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const { width } = useWindowDimensions();
  const isWide = width >= 760;
  const isAdmin = user?.role === "admin";
  const sections = isAdmin ? [...managerSections, "Customers", "Deals"] : managerSections;
  const [section, setSection] = useState("Orders");
  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [deals, setDeals] = useState([]);
  const [priceValues, setPriceValues] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [newItem, setNewItem] = useState({ name: "", description: "", price: "", category: "Mains" });
  const [newDeal, setNewDeal] = useState({ title: "", code: "", discountPercent: "", expiresAt: "" });

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [nextOrders, nextReservations, nextMenu] = await Promise.all([
        apiClient("/orders"),
        apiClient("/reservations"),
        apiClient("/menu"),
      ]);
      setOrders(nextOrders);
      setReservations(nextReservations);
      setMenuItems(nextMenu);
      setPriceValues(Object.fromEntries(nextMenu.map((item) => [item._id, String(item.price)])));
      if (isAdmin) {
        const [nextCustomers, nextDeals] = await Promise.all([
          apiClient("/admin/customers"),
          apiClient("/admin/deals"),
        ]);
        setCustomers(nextCustomers);
        setDeals(nextDeals);
      }
    } catch (loadError) {
      setError(loadError.message || "Could not load restaurant data");
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const updateOrder = async (order, status) => {
    setBusyId(order._id);
    try {
      const updated = await apiClient(`/orders/${order._id}/status`, "PATCH", { status });
      setOrders((current) => current.map((item) => item._id === order._id ? updated : item));
    } catch (updateError) {
      Alert.alert("Order update failed", updateError.message);
    } finally {
      setBusyId("");
    }
  };

  const confirmPayment = async (order) => {
    setBusyId(order._id);
    try {
      const updated = await apiClient(`/orders/${order._id}/confirm-payment`, "POST", {});
      setOrders((current) => current.map((item) => item._id === order._id ? updated : item));
    } catch (updateError) {
      Alert.alert("Payment confirmation failed", updateError.message);
    } finally {
      setBusyId("");
    }
  };

  const updateReservation = async (reservation, status) => {
    setBusyId(reservation._id);
    try {
      const updated = await apiClient(`/reservations/${reservation._id}/status`, "PATCH", { status });
      setReservations((current) => current.map((item) => item._id === reservation._id ? updated : item));
    } catch (updateError) {
      Alert.alert("Reservation update failed", updateError.message);
    } finally {
      setBusyId("");
    }
  };

  const savePrice = async (item) => {
    const rawPrice = priceValues[item._id];
    const price = Number(rawPrice);
    if (!rawPrice?.trim() || !Number.isFinite(price) || price < 0) {
      Alert.alert("Invalid price", "Enter a valid non-negative price.");
      return;
    }
    setBusyId(item._id);
    try {
      const updated = await apiClient(`/menu/${item._id}`, "PUT", { price });
      setMenuItems((current) => current.map((entry) => entry._id === item._id ? updated : entry));
    } catch (updateError) {
      Alert.alert("Price update failed", updateError.message);
    } finally {
      setBusyId("");
    }
  };

  const toggleAvailability = async (item) => {
    setBusyId(item._id);
    try {
      const updated = await apiClient(`/menu/${item._id}`, "PUT", { isAvailable: !item.isAvailable });
      setMenuItems((current) => current.map((entry) => entry._id === item._id ? updated : entry));
    } catch (updateError) {
      Alert.alert("Menu update failed", updateError.message);
    } finally {
      setBusyId("");
    }
  };

  const addMenuItem = async () => {
    const price = Number(newItem.price);
    if (!newItem.name.trim() || !newItem.price.trim() || !Number.isFinite(price) || price < 0 || !newItem.category.trim()) {
      Alert.alert("Check menu item", "Name, category, and a valid price are required.");
      return;
    }
    setBusyId("new-menu-item");
    try {
      const created = await apiClient("/menu", "POST", {
        ...newItem,
        name: newItem.name.trim(),
        category: newItem.category.trim(),
        price,
      });
      setMenuItems((current) => [...current, created]);
      setPriceValues((current) => ({ ...current, [created._id]: String(created.price) }));
      setNewItem({ name: "", description: "", price: "", category: "Mains" });
    } catch (createError) {
      Alert.alert("Could not add menu item", createError.message);
    } finally {
      setBusyId("");
    }
  };

  const addDeal = async () => {
    const discountPercent = Number(newDeal.discountPercent);
    if (!newDeal.title.trim() || !newDeal.code.trim() || !Number.isFinite(discountPercent) || discountPercent < 1 || discountPercent > 100) {
      Alert.alert("Check deal details", "Enter a title, promo code, and discount from 1 to 100 percent.");
      return;
    }

    setBusyId("new-deal");
    try {
      const created = await apiClient("/admin/deals", "POST", {
        ...newDeal,
        title: newDeal.title.trim(),
        code: newDeal.code.trim().toUpperCase(),
        discountPercent,
        expiresAt: newDeal.expiresAt.trim() || null,
      });
      setDeals((current) => [created, ...current]);
      setNewDeal({ title: "", code: "", discountPercent: "", expiresAt: "" });
    } catch (createError) {
      Alert.alert("Could not create deal", createError.message);
    } finally {
      setBusyId("");
    }
  };

  const toggleDeal = async (deal) => {
    setBusyId(deal._id);
    try {
      const updated = await apiClient(`/admin/deals/${deal._id}`, "PATCH", { isActive: !deal.isActive });
      setDeals((current) => current.map((item) => item._id === deal._id ? updated : item));
    } catch (updateError) {
      Alert.alert("Deal update failed", updateError.message);
    } finally {
      setBusyId("");
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (logoutError) {
      Alert.alert("Sign out failed", logoutError.message);
    }
  };

  const renderOrders = () => orders.length === 0 ? (
    <Text style={styles.empty}>No orders yet.</Text>
  ) : orders.map((order) => (
    <View key={order._id} style={styles.card}>
      <Text style={styles.cardTitle}>{order.status} · {order.type}</Text>
      <Text style={styles.muted}>Order #{order._id}</Text>
      <Text style={styles.muted}>{order.userId?.name || "Customer"} · {order.createdAt ? new Date(order.createdAt).toLocaleString() : ""}</Text>
      {order.items.map((item, index) => (
        <Text key={`${order._id}-${index}`} style={styles.detail}>{item.quantity} × {item.name}</Text>
      ))}
      <Text style={styles.amount}>PKR {Number(order.total).toFixed(2)}</Text>
      {order.paymentMethod === "Payoneer" ? (
        <Text style={styles.paymentStatus}>Payoneer payment: {order.paymentStatus}</Text>
      ) : <Text style={styles.paymentStatus}>Payment: not tracked</Text>}
      {order.paymentStatus === "Unpaid" && order.status !== "Cancelled" ? (
        <Text style={styles.paymentHelp}>Check the Payoneer account and order amount before confirming.</Text>
      ) : null}
      <View style={styles.actions}>
        {order.paymentStatus === "Unpaid" && order.status !== "Cancelled" && (
          <TouchableOpacity style={styles.actionButton} disabled={busyId === order._id} onPress={() => confirmPayment(order)}>
            <Text style={styles.actionText}>Confirm payment received</Text>
          </TouchableOpacity>
        )}
        {nextOrderStatus[order.status] && order.paymentStatus !== "Unpaid" && (
          <TouchableOpacity style={styles.actionButton} disabled={busyId === order._id} onPress={() => updateOrder(order, nextOrderStatus[order.status])}>
            <Text style={styles.actionText}>Mark {nextOrderStatus[order.status]}</Text>
          </TouchableOpacity>
        )}
        {order.status === "Pending" && !(order.paymentMethod === "Payoneer" && order.paymentStatus === "Paid") && (
          <TouchableOpacity style={styles.cancelButton} disabled={busyId === order._id} onPress={() => updateOrder(order, "Cancelled")}>
            <Text style={styles.cancelText}>Cancel order</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  ));

  const renderReservations = () => reservations.length === 0 ? (
    <Text style={styles.empty}>No reservations yet.</Text>
  ) : reservations.map((reservation) => (
    <View key={reservation._id} style={styles.card}>
      <Text style={styles.cardTitle}>{reservation.date} · {reservation.timeSlot}</Text>
      <Text style={styles.muted}>{reservation.userId?.name || "Customer"} · Table {reservation.tableId?.tableNumber || "—"}</Text>
      <Text style={styles.detail}>{reservation.partySize} guests · {reservation.status}</Text>
      {reservation.phone ? <Text style={styles.detail}>Phone: {reservation.phone}</Text> : null}
      {reservation.status === "Pending" && (
        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionButton} disabled={busyId === reservation._id} onPress={() => updateReservation(reservation, "Accepted")}>
            <Text style={styles.actionText}>Accept</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelButton} disabled={busyId === reservation._id} onPress={() => updateReservation(reservation, "Declined")}>
            <Text style={styles.cancelText}>Decline</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  ));

  const renderMenu = () => (
    <>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Add a menu item</Text>
        <TextInput style={styles.input} placeholder="Name" value={newItem.name} onChangeText={(name) => setNewItem((current) => ({ ...current, name }))} />
        <TextInput style={styles.input} placeholder="Description" value={newItem.description} onChangeText={(description) => setNewItem((current) => ({ ...current, description }))} />
        <TextInput style={styles.input} placeholder="Price (PKR)" keyboardType="decimal-pad" value={newItem.price} onChangeText={(price) => setNewItem((current) => ({ ...current, price }))} />
        <TextInput style={styles.input} placeholder="Category" value={newItem.category} onChangeText={(category) => setNewItem((current) => ({ ...current, category }))} />
        <TouchableOpacity style={styles.actionButton} disabled={busyId === "new-menu-item"} onPress={addMenuItem}>
          <Text style={styles.actionText}>Add item</Text>
        </TouchableOpacity>
      </View>
      {menuItems.map((item) => (
        <View key={item._id} style={styles.card}>
          <Text style={styles.cardTitle}>{item.name}</Text>
          <Text style={styles.muted}>{item.category} · {item.isAvailable ? "Available" : "Unavailable"}</Text>
          <View style={styles.priceRow}>
            <TextInput
              style={[styles.input, styles.priceInput]}
              keyboardType="decimal-pad"
              value={priceValues[item._id] || ""}
              onChangeText={(price) => setPriceValues((current) => ({ ...current, [item._id]: price }))}
            />
            <TouchableOpacity style={styles.actionButton} disabled={busyId === item._id} onPress={() => savePrice(item)}>
              <Text style={styles.actionText}>Save price</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.secondaryButton} disabled={busyId === item._id} onPress={() => toggleAvailability(item)}>
            <Text style={styles.secondaryText}>{item.isAvailable ? "Mark unavailable" : "Mark available"}</Text>
          </TouchableOpacity>
        </View>
      ))}
    </>
  );

  const renderCustomers = () => customers.length === 0 ? (
    <Text style={styles.empty}>No customers yet.</Text>
  ) : customers.map((customer) => (
    <View key={customer.id} style={styles.card}>
      <Text style={styles.cardTitle}>{customer.name}</Text>
      <Text style={styles.muted}>{customer.email}</Text>
      <Text style={styles.detail}>Joined: {customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : "—"}</Text>
      <Text style={styles.detail}>Orders: {customer.orderCount}</Text>
      <Text style={styles.amount}>Total spend: PKR {Number(customer.totalSpend).toFixed(2)}</Text>
    </View>
  ));

  const renderDeals = () => (
    <>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Create a promo-code deal</Text>
        <TextInput style={styles.input} placeholder="Deal title" value={newDeal.title} onChangeText={(title) => setNewDeal((current) => ({ ...current, title }))} />
        <TextInput style={styles.input} placeholder="Promo code (e.g. LUNCH15)" autoCapitalize="characters" value={newDeal.code} onChangeText={(code) => setNewDeal((current) => ({ ...current, code: code.toUpperCase() }))} />
        <TextInput style={styles.input} placeholder="Discount percent (1-100)" keyboardType="decimal-pad" value={newDeal.discountPercent} onChangeText={(discountPercent) => setNewDeal((current) => ({ ...current, discountPercent }))} />
        <TextInput style={styles.input} placeholder="Expiry date (YYYY-MM-DD, optional)" value={newDeal.expiresAt} onChangeText={(expiresAt) => setNewDeal((current) => ({ ...current, expiresAt }))} />
        <TouchableOpacity style={styles.actionButton} disabled={busyId === "new-deal"} onPress={addDeal}>
          <Text style={styles.actionText}>{busyId === "new-deal" ? "Creating..." : "Create deal"}</Text>
        </TouchableOpacity>
      </View>
      {deals.length === 0 ? <Text style={styles.empty}>No deals yet.</Text> : deals.map((deal) => (
        <View key={deal._id} style={styles.card}>
          <Text style={styles.cardTitle}>{deal.title}</Text>
          <Text style={styles.detail}>Code: {deal.code} · {deal.discountPercent}% off</Text>
          <Text style={styles.muted}>
            {deal.expiresAt ? `Expires ${new Date(deal.expiresAt).toLocaleDateString()} · ` : ""}
            {deal.isActive ? "Active" : "Inactive"}
          </Text>
          <TouchableOpacity style={styles.secondaryButton} disabled={busyId === deal._id} onPress={() => toggleDeal(deal)}>
            <Text style={styles.secondaryText}>{deal.isActive ? "Deactivate deal" : "Activate deal"}</Text>
          </TouchableOpacity>
        </View>
      ))}
    </>
  );

  return (
    <View style={[styles.container, isWide && styles.wideContainer]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.kicker}>RESTAURANT OPERATIONS</Text>
          <Text style={styles.title}>{isAdmin ? "Admin workspace" : "Manager workspace"}</Text>
          <Text style={styles.muted}>Welcome back, {user?.name || "team member"}</Text>
        </View>
        <TouchableOpacity accessibilityRole="button" style={styles.signOutButton} onPress={handleLogout}>
          <Text style={styles.signOut}>Sign out</Text>
        </TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sections}>
        {sections.map((name) => (
          <TouchableOpacity key={name} style={[styles.section, section === name && styles.sectionActive]} onPress={() => setSection(name)}>
            <Text style={[styles.sectionText, section === name && styles.sectionTextActive]}>{name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{orders.length}</Text>
            <Text style={styles.statLabel}>Orders</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{reservations.filter((reservation) => reservation.status === "Pending").length}</Text>
            <Text style={styles.statLabel}>Needs attention</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{menuItems.length}</Text>
            <Text style={styles.statLabel}>Menu items</Text>
          </View>
        </View>
        <View style={styles.refreshRow}>
          <Text style={styles.sectionTitle}>{section}</Text>
          <TouchableOpacity accessibilityRole="button" onPress={refresh}><Text style={styles.signOut}>Refresh data</Text></TouchableOpacity>
        </View>
        {loading ? <ActivityIndicator size="large" color={theme.primary} /> : error ? (
          <View style={styles.errorBox}>
            <Text style={styles.error}>{error}</Text>
            <TouchableOpacity onPress={refresh}><Text style={styles.signOut}>Try again</Text></TouchableOpacity>
          </View>
        ) : section === "Orders" ? renderOrders()
          : section === "Reservations" ? renderReservations()
            : section === "Menu" ? renderMenu()
              : section === "Customers" && isAdmin ? renderCustomers()
                : section === "Deals" && isAdmin ? renderDeals()
                  : null}
      </ScrollView>
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  wideContainer: { width: "100%", maxWidth: 1280, alignSelf: "center" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingTop: 14, paddingBottom: 13, backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border },
  kicker: { color: theme.primary, fontSize: 9, fontWeight: "900", letterSpacing: 1.5, marginBottom: 4 },
  title: { color: theme.text, fontSize: 22, fontWeight: "900", letterSpacing: -0.4 },
  muted: { color: theme.muted, fontSize: 11, marginTop: 4 },
  signOutButton: { borderWidth: 1, borderColor: theme.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9 },
  signOut: { color: theme.primary, fontWeight: "800", fontSize: 11 },
  sections: { flexGrow: 0, backgroundColor: theme.surface, borderBottomWidth: 1, borderColor: theme.border, paddingVertical: 8 },
  section: { minWidth: 86, alignItems: "center", justifyContent: "center", paddingVertical: 9, paddingHorizontal: 13, marginHorizontal: 4, borderRadius: 11, backgroundColor: theme.surfaceMuted },
  sectionActive: { backgroundColor: theme.primary },
  sectionText: { color: theme.muted, fontSize: 12, fontWeight: "700" },
  sectionTextActive: { color: "#FFFFFF", fontWeight: "800" },
  content: { padding: 16, paddingBottom: 30 },
  statsRow: { flexDirection: "row", gap: 9, marginBottom: 18 },
  statCard: { flex: 1, minWidth: 0, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, borderRadius: 14, padding: 12 },
  statValue: { color: theme.text, fontSize: 20, fontWeight: "900" },
  statLabel: { color: theme.muted, fontSize: 9, fontWeight: "700", marginTop: 5 },
  refreshRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { color: theme.text, fontSize: 18, fontWeight: "900" },
  card: { backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, borderRadius: 15, padding: 15, marginBottom: 12 },
  cardTitle: { color: theme.text, fontWeight: "800", fontSize: 15, marginBottom: 4 },
  detail: { color: theme.text, fontSize: 12, marginTop: 6 },
  amount: { color: theme.primary, fontWeight: "900", marginTop: 10, fontSize: 14 },
  paymentStatus: { color: theme.text, fontWeight: "800", marginTop: 8, fontSize: 12 },
  paymentHelp: { color: theme.muted, fontSize: 11, lineHeight: 16, marginTop: 6 },
  actions: { flexDirection: "row", flexWrap: "wrap", marginTop: 12 },
  actionButton: { backgroundColor: theme.primary, borderRadius: 9, paddingVertical: 10, paddingHorizontal: 13, marginRight: 8, marginTop: 5 },
  actionText: { color: "#FFFFFF", fontWeight: "800", fontSize: 11 },
  cancelButton: { borderWidth: 1, borderColor: theme.danger, borderRadius: 9, paddingVertical: 9, paddingHorizontal: 13, marginTop: 5 },
  cancelText: { color: theme.danger, fontWeight: "800", fontSize: 11 },
  input: { borderWidth: 1, borderColor: theme.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, marginTop: 8, color: theme.text, backgroundColor: theme.background },
  priceRow: { flexDirection: "row", alignItems: "center" },
  priceInput: { flex: 1, marginRight: 8 },
  secondaryButton: { alignSelf: "flex-start", marginTop: 10, paddingVertical: 8, paddingHorizontal: 11, borderWidth: 1, borderColor: theme.border, borderRadius: 9 },
  secondaryText: { color: theme.text, fontSize: 11, fontWeight: "700" },
  empty: { color: theme.muted, textAlign: "center", marginTop: 24, fontSize: 12 },
  errorBox: { alignItems: "center", padding: 18, backgroundColor: theme.surface, borderRadius: 15, borderWidth: 1, borderColor: theme.border },
  error: { color: theme.danger, marginBottom: 10, textAlign: "center", fontSize: 12 },
});
