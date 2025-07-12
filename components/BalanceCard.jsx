import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, Animated, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "../assets/styles/home.styles";
import { COLORS } from "../constants/colors";
import { useRouter } from "expo-router";
import { getCurrencySymbol } from "../constants/currencies";

// Funciones para manejo correcto de fechas (copiadas de GraphCard)
const extractDateString = (dateStr) => {
  if (!dateStr) return null;
  if (dateStr.includes(" ")) return dateStr.split(" ")[0];
  if (dateStr.includes("T")) return dateStr.split("T")[0];
  return dateStr;
};

const parseDateWithoutTimezone = (dateStr) => {
  return new Date(dateStr + "T00:00:00");
};

const NoSettingsFound = () => {
  const router = useRouter();

  return (
    <View style={[styles.emptyState, { backgroundColor: COLORS.white, borderRadius: 16, padding: 24 }]}>
      <Ionicons
        name="alert-circle-outline"
        size={64}
        color={COLORS.textLight}
        style={styles.noSettingsFoundIcon}
      />
      <Text style={[styles.emptyStateTitle, { fontSize: 20, fontWeight: "bold", marginBottom: 8 }]}>
        No Spending Limit
      </Text>
      <Text style={[styles.emptyStateText, { textAlign: "center", marginBottom: 16 }]}>
        You haven't set a spending limit yet. Create a budget and start tracking your daily balance.
      </Text>
      <TouchableOpacity
        style={styles.noSettingsFoundButton}
        onPress={() => router.push("/start")}
      >
        <Ionicons name="settings-outline" size={20} color={COLORS.white} style={styles.noSettingsFoundButtonIcon} />
        <Text style={styles.noSettingsFoundButtonText}>Set Spending Limit</Text>
      </TouchableOpacity>
    </View>
  );
};

