import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert, Modal, ActivityIndicator } from "react-native";
import { useReservation } from "../hooks/useReservation";
import { useForm } from "../hooks/useForm";
import { useTheme } from "../context/ThemeContext";

const timeSlots = ["12:00", "13:00", "14:00", "18:00", "19:00", "20:00", "21:00", "22:00"];
const today = () => {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

export default function ReservationScreen() {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const {
    reservations,
    loading,
    error,
    refresh,
    findAvailableTable,
    checkAvailability,
    createReservation,
    cancelReservation,
  } = useReservation();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingBooking, setPendingBooking] = useState(null);
  const [isBooking, setIsBooking] = useState(false);

  const validate = (vals) => {
    let errs = {};
    const phoneRegex = /^03\d{2}-\d{7}$/;
    const dateParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(vals.date);
    const parsedDate = dateParts
      ? new Date(Number(dateParts[1]), Number(dateParts[2]) - 1, Number(dateParts[3]))
      : null;
    const validDate = parsedDate &&
      parsedDate.getFullYear() === Number(dateParts[1]) &&
      parsedDate.getMonth() === Number(dateParts[2]) - 1 &&
      parsedDate.getDate() === Number(dateParts[3]);
    if (!validDate) {
      errs.date = "Enter a valid date (YYYY-MM-DD)";
    } else if (vals.date < today()) {
      errs.date = "Choose today or a future date";
    }
    if (!Number.isInteger(Number(vals.partySize)) || Number(vals.partySize) < 1 || Number(vals.partySize) > 12) {
      errs.partySize = "Party size must be 1-12";
    }
    if (!phoneRegex.test(vals.phone)) errs.phone = "Phone must match 03XX-XXXXXXX format";
    return errs;
  };

  const { values, errors, handleChange, validateForm } = useForm(
    { date: today(), timeSlot: "19:00", partySize: "2", phone: "" },
    validate
  );

  const handleAttemptBooking = () => {
    if (!validateForm()) {
      Alert.alert("Validation Error", "Please correct the form errors.");
      return;
    }
    const table = findAvailableTable(values.date, values.timeSlot, Number(values.partySize));
    if (!table) {
      Alert.alert("Fully Booked", "No tables available for this slot and party size.");
      return;
    }
    setPendingBooking({ ...values, tableId: table.id, tableNum: table.tableNumber });
    setShowConfirmModal(true);
  };

  const confirmBooking = async () => {
    setIsBooking(true);
    try {
      await createReservation(pendingBooking);
      setShowConfirmModal(false);
      Alert.alert("Success", "Table reserved successfully!");
    } catch (error) {
      setShowConfirmModal(false);
      Alert.alert("Reservation Failed", error.message);
    } finally {
      setIsBooking(false);
    }
  };

  const handleCancelReservation = (reservationId) => {
    Alert.alert("Cancel reservation?", "This will release your table.", [
      { text: "Keep reservation", style: "cancel" },
      {
        text: "Cancel reservation",
        style: "destructive",
        onPress: async () => {
          try {
            await cancelReservation(reservationId);
          } catch (cancelError) {
            Alert.alert("Could not cancel", cancelError.message);
          }
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.heading}>
        <Text style={styles.kicker}>DINE WITH US</Text>
        <Text style={styles.title}>Reserve a table</Text>
        <Text style={styles.subtitle}>Choose a time and party size. We’ll find the right table for you.</Text>
      </View>

      {error ? (
        <View style={styles.loadError}>
          <Text style={styles.err}>Could not load reservations: {error}</Text>
          <TouchableOpacity accessibilityRole="button" onPress={refresh}>
            <Text style={styles.retry}>Try again</Text>
          </TouchableOpacity>
        </View>
      ) : null}
      {loading && <ActivityIndicator color={theme.primary} style={styles.loading} />}

      <View style={styles.formCard}>
        <Text style={styles.sectionTitle}>Reservation details</Text>
        <Text style={styles.fieldLabel}>Date</Text>
        <TextInput
          style={[styles.input, errors.date && styles.inputError]}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={theme.muted}
          value={values.date}
          onChangeText={(val) => handleChange("date", val)}
          accessibilityLabel="Reservation date, year month day"
        />
        {errors.date && <Text style={styles.err}>{errors.date}</Text>}

        <Text style={styles.fieldLabel}>Party size</Text>
        <TextInput
          style={[styles.input, errors.partySize && styles.inputError]}
          placeholder="Number of guests (1–12)"
          placeholderTextColor={theme.muted}
          keyboardType="numeric"
          value={values.partySize}
          onChangeText={(val) => handleChange("partySize", val)}
        />
        {errors.partySize && <Text style={styles.err}>{errors.partySize}</Text>}

        <Text style={styles.fieldLabel}>Phone number</Text>
        <TextInput
          style={[styles.input, errors.phone && styles.inputError]}
          placeholder="03XX-XXXXXXX"
          placeholderTextColor={theme.muted}
          keyboardType="phone-pad"
          value={values.phone}
          onChangeText={(val) => handleChange("phone", val)}
        />
        {errors.phone && <Text style={styles.err}>{errors.phone}</Text>}

        <View style={styles.timeHeading}>
          <Text style={styles.fieldLabel}>Available times</Text>
          <Text style={styles.timeHint}>Choose one</Text>
        </View>
        <View style={styles.slotContainer}>
          {timeSlots.map((slot) => {
            const available = !loading && !error && checkAvailability(values.date, slot, Number(values.partySize || 1));
            const selected = values.timeSlot === slot;
            return (
              <TouchableOpacity
                key={slot}
                accessibilityRole="button"
                accessibilityState={{ selected, disabled: !available }}
                style={[styles.slotBtn, selected && available && styles.slotActive, !available && styles.slotDisabled]}
                disabled={!available}
                onPress={() => handleChange("timeSlot", slot)}
              >
                <Text style={[styles.slotText, selected && available && styles.slotTextActive, !available && styles.slotTextDisabled]}>
                  {slot}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <Text style={styles.availabilityHint}>Unavailable times are shown in a lighter shade.</Text>

        <TouchableOpacity
          accessibilityRole="button"
          style={[styles.mainBtn, (loading || error) && styles.disabledButton]}
          disabled={loading || Boolean(error)}
          onPress={handleAttemptBooking}
        >
          <Text style={styles.mainBtnText}>Review reservation  ›</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.reservationsSection}>
        <View style={styles.reservationsHeading}>
          <Text style={styles.sectionTitle}>Your reservations</Text>
          {reservations.length > 0 && <Text style={styles.reservationCount}>{reservations.length}</Text>}
        </View>
        {reservations.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Your upcoming bookings will appear here.</Text>
          </View>
        ) : reservations.map((reservation) => {
          const statusColor = reservation.status === "Accepted"
            ? theme.success
            : reservation.status === "Declined"
              ? theme.danger
              : theme.warning;
          return (
            <View key={reservation.id} style={styles.reservationCard}>
              <View style={styles.dateBlock}>
                <Text style={styles.dateBlockDay}>{reservation.timeSlot}</Text>
                <Text style={styles.dateBlockMonth}>{reservation.date}</Text>
              </View>
              <View style={styles.reservationInfo}>
                <Text style={styles.reservationDate}>Table {reservation.tableNumber || "—"}</Text>
                <Text style={styles.reservationDetails}>{reservation.partySize} guests</Text>
              </View>
              <View style={styles.reservationActions}>
                <Text style={[styles.statusBadge, { color: statusColor, borderColor: statusColor }]}>
                  {reservation.status}
                </Text>
                {reservation.status === "Pending" && (
                  <TouchableOpacity onPress={() => handleCancelReservation(reservation.id)}>
                    <Text style={styles.cancelText}>Cancel</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        })}
      </View>

      <Modal visible={showConfirmModal} transparent animationType="fade" onRequestClose={() => setShowConfirmModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.kicker}>READY TO BOOK?</Text>
            <Text style={styles.modalTitle}>Confirm your table</Text>
            <Text style={styles.modalText}>{pendingBooking?.date} · {pendingBooking?.timeSlot}</Text>
            <Text style={styles.modalText}>{pendingBooking?.partySize} guests · Table #{pendingBooking?.tableNum}</Text>
            <TouchableOpacity style={[styles.mainBtn, isBooking && styles.disabledButton]} disabled={isBooking} onPress={confirmBooking}>
              {isBooking ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.mainBtnText}>Confirm reservation</Text>}
            </TouchableOpacity>
            <TouchableOpacity disabled={isBooking} onPress={() => setShowConfirmModal(false)} style={styles.modalCancel}>
              <Text style={styles.cancelText}>Go back</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  content: { padding: 18, paddingBottom: 26 },
  heading: { marginBottom: 18 },
  kicker: { color: theme.primary, fontSize: 10, fontWeight: "900", letterSpacing: 1.8, marginBottom: 5 },
  title: { color: theme.text, fontSize: 29, fontWeight: "900", letterSpacing: -0.7 },
  subtitle: { color: theme.muted, fontSize: 13, lineHeight: 20, marginTop: 7 },
  formCard: { backgroundColor: theme.surface, borderRadius: 18, borderWidth: 1, borderColor: theme.border, padding: 16 },
  sectionTitle: { color: theme.text, fontSize: 16, fontWeight: "800" },
  fieldLabel: { color: theme.text, fontSize: 12, fontWeight: "700", marginBottom: 7, marginTop: 12 },
  input: { height: 48, borderWidth: 1, borderColor: theme.border, borderRadius: 11, paddingHorizontal: 12, marginBottom: 3, backgroundColor: theme.background, color: theme.text, outlineStyle: "none" },
  inputError: { borderColor: theme.danger },
  err: { color: theme.danger, fontSize: 11, marginTop: 5 },
  timeHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 4 },
  timeHint: { color: theme.muted, fontSize: 11 },
  slotContainer: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 2 },
  slotBtn: { paddingVertical: 10, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface, borderRadius: 10, width: "22%", alignItems: "center" },
  slotActive: { backgroundColor: theme.primary, borderColor: theme.primary },
  slotDisabled: { backgroundColor: theme.surfaceMuted, borderColor: theme.surfaceMuted },
  slotText: { color: theme.text, fontSize: 12, fontWeight: "700" },
  slotTextActive: { color: "#FFFFFF" },
  slotTextDisabled: { color: theme.muted },
  availabilityHint: { color: theme.muted, fontSize: 10, marginTop: 9 },
  mainBtn: { backgroundColor: theme.primary, minHeight: 49, paddingHorizontal: 16, paddingVertical: 13, borderRadius: 12, alignItems: "center", justifyContent: "center", marginTop: 18 },
  mainBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 13 },
  disabledButton: { opacity: 0.5 },
  loadError: { backgroundColor: theme.primarySoft, padding: 13, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: theme.border },
  retry: { color: theme.primary, fontWeight: "800", marginTop: 6 },
  loading: { marginVertical: 12 },
  reservationsSection: { marginTop: 24 },
  reservationsHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
  reservationCount: { color: theme.muted, fontSize: 12, fontWeight: "700" },
  emptyCard: { padding: 16, borderRadius: 14, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border },
  emptyText: { color: theme.muted, fontSize: 12, lineHeight: 18 },
  reservationCard: { flexDirection: "row", alignItems: "center", backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, padding: 12, borderRadius: 14, marginBottom: 8 },
  dateBlock: { width: 65, paddingRight: 8 },
  dateBlockDay: { color: theme.text, fontSize: 12, fontWeight: "800" },
  dateBlockMonth: { color: theme.muted, fontSize: 10, marginTop: 4 },
  reservationInfo: { flex: 1 },
  reservationDate: { color: theme.text, fontSize: 13, fontWeight: "800" },
  reservationDetails: { color: theme.muted, fontSize: 11, marginTop: 4 },
  reservationActions: { alignItems: "flex-end", gap: 7 },
  statusBadge: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 4, fontSize: 9, fontWeight: "800", overflow: "hidden" },
  cancelText: { color: theme.danger, fontSize: 11, fontWeight: "800" },
  modalOverlay: { flex: 1, justifyContent: "center", backgroundColor: "rgba(0,0,0,0.55)", padding: 20 },
  modalContent: { backgroundColor: theme.surface, padding: 22, borderRadius: 18, borderWidth: 1, borderColor: theme.border },
  modalTitle: { color: theme.text, fontSize: 22, fontWeight: "900", marginBottom: 12 },
  modalText: { color: theme.muted, fontSize: 13, marginTop: 6 },
  modalCancel: { marginTop: 14, alignItems: "center", paddingVertical: 8 },
});