import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, Animated, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "../assets/styles/home.styles";
import { COLORS } from "../constants/colors";
import { useRouter } from "expo-router";

const NoSettingsFound = () => {
  const router = useRouter();

  return (
    <View style={[styles.emptyState, { backgroundColor: COLORS.white, borderRadius: 16, padding: 24 }]}>
      <Ionicons
        name="alert-circle-outline"
        size={64}
        color={COLORS.textLight}
        style={{ marginBottom: 16 }}
      />
      <Text style={[styles.emptyStateTitle, { fontSize: 20, fontWeight: "bold", marginBottom: 8 }]}>
        No Spending Limit
      </Text>
      <Text style={[styles.emptyStateText, { textAlign: "center", marginBottom: 16 }]}>
        You haven't set a spending limit yet. Create a budget and start tracking your daily balance.
      </Text>
      <TouchableOpacity
        style={[styles.emptyStateButton, {
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 20,
          paddingVertical: 12,
          borderRadius: 30,
          backgroundColor: COLORS.primary
        }]}
        onPress={() => router.push("/start")}
      >
        <Ionicons name="settings-outline" size={20} color={COLORS.white} style={{ marginRight: 8 }} />
        <Text style={{ color: COLORS.white, fontWeight: "bold" }}>Set Spending Limit</Text>
      </TouchableOpacity>
    </View>
  );
};

export const BalanceCard = ({ summary = {}, settings = {}, transactions = [] }) => {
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

  if (!settings?.total_amount || parseFloat(settings.total_amount) <= 0) {
    return <NoSettingsFound />;
  }

  function getLocalDateWithoutTime(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  const totalAllowed = parseFloat(settings.total_amount) || 0;
  const days = parseInt(settings.period_days) || 1;
  const dailyLimit = totalAllowed / days;

  const today = getLocalDateWithoutTime(now);
  const startDateStr = settings.start_date;

  let availableToday = dailyLimit;

  if (startDateStr) {
    const startDateParsed = new Date(startDateStr);
    if (!isNaN(startDateParsed)) {
      const startDate = getLocalDateWithoutTime(startDateParsed);
      const msInDay = 24 * 60 * 60 * 1000;
      const diffDaysRaw = Math.floor((today - startDate) / msInDay);
      const diffDays = Math.max(0, Math.min(diffDaysRaw, days - 1)); // Asegurar que diffDays esté entre 0 y (days-1)

      // Calcular cuánto se permite gastar hasta el final del día actual (incluyendo hoy)
      const allowedSoFar = dailyLimit * (diffDays + 1);

      const expensesSoFar = transactions
        .filter(t => {
          if (!t.created_at) return false;
          const tDate = getLocalDateWithoutTime(new Date(t.created_at));
          return tDate >= startDate && tDate <= today;
        })
        .filter(t => {
          const amt = parseFloat(t.amount);
          return !isNaN(amt) && amt < 0;
        });

      const totalExpensesSoFar = expensesSoFar.reduce((acc, t) => acc + Math.abs(parseFloat(t.amount)), 0);

      availableToday = allowedSoFar - totalExpensesSoFar;
    }
  }

  const totalExpenses = Math.abs(parseFloat(summary.expenses)) || 0;
  const totalAvailable = totalAllowed - totalExpenses;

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
        style={{
          position: "absolute",
          top: 16,
          right: 16,
          zIndex: 10,
          padding: 4,
        }}
      >
        <Ionicons name="help-circle-outline" size={20} color={COLORS.textLight} />
      </TouchableOpacity>

      {/* Tooltip */}
      {showTooltip && (
        <>
          <Pressable
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 5,
            }}
            onPress={hideTooltip}
          />
          <TouchableOpacity
            activeOpacity={1}
            onPress={hideTooltip}
            style={{ position: "absolute", top: 38, right: 10, zIndex: 6 }}
          >
            <Animated.View
              style={{
                backgroundColor: COLORS.primary,
                padding: 14,
                borderRadius: 12,
                maxWidth: 280,
                opacity: tooltipOpacity,
                transform: [
                  {
                    translateY: tooltipOpacity.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 10], // efecto bajada suave
                    }),
                  },
                ],
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
                elevation: 5,
              }}
            >
              <Text style={{ color: COLORS.white, fontSize: 13, lineHeight: 18 }}>
                📅 <Text style={{ fontWeight: "bold" }}>Total Balance:</Text> This is the amount you should aim to spend today. If you spend less, the leftover will roll over to tomorrow — smart savings!
                {"\n\n"}
                📊 <Text style={{ fontWeight: "bold" }}>Total Available:</Text> Shows how much of your full budget is still safe to use until the end of your period.
                {"\n\n"}
                💡 <Text style={{ fontStyle: "italic" }}>
                  Tip: Swipe the card to explore more insights about your money and spending habits.
                </Text>
              </Text>
              <View
                style={{
                  position: "absolute",
                  top: -8,
                  right: 12,
                  width: 0,
                  height: 0,
                  borderLeftWidth: 8,
                  borderRightWidth: 8,
                  borderBottomWidth: 8,
                  borderLeftColor: "transparent",
                  borderRightColor: "transparent",
                  borderBottomColor: COLORS.primary,
                }}
              />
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
        {totalAllowed.toFixed(2)}€
        <Text style={styles.smallText}> in {days} {days === 1 ? "day" : "days"}</Text>
      </Text>

      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          marginTop: 25,
        }}
      >
        <View style={{ flex: 1, alignItems: "center" }}>
          <Ionicons
            name="wallet-outline"
            size={30}
            color={availableToday < 0 ? COLORS.expense : COLORS.income}
            style={{ marginBottom: 4 }}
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
                color: availableToday < 0 ? COLORS.expense : COLORS.income,
              },
            ]}
          >
            {availableToday.toFixed(2)}€
          </Text>
        </View>

        <View
          style={{
            width: 1,
            backgroundColor: COLORS.border,
            marginHorizontal: 16,
          }}
        />

        <View style={{ flex: 1, alignItems: "center" }}>
          <Ionicons
            name="calendar-outline"
            size={30}
            color={totalAvailable < 0 ? COLORS.expense : COLORS.income}
            style={{ marginBottom: 4 }}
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
                color: totalAvailable < 0 ? COLORS.expense : COLORS.income,
              },
            ]}
          >
            {totalAvailable.toFixed(2)}€
          </Text>
        </View>
      </View>
    </View>
  );
};
