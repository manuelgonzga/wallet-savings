import { useState, useCallback, useRef } from "react";
import { API_URL } from "../constants/api";
import { Alert } from "react-native";

export const useAccount = (getToken, userId, userEmail) => {
  const [account, setAccount] = useState({
    username: "",
    currency: "USD",
    darkMode: false,
    loading: false,
  });

  // Use refs to avoid dependency issues
  const getTokenRef = useRef(getToken);
  const userEmailRef = useRef(userEmail);
  
  // Update refs when values change
  getTokenRef.current = getToken;
  userEmailRef.current = userEmail;

  // Crear cuenta por defecto con username basado en email
  const createDefaultAccount = useCallback(async () => {
    try {
      const token = await getTokenRef.current();
      const defaultUsername = userEmailRef.current ? userEmailRef.current.split('@')[0] : 'user';
      
      const response = await fetch(`${API_URL}/account`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: userId,
          username: defaultUsername,
          currency_preference: "USD",
          dark_mode: false,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setAccount({
          username: data.username,
          currency: data.currency_preference,
          darkMode: data.dark_mode,
          loading: false,
        });
      } else {
        const errorData = await response.json();
        console.error("Error creating default account:", errorData);
        setAccount(prev => ({ ...prev, loading: false }));
      }
    } catch (error) {
      console.error("Error creating default account:", error);
      setAccount(prev => ({ ...prev, loading: false }));
    }
  }, [userId]);

  // Obtener información de la cuenta del usuario
  const fetchAccount = useCallback(async () => {
    if (!userId) {
      return;
    }

    setAccount(prev => ({ ...prev, loading: true }));

    try {
      const token = await getTokenRef.current();
      const response = await fetch(`${API_URL}/account/${userId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.ok) {
        const data = await response.json();
        setAccount({
          username: data.username || "",
          currency: data.currency_preference || "USD",
          darkMode: data.dark_mode || false,
          loading: false,
        });
      } else if (response.status === 404) {
        // Usuario no tiene cuenta aún, crear una con el email por defecto
        await createDefaultAccount();
      } else {
        console.warn("Failed to fetch account");
        setAccount(prev => ({ ...prev, loading: false }));
      }
    } catch (error) {
      console.error("Error fetching account:", error);
      setAccount(prev => ({ ...prev, loading: false }));
    }
  }, [userId, createDefaultAccount]);

  // Actualizar username
  const updateUsername = useCallback(async (newUsername) => {
    try {
      const token = await getTokenRef.current();
      const response = await fetch(`${API_URL}/account/${userId}/username`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: newUsername,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setAccount(prev => ({
          ...prev,
          username: data.username,
        }));
        Alert.alert("Success", "Username updated successfully");
        return true;
      } else {
        // Handle non-JSON error responses
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json();
          Alert.alert("Error", errorData.error || "Failed to update username");
        } else {
          // Server returned HTML/text instead of JSON
          const errorText = await response.text();
          console.error("Server error (non-JSON):", errorText);
          Alert.alert("Error", `Server error: ${response.status} ${response.statusText}`);
        }
        return false;
      }
    } catch (error) {
      console.error("Error updating username:", error);
      Alert.alert("Error", "Failed to update username. Please try again.");
      return false;
    }
  }, [userId]);

  // Actualizar moneda
  const updateCurrency = useCallback(async (newCurrency) => {
    try {
      const token = await getTokenRef.current();
      const response = await fetch(`${API_URL}/account/${userId}/currency`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currency_preference: newCurrency,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setAccount(prev => ({
          ...prev,
          currency: data.currency_preference,
        }));
        Alert.alert("Success", "Currency updated successfully");
        return true;
      } else {
        // Handle non-JSON error responses
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json();
          Alert.alert("Error", errorData.error || "Failed to update currency");
        } else {
          // Server returned HTML/text instead of JSON
          const errorText = await response.text();
          console.error("Server error (non-JSON):", errorText);
          Alert.alert("Error", `Server error: ${response.status} ${response.statusText}`);
        }
        return false;
      }
    } catch (error) {
      console.error("Error updating currency:", error);
      Alert.alert("Error", "Failed to update currency. Please try again.");
      return false;
    }
  }, [userId]);

  // Actualizar dark mode
  const updateDarkMode = useCallback(async (newDarkMode) => {
    try {
      const token = await getTokenRef.current();
      const response = await fetch(`${API_URL}/account/${userId}/dark-mode`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          dark_mode: newDarkMode,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        
        // Validar que la respuesta tenga la estructura esperada
        if (data && data.account && typeof data.account.dark_mode === 'boolean') {
          setAccount(prev => ({
            ...prev,
            darkMode: data.account.dark_mode,
          }));
          Alert.alert("Success", "Dark mode preference updated successfully");
          return true;
        } else {
          // Fallback: si la respuesta no tiene la estructura esperada
          console.error("Unexpected response structure:", data);
          Alert.alert("Error", "Unexpected response from server");
          return false;
        }
      } else {
        // Handle non-JSON error responses
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          const errorData = await response.json();
          Alert.alert("Error", errorData.error || "Failed to update dark mode");
        } else {
          // Server returned HTML/text instead of JSON
          const errorText = await response.text();
          console.error("Server error (non-JSON):", errorText);
          Alert.alert("Error", `Server error: ${response.status} ${response.statusText}`);
        }
        return false;
      }
    } catch (error) {
      console.error("Error updating dark mode:", error);
      Alert.alert("Error", "Failed to update dark mode. Please try again.");
      return false;
    }
  }, [userId]);

  return {
    account,
    fetchAccount,
    updateUsername,
    updateCurrency,
    updateDarkMode,
  };
};
