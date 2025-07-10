import React, { useState, useEffect, useRef } from "react";
import { 
  View, 
  Text, 
  Dimensions, 
  ScrollView, 
  TouchableOpacity, 
  Animated, 
  Pressable 
} from "react-native";
import { PieChart } from "react-native-chart-kit";
import { LinearGradient } from "expo-linear-gradient"; 
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../constants/colors";
import { styles } from "../assets/styles/home.styles";
import { getCurrencySymbol } from "../constants/currencies";

const screenWidth = Dimensions.get("window").width;

const pastelColors = [
  "#FFB3BA",
  "#BAE1FF",
  "#FFFFBA",
  "#BAFFC9",
  "#D7BAFF",
  "#FFD8BA",
  "#BAFFD9",
  "#FFBACD",
];

const CategoryPieCard = ({ transactions = [], currency = "USD" }) => {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [showTooltip, setShowTooltip] = useState(false);
  const tooltipOpacity = useRef(new Animated.Value(0)).current;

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

  const categoryMap = {};
  (transactions || []).forEach((tx) => {
    const amt = parseFloat(tx.amount);
    if (!isNaN(amt) && amt < 0 && isFinite(amt)) {
      const cat = tx.category || "Others";
      if (!categoryMap[cat]) categoryMap[cat] = 0;
      categoryMap[cat] += Math.abs(amt);
    }
  });

  function darkenColor(color) {
    let c = color.substring(1);
    let rgb = parseInt(c, 16);
    let r = (rgb >> 16) & 0xff;
    let g = (rgb >> 8) & 0xff;
    let b = rgb & 0xff;

    r = Math.max(0, r - 50);
    g = Math.max(0, g - 50);
    b = Math.max(0, b - 50);

    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  const entries = Object.entries(categoryMap);

  const data = entries.map(([category, amount], index) => ({
    name: category,
    amount: isFinite(amount) && !isNaN(amount) ? amount : 0,
    color:
      selectedIndex === index
        ? darkenColor(pastelColors[index % pastelColors.length])
        : pastelColors[index % pastelColors.length],
    legendFontColor: COLORS.textDark,
    legendFontSize: 14,
  })).filter(item => item.amount > 0); // Filter out items with zero or invalid amounts

  if (data.length === 0) {
    return (
      <View
        style={[
          styles.balanceCard,
          {
            height: 242,
            padding: 24,
            borderRadius: 16,
            backgroundColor: COLORS.white,
            justifyContent: "center",
            alignItems: "center",
          },
        ]}
      >
        <Ionicons
          name="pie-chart-outline"
          size={64}
          color={COLORS.textLight}
          style={{ marginBottom: 16 }}
        />
        <Text
          style={[
            styles.balanceTitle, 
            { fontSize: 18, fontWeight: "bold", marginBottom: 8, color: "#15803D" }
          ]}
        >
          No Expenses Data
        </Text>
        <Text 
          style={[
            styles.emptyStateText, 
            { textAlign: "center", color: COLORS.textLight, fontSize: 14 }
          ]}
        >
          Start adding expenses to see your category breakdown and spending patterns.
        </Text>
      </View>
    );
  }

  const darkGreen = "#15803D";

  return (
    <View
      style={[
        styles.balanceCard,
        {
          height: 242,
          padding: 24,
          borderRadius: 16,
          backgroundColor: COLORS.white,
          justifyContent: "flex-start",
          alignItems: "flex-start",
        },
      ]}
    >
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
                📊 <Text style={{ fontWeight: "bold" }}>Category Breakdown:</Text> See where your money is going by category.
                {"\n\n"}
                🎨 Colors highlight different spending areas for easy visual analysis.
                {"\n\n"}
                💡 <Text style={{ fontStyle: "italic" }}>
                  Tip: Tap on a category to focus and better understand your spending habits.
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
          {
            fontSize: 18,
            fontWeight: "700",
            marginBottom: 12,
          },
        ]}
      >
        Expenses by Category
      </Text>

      <View
        style={{
          flexDirection: "row",
          flex: 1,
          width: "100%",
          alignItems: "flex-start",
        }}
      >
        <PieChart
          data={data}
          width={screenWidth * 0.65}
          height={170}
          accessor="amount"
          backgroundColor="transparent"
          paddingLeft="0"
          absolute
          chartConfig={{
            color: (opacity = 1) => `rgba(0, 0, 0, ${opacity * 0.75})`,
            labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity * 0.8})`,
            propsForLabels: {
              fontSize: 14,
              fontWeight: "600",
            },
          }}
          style={{
            marginVertical: 0,
            marginLeft: -5,
            marginTop: 5,
          }}
          hasLegend={false}
        />

        <View style={{ flex: 1, marginLeft: -130, marginTop: 10, marginRight: -10 }}>
          <LinearGradient
            colors={['rgba(0,0,0,0.05)', 'transparent']}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 12,
              zIndex: 1,
              borderTopLeftRadius: 8,
              borderTopRightRadius: 8,
            }}
          />

          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.05)']} 
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: 12,
              zIndex: 1,
              borderBottomLeftRadius: 8,
              borderBottomRightRadius: 8,
            }}
          />

          <ScrollView showsVerticalScrollIndicator={false}>
            {data.map(({ name, amount, color }, index) => (
              <TouchableOpacity
                key={name}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 12,
                  backgroundColor: selectedIndex === index ? "#f0f0f0" : "transparent",
                  borderRadius: 8,
                  padding: 5.5,
                }}
                onPress={() => setSelectedIndex(index)}
              >
                <View
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 8,
                    backgroundColor: color,
                    marginRight: 10,
                  }}
                />
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: selectedIndex === index ? "700" : "500",
                    color: darkGreen,
                    flex: 1,
                  }}
                  numberOfLines={1}
                >
                  {name}
                </Text>
                <Text
                  style={{
                    fontSize: 14,
                    color: darkGreen,
                    fontWeight: "600",
                    marginLeft: 10,
                  }}
                >
                  {amount.toFixed(2)}{getCurrencySymbol(currency)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </View>
  );
};

export default CategoryPieCard;
