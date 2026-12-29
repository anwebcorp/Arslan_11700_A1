import { useCallback, useEffect, useState } from "react";
import { apiClient } from "../api/client";

export function useReservation() {
  const [reservations, setReservations] = useState([]);
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [availableTables, existingReservations] = await Promise.all([
        apiClient("/reservations/tables"),
        apiClient("/reservations/my"),
      ]);
      setTables(availableTables.map((table) => ({ ...table, id: table._id || table.id })));
      setReservations(existingReservations.map((reservation) => ({
        ...reservation,
        id: reservation._id || reservation.id,
        tableId: reservation.tableId?._id || reservation.tableId,
        tableNumber: reservation.tableId?.tableNumber,
      })));
    } catch (loadError) {
      setError(loadError.message || "Could not load reservations");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const findAvailableTable = (date, timeSlot, partySize) => {
    const bookedTableIds = reservations
      .filter((reservation) =>
        reservation.date === date &&
        reservation.timeSlot === timeSlot &&
        reservation.status !== "Declined" &&
        reservation.status !== "Cancelled"
      )
      .map((r) => r.tableId);

    return tables
      .filter((table) => table.capacity >= partySize && table.isAvailable !== false)
      .sort((a, b) => a.capacity - b.capacity)
      .find((table) => !bookedTableIds.includes(table.id));
  };

  const checkAvailability = (date, timeSlot, partySize) =>
    Boolean(findAvailableTable(date, timeSlot, partySize));

  const createReservation = async (reservationData) => {
    const newReservation = await apiClient("/reservations", "POST", {
      tableId: reservationData.tableId,
      date: reservationData.date,
      timeSlot: reservationData.timeSlot,
      partySize: parseInt(reservationData.partySize),
      phone: reservationData.phone,
    });
    newReservation.id = newReservation._id || newReservation.id;
    newReservation.tableNumber = reservationData.tableNum;
    setReservations((prev) => [...prev, newReservation]);
    return newReservation;
  };

  const cancelReservation = async (id) => {
    const cancelled = await apiClient(`/reservations/${id}`, "DELETE");
    setReservations((prev) => prev.map((reservation) =>
      reservation.id === id ? { ...reservation, ...cancelled, status: "Cancelled" } : reservation
    ));
  };

  return { reservations, tables, loading, error, refresh, findAvailableTable, checkAvailability, createReservation, cancelReservation };
}