import { useState, useCallback } from "react";
import { API_URL } from "../constants/api";
import { Alert } from "react-native";

export const useUserSettings = (userId) => {
  const [settings, setSettings] = useState({
    total_amount: 0,
    period_days: 0,
    start_date: "",
  });

  // Obtener configuración del usuario
  const fetchSettings = useCallback(async () => {
    if (!userId) {
      console.log("No userId provided");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/settings/${userId}`);
    
      if (!response.ok) {
        console.warn("No user settings found");
        setSettings({ total_amount: 0, period_days: 0, start_date: "" });
        return;
      }
      const data = await response.json();
      setSettings({
        total_amount: data.total_amount,
        period_days: data.period_days,
        start_date: data.start_date || ""
      });
    } catch (error) {
      console.error("Error fetching user settings:", error);
    }
  }, [userId]);

  // Crear o actualizar configuración del usuario
  const saveSettings = async (total_amount, period_days) => {
    try {
      const response = await fetch(`${API_URL}/settings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: userId,
          total_amount,
          period_days,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to save settings");
      }

      const data = await response.json();
      setSettings({
        total_amount: data.total_amount,
        period_days: data.period_days,
      });

      Alert.alert("Success", "Settings saved successfully");
    } catch (error) {
      console.error("Error saving user settings:", error);
      Alert.alert("Error", error.message);
    }
  };

  // Eliminar configuración del usuario
  const deleteSettings = async () => {
    try {
      const response = await fetch(`${API_URL}/settings/${userId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to delete settings");
      }

      setSettings({ total_amount: 0, period_days: 0 });
      Alert.alert("Success", "Settings deleted successfully");
    } catch (error) {
      console.error("Error deleting user settings:", error);
      Alert.alert("Error", error.message);
    }
  };

  return {
    settings,
    fetchSettings,
    saveSettings,
    deleteSettings,
  };
};
