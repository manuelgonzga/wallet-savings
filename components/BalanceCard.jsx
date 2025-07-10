import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, Animated, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "../assets/styles/home.styles";
import { COLORS } from "../constants/colors";
import { useRouter } from "expo-router";
import { getCurrencySymbol } from "../constants/currencies";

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

  // Log para debugging
  useEffect(() => {
    console.log("BalanceCard - Settings updated:", {
      total_amount: settings?.total_amount,
      period_days: settings?.period_days,
      start_date: settings?.start_date
    });
    console.log("BalanceCard - Summary:", summary);
    console.log("BalanceCard - Transactions count:", transactions?.length || 0);
  }, [settings, summary, transactions]);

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

  function getLocalDateWithoutTime(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  // Valores con validaciones robustas
  const totalAllowed = Math.max(0, parseFloat(settings.total_amount) || 0);
  const days = Math.max(1, parseInt(settings.period_days) || 1);
  const dailyLimit = totalAllowed / days;

  const today = getLocalDateWithoutTime(now);
  const startDateStr = settings.start_date;

  let availableToday = dailyLimit;

  if (startDateStr) {
    const startDateParsed = new Date(startDateStr);
    if (!isNaN(startDateParsed.getTime())) {
      const startDate = getLocalDateWithoutTime(startDateParsed);
      const msInDay = 24 * 60 * 60 * 1000;
      const diffDaysRaw = Math.floor((today - startDate) / msInDay);
      const diffDays = Math.max(0, Math.min(diffDaysRaw, days - 1)); // Asegurar que diffDays esté entre 0 y (days-1)

      // Calcular cuánto se permite gastar hasta el final del día actual (incluyendo hoy)
      const allowedSoFar = dailyLimit * (diffDays + 1);

      const expensesSoFar = (transactions || [])
        .filter(t => {
          if (!t?.created_at) return false;
          try {
            const tDate = getLocalDateWithoutTime(new Date(t.created_at));
            return tDate >= startDate && tDate <= today;
          } catch (e) {
            console.warn("Invalid transaction date:", t.created_at);
            return false;
          }
        })
        .filter(t => {
          const amt = parseFloat(t.amount);
          return !isNaN(amt) && amt < 0;
        });

      const totalExpensesSoFar = expensesSoFar.reduce((acc, t) => {
        const amt = parseFloat(t.amount);
        return acc + (isNaN(amt) ? 0 : Math.abs(amt));
      }, 0);

      availableToday = allowedSoFar - totalExpensesSoFar;
    }
  }

  // Cálculo del total disponible con validaciones robustas
  const totalExpenses = Math.abs(parseFloat(summary?.expenses) || 0);
  const totalAvailable = Math.max(0, totalAllowed - totalExpenses);

  // Validaciones finales para asegurar valores válidos
  const finalAvailableToday = isNaN(availableToday) ? 0 : availableToday;
  const finalTotalAvailable = isNaN(totalAvailable) ? 0 : totalAvailable;

  console.log("BalanceCard - Final calculations:", {
    totalAllowed,
    days,
    dailyLimit,
    totalExpenses,
    availableToday: finalAvailableToday,
    totalAvailable: finalTotalAvailable
  });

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
