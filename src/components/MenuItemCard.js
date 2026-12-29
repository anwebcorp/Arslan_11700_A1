import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import { useTheme } from "../context/ThemeContext";

function MenuItemCard({ item, onAddToCart, onToggleFavorite, isFavorite }) {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  return (
    <View style={styles.card}>
      <Image source={item.image ? { uri: item.image } : require("../../assets/brand/logo-mark.png")} style={styles.image} />
      <View style={styles.details}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.price}>PKR {Number(item.price).toFixed(2)}</Text>
      </View>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={isFavorite ? `Remove ${item.name} from favorites` : `Add ${item.name} to favorites`}
        onPress={() => onToggleFavorite(item.id)}
        style={styles.favorite}
      >
        <Text style={styles.favoriteText}>{isFavorite ? "♥" : "♡"}</Text>
      </TouchableOpacity>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Add ${item.name} to cart`} style={styles.addBtn} onPress={() => onAddToCart(item)}>
        <Text style={styles.addText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

export default React.memo(MenuItemCard);

const createStyles = (theme) => StyleSheet.create({
  card: { flexDirection: "row", backgroundColor: theme.surface, padding: 12, borderRadius: 14, marginBottom: 10, alignItems: "center", borderWidth: 1, borderColor: theme.border },
  image: { width: 62, height: 62, borderRadius: 11, backgroundColor: theme.surfaceMuted },
  details: { flex: 1, marginLeft: 11 },
  name: { color: theme.text, fontSize: 14, fontWeight: "800" },
  price: { color: theme.primary, fontWeight: "800", fontSize: 12, marginTop: 4 },
  favorite: { marginRight: 10, minWidth: 34, minHeight: 34, alignItems: "center", justifyContent: "center" },
  favoriteText: { color: theme.primary, fontSize: 20 },
  addBtn: { width: 36, height: 36, backgroundColor: theme.primary, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  addText: { color: "#FFFFFF", fontSize: 20, fontWeight: "800" },
});