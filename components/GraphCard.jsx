import React, { useState, useEffect } from "react";
import { View, Text, Dimensions, Animated, TouchableOpacity, Pressable } from "react-native";
import { LineChart } from "react-native-chart-kit";
import { COLORS } from "../constants/colors";
import { styles } from "../assets/styles/home.styles";
import { Ionicons } from "@expo/vector-icons";
import { getCurrencySymbol } from "../constants/currencies";

const screenWidth = Dimensions.get("window").width;

const extractDateString = (dateStr) => {
  if (!dateStr) return null;
  if (dateStr.includes(" ")) return dateStr.split(" ")[0];
  if (dateStr.includes("T")) return dateStr.split("T")[0];
  return dateStr;
};

const parseDateWithoutTimezone = (dateStr) => {
  return new Date(dateStr + "T00:00:00");
};

const GraphCard = ({ transactions = [], settings = {}, currency = "USD" }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const tooltipOpacity = useState(new Animated.Value(0))[0];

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

  const days = parseInt(settings.period_days) || 1;
  const totalAmount = parseFloat(settings.total_amount) || 0;
  const threshold = isFinite(totalAmount / days) && !isNaN(totalAmount / days) ? totalAmount / days : 0;

  const startDateStr = settings.start_date || new Date().toISOString().split("T")[0];
  const startDate = parseDateWithoutTimezone(extractDateString(startDateStr));

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dates = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    dates.push(d);
  }

  // Mapa para acumular gastos diarios
  const dailyExpensesMap = {};
  dates.forEach((date) => {
    const key = date.toISOString().split("T")[0];
    dailyExpensesMap[key] = 0;
  });

  (transactions || []).forEach((tx) => {
    const amt = parseFloat(tx.amount);
    if (!isNaN(amt) && amt < 0 && tx.created_at) {
      const txDateStr = extractDateString(tx.created_at);
      const txDate = parseDateWithoutTimezone(txDateStr);
      const key = txDate.toISOString().split("T")[0];
      if (dailyExpensesMap.hasOwnProperty(key)) {
        dailyExpensesMap[key] += Math.abs(amt);
      }
    }
  });

  // Filtramos fechas para mostrar solo las válidas
  const filteredDates = (dates || []).filter((date) => {
    const dateKey = date.toISOString().split("T")[0];
    if (date <= today) {
      return true;
    } else {
      return dailyExpensesMap[dateKey] > 0;
    }
  });

  // Datos de gastos diarios (línea verde)
  const data = filteredDates.map((date) => {
    const key = date.toISOString().split("T")[0];
    const value = dailyExpensesMap[key] || 0;
    // Validar que el valor sea un número válido
    return isFinite(value) && !isNaN(value) ? value : 0;
  });

  // Etiquetas para el eje X
  const labels = filteredDates.map((date) => String(date.getDate()));

  // Cálculo línea roja: balance acumulativo (umbral ajustado por gastos reales)
  const thresholdAccumulated = [];
  let acumulado = 0;

  filteredDates.forEach((_, idx) => {
    const gastoDia = data[idx] || 0;
    if (idx === 0) {
      // Primer día: umbral menos lo que ya gasté
      acumulado = threshold - gastoDia;
    } else {
      // Días siguientes: balance anterior + nuevo umbral - gastos del día
      acumulado = thresholdAccumulated[idx - 1] + threshold - gastoDia;
    }
    
    // Validar que acumulado sea un número válido
    if (!isFinite(acumulado) || isNaN(acumulado)) {
      acumulado = 0;
    }
    
    thresholdAccumulated.push(acumulado);
  });

  // La línea roja muestra: gastos reales + balance disponible
  const finalThresholdLine = data.map((value, idx) => {
    const result = value + thresholdAccumulated[idx];
    // Validar que el resultado sea un número válido
    return isFinite(result) && !isNaN(result) ? result : 0;
  });

  const darkGreen = "#15803D";

  // Verificar si hay transacciones con gastos (valores negativos)
  const hasExpenseTransactions = transactions.some(tx => {
    const amt = parseFloat(tx.amount);
    return !isNaN(amt) && amt < 0;
  });

  // Verificar que tenemos datos válidos antes de renderizar el gráfico
  if (!hasExpenseTransactions || data.length === 0 || labels.length === 0 || 
      data.some(val => !isFinite(val) || isNaN(val)) ||
      finalThresholdLine.some(val => !isFinite(val) || isNaN(val))) {
    return (
      <View
        style={[
          styles.balanceCard,
          {
            backgroundColor: COLORS.white,
            borderRadius: 16,
            padding: 24,
            height: 242,
            justifyContent: "center",
            alignItems: "center",
          },
        ]}
      >
        <Ionicons
          name="analytics-outline"
          size={64}
          color={COLORS.textLight}
          style={{ marginBottom: 16 }}
        />
        <Text style={[styles.balanceTitle, { fontSize: 18, fontWeight: "bold", marginBottom: 8, color: "#15803D" }]}>
          Ready for Your First Expense
        </Text>
        <Text style={[styles.emptyStateText, { textAlign: "center" }]}>
          Start tracking your spending to see your daily expense trends here!
        </Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.balanceCard,
        {
          backgroundColor: COLORS.white,
          borderRadius: 16,
          padding: 24,
          position: "relative",
        },
      ]}
    >
      {/* Icono de ayuda */}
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
                📈 <Text style={{ fontWeight: "bold" }}>Spending Graph:</Text> Visualize your daily expenses compared to your daily budget threshold.
                {"\n\n"}
                📊 <Text style={{ fontWeight: "bold" }}>Threshold Line:</Text> Watch your trends and try to stay below your blue line — your limit to keep you on track and avoid overspending. Every smart choice builds a stronger future!
                {"\n\n"}
                💡 <Text style={{ fontStyle: "italic" }}>
                  Tip: Keep an eye on your trends, and remember — every smart choice today builds a stronger financial future!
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
          { fontSize: 18, fontWeight: "bold", marginBottom: 12 },
        ]}
      >
        Spending Graph
      </Text>

      <LineChart
        data={{
          labels,
          datasets: [
            {
              data, // línea verde: gastos diarios
              color: (opacity = 1) => `rgba(21, 128, 61, ${opacity})`,
            },
            {
              data: finalThresholdLine, 
              color: (opacity = 1) => `rgba(59, 60, 246, ${opacity})`,
              strokeDashArray: [6, 4],
            },
          ],
        }}
        width={screenWidth - 56}
        height={161}
        yAxisSuffix={getCurrencySymbol(currency)}
        fromZero
        chartConfig={{
          backgroundColor: COLORS.white,
          backgroundGradientFrom: COLORS.white,
          backgroundGradientTo: COLORS.white,
          decimalPlaces: 0,
          color: (opacity = 1) => `rgba(21, 128, 61, ${opacity})`,
          labelColor: (opacity = 1) => `rgba(21, 128, 61, ${opacity})`,
          propsForDots: {
            r: "3",
            strokeWidth: "2",
            stroke: darkGreen,
          },
        }}
        bezier
        style={{
          borderRadius: 16,
          marginLeft: -24,
          marginRight: -16,
        }}
      />
    </View>
  );
};

export default GraphCard;
