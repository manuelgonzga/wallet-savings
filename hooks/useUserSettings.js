import { useState, useCallback } from "react";
import { API_URL } from "../constants/api";
import { Alert } from "react-native";

export const useUserSettings = (userId) => {
  const [settings, setSettings] = useState({
    id: null,
    total_amount: 0,
    period_days: 0,
    start_date: "",
    settings_tag: null,
    is_active: false,
  });
  const [settingsHistory, setSettingsHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Obtener configuración activa del usuario
  const fetchSettings = useCallback(async () => {
    if (!userId) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/settings/${userId}`);
    
      if (!response.ok) {
        console.warn("No user settings found");
        setSettings({ 
          id: null,
          total_amount: 0, 
          period_days: 0, 
          start_date: "",
          settings_tag: null,
          is_active: false
        });
        return;
      }
      const data = await response.json();
      setSettings({
        id: data.id,
        total_amount: data.total_amount,
        period_days: data.period_days,
        start_date: data.start_date || "",
        settings_tag: data.settings_tag,
        is_active: data.is_active
      });
    } catch (error) {
      console.error("Error fetching user settings:", error);
    }
  }, [userId]);

  // Obtener historial de configuraciones
  const fetchSettingsHistory = useCallback(async () => {
    if (!userId) return;
    
    try {
      setIsLoading(true);
      const response = await fetch(`${API_URL}/settings/${userId}/history`);
      
      if (!response.ok) {
        console.warn("No settings history found");
        setSettingsHistory([]);
        return;
      }
      
      const data = await response.json();
      setSettingsHistory(data);
    } catch (error) {
      console.error("Error fetching settings history:", error);
      Alert.alert("Error", "Failed to load settings history");
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  // Obtener configuración por settings_tag específico
  const fetchSettingsByTag = useCallback(async (settingsTag) => {
    if (!settingsTag) return null;
    
    try {
      const response = await fetch(`${API_URL}/settings/tag/${settingsTag}`);
      
      if (!response.ok) {
        console.warn("Settings not found for tag:", settingsTag);
        return null;
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching settings by tag:", error);
      return null;
    }
  }, []);

  // Crear nueva configuración del usuario (crea un nuevo período)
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
        id: data.id,
        total_amount: data.total_amount,
        period_days: data.period_days,
        start_date: data.start_date,
        settings_tag: data.settings_tag,
        is_active: data.is_active
      });

      Alert.alert("Success", "New budget period created successfully");
      return data;
    } catch (error) {
      console.error("Error saving user settings:", error);
      Alert.alert("Error", error.message);
      throw error;
    }
  };

  // Crear nuevo período con límite de gasto actualizado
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
        id: data.id,
        total_amount: data.total_amount,
        start_date: data.start_date,
        settings_tag: data.settings_tag,
        is_active: data.is_active
      }));

      Alert.alert("Success", "New budget period created with updated spending limit");
      return true;
    } catch (error) {
      console.error("Error updating spending limit:", error);
      Alert.alert("Error", error.message);
      return false;
    }
  }, [userId, settings.period_days]);

  // Crear nuevo período con días actualizados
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
        id: data.id,
        period_days: data.period_days,
        start_date: data.start_date,
        settings_tag: data.settings_tag,
        is_active: data.is_active
      }));

      Alert.alert("Success", "New budget period created with updated duration");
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

      setSettings({ 
        id: null,
        total_amount: 0, 
        period_days: 0, 
        start_date: "",
        settings_tag: null,
        is_active: false
      });
      Alert.alert("Success", "Settings deleted successfully");
    } catch (error) {
      console.error("Error deleting user settings:", error);
      Alert.alert("Error", error.message);
    }
  };

    // *** Aquí agregamos la función para borrar configuración específica por settings_tag ***
  const deleteSettingsByTag = async (settingsTag) => {
    if (!settingsTag) {
      Alert.alert("Error", "Settings tag is required to delete");
      return false;
    }

    try {
      const response = await fetch(`${API_URL}/settings/${settingsTag}/delete`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to delete settings");
      }

      Alert.alert("Success", "Budget Period deleted successfully");
      return true;
    } catch (error) {
      console.error("Error deleting settings by tag:", error);
      Alert.alert("Error", error.message);
      return false;
    }
  };

  return {
    settings,
    settingsHistory,
    isLoading,
    fetchSettings,
    fetchSettingsHistory,
    fetchSettingsByTag,
    saveSettings,
    updateSpendingLimit,
    updatePeriodDays,
    deleteSettings,
    deleteSettingsByTag,
  };
};
