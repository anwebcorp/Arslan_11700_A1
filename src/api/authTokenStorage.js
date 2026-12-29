import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const TOKEN_KEY = "userToken";
const USER_KEY = "userData";

export async function getAuthToken() {
  if (Platform.OS === "web") {
    return AsyncStorage.getItem(TOKEN_KEY);
  }

  const secureToken = await SecureStore.getItemAsync(TOKEN_KEY);
  if (secureToken) return secureToken;

  const legacyToken = await AsyncStorage.getItem(TOKEN_KEY);
  if (!legacyToken) return null;

  await SecureStore.setItemAsync(TOKEN_KEY, legacyToken);
  await AsyncStorage.removeItem(TOKEN_KEY);
  return legacyToken;
}

export async function setAuthToken(token) {
  if (Platform.OS === "web") {
    await AsyncStorage.setItem(TOKEN_KEY, token);
    return;
  }

  await SecureStore.setItemAsync(TOKEN_KEY, token);
  await AsyncStorage.removeItem(TOKEN_KEY);
}

export async function removeAuthToken() {
  if (Platform.OS === "web") {
    await AsyncStorage.removeItem(TOKEN_KEY);
    return;
  }

  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await AsyncStorage.removeItem(TOKEN_KEY);
}

export async function getAuthUser() {
  if (Platform.OS === "web") {
    const storedUser = await AsyncStorage.getItem(USER_KEY);
    return storedUser ? JSON.parse(storedUser) : null;
  }

  const secureUser = await SecureStore.getItemAsync(USER_KEY);
  if (secureUser) return JSON.parse(secureUser);

  const legacyUser = await AsyncStorage.getItem(USER_KEY);
  if (!legacyUser) return null;

  await SecureStore.setItemAsync(USER_KEY, legacyUser);
  await AsyncStorage.removeItem(USER_KEY);
  return JSON.parse(legacyUser);
}

export async function setAuthUser(user) {
  const serializedUser = JSON.stringify(user);
  if (Platform.OS === "web") {
    await AsyncStorage.setItem(USER_KEY, serializedUser);
    return;
  }

  await SecureStore.setItemAsync(USER_KEY, serializedUser);
  await AsyncStorage.removeItem(USER_KEY);
}

export async function removeAuthUser() {
  if (Platform.OS === "web") {
    await AsyncStorage.removeItem(USER_KEY);
    return;
  }

  await SecureStore.deleteItemAsync(USER_KEY);
  await AsyncStorage.removeItem(USER_KEY);
}
