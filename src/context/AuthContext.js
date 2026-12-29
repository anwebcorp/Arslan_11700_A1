import React, { createContext, useContext, useEffect, useState } from "react";
import {
  getAuthToken,
  getAuthUser,
  removeAuthToken,
  removeAuthUser,
  setAuthToken,
  setAuthUser,
} from "../api/authTokenStorage";

const AuthContext = createContext(null);
const SESSION_RESTORE_TIMEOUT_MS = 10000;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isReady, setIsReady] = useState(false);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    const restoreSession = async () => {
      let timeoutId;
      try {
        const [storedUser, token] = await Promise.race([
          Promise.all([getAuthUser(), getAuthToken()]),
          new Promise((_, reject) => {
            timeoutId = setTimeout(
              () => reject(new Error("Timed out restoring the saved sign-in session.")),
              SESSION_RESTORE_TIMEOUT_MS,
            );
          }),
        ]);
        if (storedUser && token) setUser(storedUser);
        else await Promise.all([removeAuthUser(), removeAuthToken()]);
      } catch (error) {
        console.error("Could not restore the saved sign-in session.", error);
        setStorageError(true);
      } finally {
        clearTimeout(timeoutId);
        setIsReady(true);
      }
    };

    restoreSession();
  }, []);

  const login = async (userData, token) => {
    if (!token) throw new Error("The server did not return an authentication token.");
    await Promise.all([setAuthToken(token), setAuthUser(userData)]);
    setStorageError(false);
    setUser(userData);
  };

  const logout = async () => {
    await Promise.all([removeAuthUser(), removeAuthToken()]);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isReady, storageError, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};