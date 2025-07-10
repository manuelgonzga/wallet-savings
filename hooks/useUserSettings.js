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

  // Actualizar solo el límite de gasto (mantiene period_days y start_date)
  const updateSpendingLimit = useCallback(async (newTotalAmount) => {
    try {
      const response = await fetch(`${API_URL}/settings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: userId,
          total_amount: newTotalAmount,
          period_days: settings.period_days, // Mantener el período actual
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update spending limit");
      }

      const data = await response.json();
      setSettings(prev => ({
        ...prev,
        total_amount: data.total_amount,
        // Asegurar que se mantenga la start_date
        start_date: data.start_date || prev.start_date,
      }));

      Alert.alert("Success", "Spending limit updated successfully");
      return true;
    } catch (error) {
      console.error("Error updating spending limit:", error);
      Alert.alert("Error", error.message);
      return false;
    }
  }, [userId, settings.period_days]);

  // Actualizar solo el período de días (mantiene total_amount y start_date)
  const updatePeriodDays = useCallback(async (newPeriodDays) => {
    try {
      const response = await fetch(`${API_URL}/settings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: userId,
          total_amount: settings.total_amount, // Mantener el límite actual
          period_days: newPeriodDays,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update budget period");
      }

      const data = await response.json();
      setSettings(prev => ({
        ...prev,
        period_days: data.period_days,
        // Asegurar que se mantenga la start_date
        start_date: data.start_date || prev.start_date,
      }));

      Alert.alert("Success", "Budget period updated successfully");
      return true;
    } catch (error) {
      console.error("Error updating budget period:", error);
      Alert.alert("Error", error.message);
      return false;
    }
  }, [userId, settings.total_amount]);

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
    updateSpendingLimit,
    updatePeriodDays,
    deleteSettings,
  };
};
