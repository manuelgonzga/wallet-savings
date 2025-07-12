import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "../assets/styles/home.styles";
import { COLORS } from "../constants/colors";
import { formatDate } from "../lib/utils";
import { useRouter } from "expo-router";
import { getCurrencySymbol } from "../constants/currencies";

// 💡 Mismo listado que en /create
const CATEGORY_ICONS = {
  "Food & Drinks": "fast-food",
  Shopping: "cart",
  Transportation: "car",
  Entertainment: "film",
  Bills: "receipt",
  Health: "medkit",
  Education: "school",
  Travel: "airplane",
  Pets: "paw",
  Sports: "football",
  Gifts: "gift",
  Housing: "home",
  Utilities: "bulb",
  Subscriptions: "repeat",
  "Work/Business": "briefcase",
  Other: "ellipsis-horizontal",
};

export const TransactionItem = ({ item, transaction, handleDelete, onDelete, currency = "USD" }) => {
  // Support both 'item' and 'transaction' props for backward compatibility
  const transactionData = item || transaction;
  const deleteHandler = handleDelete || onDelete;
  
  const iconName = CATEGORY_ICONS[transactionData.category] || "pricetag-outline";
  const router = useRouter();

  return (
    <View style={styles.transactionCard}>
      <View style={styles.transactionContent}>
        <View style={styles.categoryIconContainer}>
          <Ionicons
            name={iconName}
            size={22}
            color="#1B5E20"
          />
        </View>
        <View style={styles.transactionLeft}>
          <Text style={styles.transactionTitle}>{transactionData.title}</Text>
          <Text style={styles.transactionCategory}>{transactionData.category}</Text>
        </View>
        <View style={styles.transactionRight}>
          <Text
            style={[
              styles.transactionAmount,
              { color: "#1B5E20" },
            ]}
          >
            -{Math.abs(parseFloat(transactionData.amount)).toFixed(2)}{getCurrencySymbol(currency)}
          </Text>
          <Text style={styles.transactionDate}>
            {formatDate(transactionData.created_at)}
          </Text>
        </View>
      </View>
      
      {/* Only show delete button if deleteHandler is provided */}
      {deleteHandler && (
        <TouchableOpacity 
          style={styles.deleteButton}
          onPress={() => deleteHandler(transactionData.id)}
        >
          <Ionicons name="trash-outline" size={16} color={COLORS.error} />
        </TouchableOpacity>
      )}
    </View>
  );
};

// Exporta hidden item para SwipeListView
export const TransactionHiddenItem = ({ item, handleDelete }) => {
  const router = useRouter();

  return (
    <View style={styles.rowBack}>
      {/* BOTÓN EDITAR */}
      <TouchableOpacity
        style={[styles.backRightBtn, styles.backRightBtnLeft]}
        onPress={() =>
          router.push({
            pathname: "/edit",
            params: {
              id: item.id,
              title: item.title,
              amount: item.amount,
              category: item.category,
            },
          })
        }
      >
        <Ionicons name="create-outline" size={24} color="#FFF" />
      </TouchableOpacity>

      {/* BOTÓN BORRAR */}
      <TouchableOpacity
        style={[styles.backRightBtn, styles.backRightBtnRight]}
        onPress={() => handleDelete(item.id)}
      >
        <Ionicons name="trash-outline" size={24} color="#FFF" />
      </TouchableOpacity>
    </View>
  );
};
