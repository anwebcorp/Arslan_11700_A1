import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { useCart } from "../context/CartContext";
import { useTheme } from "../context/ThemeContext";
import { apiClient } from "../api/client";

const categoryNames = ["Starters", "Mains", "Desserts", "Drinks"];

const imageMap = {
  "Garlic Bread": "https://images.unsplash.com/photo-1573140401552-3fab0b59e02d?auto=format&fit=crop&w=900&q=84",
  Bruschetta: "https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?auto=format&fit=crop&w=900&q=84",
  "Buffalo Wings": "https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=900&q=84",
  "Grilled Beef Steak": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=84",
  "Zinger Burger": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=84",
  "Cheeseburger Deluxe": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=84",
  "Margherita Pizza": "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=84",
  "BBQ Chicken Pizza": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=84",
  "Chicken Alfredo Pasta": "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=900&q=84",
  "Fettuccine Alfredo": "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=900&q=84",
  "Caesar Salad": "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&w=900&q=84",
  "Chocolate Lava Cake": "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=84",
  "New York Cheesecake": "https://images.unsplash.com/photo-1524351199678-941a58a3df50?auto=format&fit=crop&w=900&q=84",
  Tiramisu: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=84",
  "Fresh Lemonade": "https://images.unsplash.com/photo-1523677011781-c91d1bbe2f0d?auto=format&fit=crop&w=900&q=84",
  "Fresh Mint Lemonade": "https://images.unsplash.com/photo-1523677011781-c91d1bbe2f0d?auto=format&fit=crop&w=900&q=84",
  "Iced Caramel Macchiato": "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=84",
  "Mango Smoothie": "https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?auto=format&fit=crop&w=900&q=84",
};

const fallbackImage = "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=84";