export const BalanceCard = ({ summary = {}, settings = {}, transactions = [], currency = "USD" }) => {
  const [now, setNow] = useState(new Date());

  // Tooltip control
  const [showTooltip, setShowTooltip] = useState(false);
  const tooltipOpacity = useState(new Animated.Value(0))[0];

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let timeout;

    if (showTooltip) {
      Animated.spring(tooltipOpacity, {
        toValue: 1,
        useNativeDriver: true,
      }).start();

      timeout = setTimeout(() => {
        hideTooltip();
      }, 20000);
    } else {
      Animated.timing(tooltipOpacity, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }

    return () => clearTimeout(timeout);
  }, [showTooltip]);

  const hideTooltip = () => {
    Animated.timing(tooltipOpacity, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setShowTooltip(false));
  };

  const toggleTooltip = () => {
    if (showTooltip) {
      hideTooltip();
    } else {
      setShowTooltip(true);
    }
  };

  // Validaciones de seguridad para evitar cálculos con valores inválidos
  if (!settings?.total_amount || parseFloat(settings.total_amount) <= 0) {
    return <NoSettingsFound />;
  }

  // Valores con validaciones robustas
  const totalAllowed = Math.max(0, parseFloat(settings.total_amount) || 0);
  const days = Math.max(1, parseInt(settings.period_days) || 1);
  const dailyLimit = totalAllowed / days;

  // Usar la misma lógica de fechas que GraphCard
  const startDateStr = settings.start_date || new Date().toISOString().split("T")[0];
  const startDate = parseDateWithoutTimezone(extractDateString(startDateStr));
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let availableToday = dailyLimit;

  if (startDateStr) {
    // Calcular días transcurridos desde el inicio
    const msInDay = 24 * 60 * 60 * 1000;
    const diffDaysRaw = Math.floor((today - startDate) / msInDay);
    const diffDays = Math.max(0, Math.min(diffDaysRaw, days - 1));

    // Calcular cuánto se permite gastar hasta el final del día actual (incluyendo hoy)
    const allowedSoFar = dailyLimit * (diffDays + 1);

    // Calcular gastos del período usando la misma lógica que GraphCard
    const totalExpensesSoFar = (transactions || []).reduce((sum, tx) => {
      const amt = parseFloat(tx.amount);
      if (!isNaN(amt) && amt < 0 && tx.created_at) {
        const txDateStr = extractDateString(tx.created_at);
        const txDate = parseDateWithoutTimezone(txDateStr);
        
        // Solo contar gastos dentro del período de presupuesto
        if (txDate >= startDate && txDate <= today) {
          return sum + Math.abs(amt);
        }
      }
      return sum;
    }, 0);

    availableToday = allowedSoFar - totalExpensesSoFar;
  }

  // Cálculo del total disponible con validaciones robustas
  const totalExpenses = Math.abs(parseFloat(summary?.expenses) || 0);
  const totalAvailable = Math.max(0, totalAllowed - totalExpenses);

  // Validaciones finales para asegurar valores válidos
  const finalAvailableToday = isNaN(availableToday) ? 0 : availableToday;
  const finalTotalAvailable = isNaN(totalAvailable) ? 0 : totalAvailable;

  return (
    <View
      style={[
        styles.balanceCard,
        { backgroundColor: COLORS.white, borderRadius: 16, padding: 24, height: 242 },
      ]}
    >
      {/* ? icono de ayuda */}
      <TouchableOpacity
        onPress={toggleTooltip}
        style={styles.balanceCardHelpIcon}
      >
        <Ionicons name="help-circle-outline" size={20} color={COLORS.textLight} />
      </TouchableOpacity>

      {/* Tooltip */}
      {showTooltip && (
        <>
          <Pressable
            style={styles.balanceCardTooltipOverlay}
            onPress={hideTooltip}
          />
          <TouchableOpacity
            activeOpacity={1}
            onPress={hideTooltip}
            style={styles.balanceCardTooltipContainer}
          >
            <Animated.View
              style={[
                styles.balanceCardTooltip,
                {
                  opacity: tooltipOpacity,
                  transform: [
                    {
                      translateY: tooltipOpacity.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, 10], // efecto bajada suave
                      }),
                    },
                  ],
                },
              ]}
            >
              <Text style={styles.balanceCardTooltipText}>
                📅 <Text style={styles.balanceCardTooltipBold}>Total Balance:</Text> This is the amount you should aim to spend today. If you spend less, the leftover will roll over to tomorrow — smart savings!
                {"\n\n"}
                📊 <Text style={styles.balanceCardTooltipBold}>Total Available:</Text> Shows how much of your full budget is still safe to use until the end of your period.
                {"\n\n"}
                💡 <Text style={styles.balanceCardTooltipItalic}>
                  Tip: Swipe the card to explore more insights about your money and spending habits.
                </Text>
              </Text>
              <View style={styles.balanceCardTooltipArrow} />
            </Animated.View>
          </TouchableOpacity>
        </>
      )}

      <Text style={[styles.balanceTitle, { fontSize: 18, fontWeight: "bold" }]}>
        Spending Limit
      </Text>
      <Text
        style={[
          styles.balanceAmount,
          { fontSize: 26, fontWeight: "700", marginBottom: 14 },
        ]}
      >
        {totalAllowed.toFixed(2)}{getCurrencySymbol(currency)}
        <Text style={styles.smallText}> in {days} {days === 1 ? "day" : "days"}</Text>
      </Text>

      <View style={styles.balanceCardStatsContainer}>
        <View style={styles.balanceCardStatColumn}>
          <Ionicons
            name="wallet-outline"
            size={30}
            color={finalAvailableToday < 0 ? COLORS.expense : COLORS.income}
            style={styles.balanceCardStatIcon}
          />
          <Text style={[styles.balanceStatLabel, { fontSize: 16, marginBottom: 4 }]}>
            Total Balance
          </Text>
          <Text
            style={[
              styles.balanceStatAmount,
              {
                fontSize: 20,
                fontWeight: "600",
                color: finalAvailableToday < 0 ? COLORS.expense : COLORS.income,
              },
            ]}
          >
            {finalAvailableToday.toFixed(2)}{getCurrencySymbol(currency)}
          </Text>
        </View>

        <View style={styles.balanceCardStatDivider} />

        <View style={styles.balanceCardStatColumn}>
          <Ionicons
            name="calendar-outline"
            size={30}
            color={finalTotalAvailable < 0 ? COLORS.expense : COLORS.income}
            style={styles.balanceCardStatIcon}
          />
          <Text style={[styles.balanceStatLabel, { fontSize: 16, marginBottom: 4 }]}>
            Total Available
          </Text>
          <Text
            style={[
              styles.balanceStatAmount,
              {
                fontSize: 20,
                fontWeight: "600",
                color: finalTotalAvailable < 0 ? COLORS.expense : COLORS.income,
              },
            ]}
          >
            {finalTotalAvailable.toFixed(2)}{getCurrencySymbol(currency)}
          </Text>
        </View>
      </View>
    </View>
  );
};
