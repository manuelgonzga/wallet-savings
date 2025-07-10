import React, { useEffect, useState, useRef } from "react";
import { View, Text, Animated, Easing, TouchableOpacity, Pressable } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../constants/colors";
import { styles } from "../assets/styles/home.styles";
import { getCurrencySymbol } from "../constants/currencies";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export const RealtimeDecimalCard = ({ settings = {}, transactions = [], currency = "USD" }) => {
  const [currentValue, setCurrentValue] = useState(0);
  const [showTooltip, setShowTooltip] = useState(false);
  const tooltipOpacity = useRef(new Animated.Value(0)).current;

  // Valores con validaciones robustas
  const totalAmount = Math.max(0, parseFloat(settings?.total_amount) || 0);
  const periodDays = Math.max(1, parseInt(settings?.period_days) || 1);
  const totalTenths = periodDays * 24 * 60 * 60 * 10;

  const increment = totalAmount / totalTenths; // incremento cada 0.1s
  const perSecond = increment * 10;

  const progressAnim = useRef(new Animated.Value(0)).current;

  // Log para debugging
  useEffect(() => {
    console.log("RealtimeDecimalCard - Settings updated:", {
      total_amount: settings?.total_amount,
      period_days: settings?.period_days,
      start_date: settings?.start_date,
      totalAmount,
      periodDays,
      increment
    });
  }, [settings, totalAmount, periodDays, increment]);

  // Colores
  const negativeBase = "#D32F2F"; // Rojo oscuro
  const negativeProgress = "#E57373"; // Rojo claro

  const positiveBase = "#2E7D32"; // Verde oscuro
  const positiveProgress = "#66BB6A"; // Verde claro

  const isNegative = currentValue < 0;

  const baseStroke = isNegative ? negativeBase : positiveBase;
  const progressStroke = isNegative ? negativeProgress : positiveProgress;

  // Tooltip animations & logic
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

  useEffect(() => {
    if (!settings?.start_date || !settings?.total_amount || !settings?.period_days) {
      console.warn("Missing required settings for RealtimeDecimalCard");
      return;
    }

    try {
      const startDateRaw = settings.start_date;
      const [year, month, day] = startDateRaw.split("T")[0].split("-").map(Number);
      
      // Validar que las partes de la fecha sean válidas
      if (isNaN(year) || isNaN(month) || isNaN(day)) {
        console.warn("Invalid date format in settings:", startDateRaw);
        return;
      }
      
      const startDateLocal = new Date(year, month - 1, day, 0, 0, 0);
      
      // Validar que la fecha sea válida
      if (isNaN(startDateLocal.getTime())) {
        console.warn("Invalid start date:", startDateLocal);
        return;
      }

      const deadline = new Date(startDateLocal);
      deadline.setDate(deadline.getDate() + periodDays);

      const msInDay = 24 * 60 * 60 * 1000;

      const now = new Date();

      const daysPassed = Math.max(0, Math.floor(
        (new Date(now.getFullYear(), now.getMonth(), now.getDate()) -
          new Date(startDateLocal.getFullYear(), startDateLocal.getMonth(), startDateLocal.getDate())) /
          msInDay
      ));

      const perDayAmount = totalAmount / periodDays;

      const secondsToday = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
      const tenthsToday = secondsToday * 10;

      const todayAmount = (tenthsToday * perDayAmount) / 864000;

      const totalAccumulated = daysPassed * perDayAmount + todayAmount;

      // Solo contar gastos del período actual (desde start_date) con validaciones robustas
      const totalExpenses = (transactions || []).reduce((sum, tx) => {
        if (!tx?.created_at) return sum;
        
        try {
          const txDate = new Date(tx.created_at);
          const amt = parseFloat(tx.amount);
          
          // Validar fecha y monto
          if (isNaN(txDate.getTime()) || isNaN(amt)) return sum;
          
          // Solo gastos negativos Y dentro del período de presupuesto
          if (amt < 0 && txDate >= startDateLocal) {
            return sum + Math.abs(amt);
          }
        } catch (e) {
          console.warn("Error processing transaction:", tx, e);
        }
        return sum;
      }, 0);

      const totalAccumulatedNet = totalAccumulated - totalExpenses;

      console.log("RealtimeDecimalCard - Calculations:", {
        totalAccumulated,
        totalExpenses,
        totalAccumulatedNet,
        daysPassed,
        perDayAmount: totalAmount / periodDays
      });

      setCurrentValue(totalAccumulatedNet);

      const interval = setInterval(() => {
        const nowInner = new Date();
        if (nowInner >= deadline) {
          clearInterval(interval);
          // Al final del período, calcular gastos finales solo del período
          const finalExpenses = (transactions || []).reduce((sum, tx) => {
            if (!tx?.created_at) return sum;
            try {
              const txDate = new Date(tx.created_at);
              const amt = parseFloat(tx.amount);
              if (!isNaN(txDate.getTime()) && !isNaN(amt) && amt < 0 && txDate >= startDateLocal) {
                return sum + Math.abs(amt);
              }
            } catch (e) {
              console.warn("Error processing transaction in final calculation:", tx, e);
            }
            return sum;
          }, 0);
          setCurrentValue(totalAmount - finalExpenses);
          return;
        }
        setCurrentValue((prev) => prev + increment);
      }, 100);

      return () => clearInterval(interval);
    } catch (error) {
      console.error("Error in RealtimeDecimalCard useEffect:", error);
    }
  }, [increment, settings.start_date, totalAmount, periodDays, transactions]);

  useEffect(() => {
    const circleProgress = currentValue % 1;

    Animated.timing(progressAnim, {
      toValue: circleProgress,
      duration: 300,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();
  }, [currentValue]);

  const size = 160;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const strokeDashoffset = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, 0],
  });

  const perMinute = perSecond * 60;
  const perHour = perMinute * 60;
  const perDay = perHour * 24;

  return (
    <View style={[styles.balanceCard, { height: 242 }]}>
      {/* Icono ayuda */}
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
                      outputRange: [0, 10],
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
                ⏳{" "}
                <Text style={{ fontWeight: "bold" }}>Realtime Flow:</Text> This shows your budget flowing smoothly throughout the day, updating every tenth of a second.
                {"\n\n"}
                📈{" "}
                Stay on track by watching your budget adjust in real-time against your spending.
                {"\n\n"}
                💡{" "}
                <Text style={{ fontStyle: "italic" }}>
                  Tip: Use this to get a precise feeling of your spending rhythm and manage your money wisely.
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

      <Text
        style={[
          styles.balanceTitle,
          { fontSize: 18, fontWeight: "bold", marginBottom: 8, marginTop: 8 },
        ]}
      >
        Realtime Flow
      </Text>

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginTop: 10,
        }}
      >
        <View style={{ flex: 1, marginLeft: 10, marginTop: -10 }}>
          <Text style={styles.balanceStatLabel}>Per Minute</Text>
          <Text
            style={[styles.balanceStatAmount, { color: COLORS.income, marginBottom: 10 }]}
          >
            +{perMinute.toFixed(4)}{getCurrencySymbol(currency)}
          </Text>

          <Text style={styles.balanceStatLabel}>Per Hour</Text>
          <Text
            style={[styles.balanceStatAmount, { color: COLORS.income, marginBottom: 10 }]}
          >
            +{perHour.toFixed(4)}{getCurrencySymbol(currency)}
          </Text>

          <Text style={styles.balanceStatLabel}>Per Day</Text>
          <Text style={[styles.balanceStatAmount, { color: COLORS.income }]}>
            +{perDay.toFixed(4)}{getCurrencySymbol(currency)}
          </Text>
        </View>

        <View
          style={{
            width: size + 40,
            height: size + 20,
            justifyContent: "center",
            alignItems: "center",
            marginTop: -32,
          }}
        >
          <Svg width={size} height={size}>
            <Circle
              stroke={baseStroke}
              fill="none"
              cx={size / 2}
              cy={size / 2}
              r={radius}
              strokeWidth={strokeWidth}
            />
            <AnimatedCircle
              stroke={progressStroke}
              fill="none"
              cx={size / 2}
              cy={size / 2}
              r={radius}
              strokeWidth={strokeWidth}
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
          </Svg>
          <View style={{ position: "absolute", alignItems: "center" }}>
            <Text style={[styles.balanceStatAmount, { fontSize: 24, color: progressStroke }]}>
              {currentValue.toFixed(4)}
            </Text>
            <Text style={[styles.balanceStatLabel, { color: progressStroke }]}>{getCurrencySymbol(currency)}</Text>
          </View>
        </View>
      </View>
    </View>
  );
};