export default function MenuScreen() {
  const { dispatch, state } = useCart();
  const { theme } = useTheme();
  const styles = createStyles(theme);
  const { width } = useWindowDimensions();
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [menuError, setMenuError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Mains");
  const flatListRef = useRef(null);

  const loadMenu = () => {
    setLoading(true);
    setMenuError("");
    apiClient("/menu")
      .then((items) => setMenuItems(items.map((item) => ({ ...item, id: item._id || item.id }))))
      .catch((error) => setMenuError(error.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadMenu(); }, []);

  const filteredItems = menuItems.filter((item) =>
    item.category === selectedCategory &&
    item.isAvailable !== false &&
    item.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );
  const numColumns = width >= 1050 ? 3 : width >= 700 ? 2 : 1;
  const cartCount = state.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        key={`${numColumns}`}
        numColumns={numColumns}
        columnWrapperStyle={numColumns > 1 ? styles.columnWrapper : null}
        data={filteredItems}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <View style={styles.hero}>
              <Image
                source={{ uri: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1800&q=88" }}
                style={styles.heroImage}
              />
              <View style={styles.heroOverlay}>
                <Text style={styles.heroKicker}>MEAT. HEAT. REPEAT.</Text>
                <Text style={styles.heroTitle}>Made for serious{"\n"}appetite.</Text>
                <View style={styles.heroMeta}><Text style={styles.heroMetaText}>Fresh from the grill</Text><Text style={styles.heroDot}>  •  </Text><Text style={styles.heroMetaText}>30–40 min</Text></View>
              </View>
            </View>

            <View style={styles.toolbar}>
              <View style={styles.searchBox}>
                <Text style={styles.searchIcon}>⌕</Text>
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search the menu"
                  placeholderTextColor={theme.muted}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity onPress={() => setSearchQuery("")}><Text style={styles.clearText}>Clear</Text></TouchableOpacity>
                )}
              </View>
              {cartCount > 0 && <View style={styles.cartBadge}><Text style={styles.cartBadgeText}>{cartCount} in cart</Text></View>}
            </View>

            <FlatList
              horizontal
              data={categoryNames}
              keyExtractor={(item) => item}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categories}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.category, selectedCategory === item && styles.categoryActive]}
                  onPress={() => setSelectedCategory(item)}
                >
                  <Text style={[styles.categoryText, selectedCategory === item && styles.categoryTextActive]}>
                    {{ Starters: "◌", Mains: "◆", Desserts: "◇", Drinks: "●" }[item]}  {item}
                  </Text>
                </TouchableOpacity>
              )}
            />
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>{selectedCategory}</Text>
              <Text style={styles.sectionCount}>{filteredItems.length} choices</Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.state}>            <ActivityIndicator size="large" color={theme.primary} /><Text style={styles.stateText}>Preparing the menu...</Text></View>
          ) : menuError ? (
            <View style={styles.state}><Text style={styles.errorText}>{menuError}</Text><TouchableOpacity style={styles.retryButton} onPress={loadMenu}><Text style={styles.retryText}>Try again</Text></TouchableOpacity></View>
          ) : (
            <View style={styles.state}><Text style={styles.emptyText}>No dishes match your search.</Text></View>
          )
        }
        renderItem={({ item }) => {
          const image = item.image && !item.image.includes("placeholder") ? item.image : (imageMap[item.name] || fallbackImage);
          const quantity = state.items.find((entry) => entry.id === item.id)?.quantity || 0;
          return (
            <View style={[styles.card, numColumns > 1 && styles.cardGrid]}>
              <View style={styles.imageWrap}>
                <Image source={{ uri: image }} style={styles.cardImage} />
                {item.isSpecial && <View style={styles.specialBadge}><Text style={styles.specialText}>CHEF'S PICK</Text></View>}
              </View>
              <View style={styles.cardBody}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text numberOfLines={2} style={styles.description}>{item.description}</Text>
                <View style={styles.cardFooter}>
                  <Text style={styles.price}>PKR {Number(item.price).toLocaleString()}</Text>
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={quantity > 0 ? `${item.name}, ${quantity} in cart. Add another` : `Add ${item.name} to cart`}
                    style={[styles.addButton, quantity > 0 && styles.addButtonActive]}
                    onPress={() => dispatch({ type: "ADD_ITEM", payload: item })}
                  >
                    <Text style={styles.addButtonText}>{quantity > 0 ? `+ ${quantity}` : "+"}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const createStyles = (theme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  listContent: { paddingBottom: 30 },
  hero: { height: 260, marginHorizontal: 18, marginTop: 12, borderRadius: 22, overflow: "hidden", backgroundColor: "#1E2B22" },
  heroImage: { width: "100%", height: "100%", resizeMode: "cover" },
  heroOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(24,32,27,0.55)", justifyContent: "center", paddingHorizontal: 36 },
  heroKicker: { color: theme.accent, fontSize: 11, fontWeight: "900", letterSpacing: 2.2, marginBottom: 8 },
  heroTitle: { color: "#FFF", fontSize: 38, lineHeight: 42, fontWeight: "900", letterSpacing: -1.2 },
  heroMeta: { flexDirection: "row", marginTop: 15 },
  heroMetaText: { color: "#FFF", fontSize: 12, fontWeight: "700" },
  heroDot: { color: theme.accent },
  toolbar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, marginTop: 16 },
  searchBox: { flex: 1, height: 48, borderRadius: 13, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, flexDirection: "row", alignItems: "center", paddingHorizontal: 14 },
  searchIcon: { color: theme.muted, fontSize: 20, marginRight: 7 },
  searchInput: { flex: 1, height: "100%", color: theme.text, outlineStyle: "none" },
  clearText: { color: theme.primary, fontWeight: "900", fontSize: 12 },
  cartBadge: { backgroundColor: theme.text, borderRadius: 12, marginLeft: 10, paddingHorizontal: 12, height: 48, justifyContent: "center" },
  cartBadgeText: { color: theme.surface, fontWeight: "900", fontSize: 12 },
  categories: { paddingHorizontal: 18, paddingVertical: 14 },
  category: { height: 38, borderRadius: 19, backgroundColor: theme.surfaceMuted, justifyContent: "center", paddingHorizontal: 16, marginRight: 8 },
  categoryActive: { backgroundColor: theme.primary },
  categoryText: { color: theme.muted, fontWeight: "800", fontSize: 12 },
  categoryTextActive: { color: "#FFF" },
  sectionHeading: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", paddingHorizontal: 18, marginBottom: 10 },
  sectionTitle: { color: theme.text, fontSize: 24, fontWeight: "900", letterSpacing: -0.5 },
  sectionCount: { color: theme.muted, fontSize: 12, fontWeight: "700" },
  columnWrapper: { paddingHorizontal: 18, gap: 12 },
  card: { backgroundColor: theme.surface, borderRadius: 18, marginBottom: 12, marginHorizontal: 18, borderWidth: 1, borderColor: theme.border, overflow: "hidden" },
  cardGrid: { flex: 1, marginHorizontal: 0 },
  imageWrap: { height: 180, backgroundColor: theme.surfaceMuted },
  cardImage: { width: "100%", height: "100%", resizeMode: "cover" },
  specialBadge: { position: "absolute", left: 12, top: 12, backgroundColor: theme.accent, borderRadius: 7, paddingHorizontal: 8, paddingVertical: 5 },
  specialText: { color: "#222A24", fontSize: 9, fontWeight: "900", letterSpacing: 0.6 },
  cardBody: { padding: 14 },
  itemName: { color: theme.text, fontSize: 17, fontWeight: "900" },
  description: { color: theme.muted, fontSize: 12, lineHeight: 18, height: 36, marginTop: 5 },
  cardFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 12 },
  price: { color: theme.primary, fontSize: 15, fontWeight: "900" },
  addButton: { width: 40, height: 40, borderRadius: 14, backgroundColor: theme.text, alignItems: "center", justifyContent: "center" },
  addButtonActive: { backgroundColor: theme.primary },
  addButtonText: { color: "#FFF", fontSize: 20, lineHeight: 22, fontWeight: "900" },
  state: { minHeight: 220, alignItems: "center", justifyContent: "center", marginHorizontal: 18, padding: 18 },
  stateText: { color: theme.muted, marginTop: 10 },
  errorText: { color: theme.danger, textAlign: "center", marginBottom: 12 },
  retryButton: { backgroundColor: theme.primary, borderRadius: 10, paddingHorizontal: 18, paddingVertical: 10 },
  retryText: { color: "#FFF", fontWeight: "900" },
  emptyText: { color: theme.muted, textAlign: "center" },
});
