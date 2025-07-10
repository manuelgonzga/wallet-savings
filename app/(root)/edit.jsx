import { 
  View, 
  Text, 
  Alert, 
  TouchableOpacity, 
  TextInput, 
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
  Platform
} from 'react-native';
import { useRouter, useLocalSearchParams } from "expo-router";
import { useUser, useAuth } from "@clerk/clerk-expo";
import { useState, useEffect } from 'react';
import { API_URL } from '../../constants/api';
import { styles } from "../../assets/styles/create.styles";
import { COLORS } from '../../constants/colors';
import { Ionicons } from "@expo/vector-icons";
import { useAccount } from '../../hooks/useAccount';
import { getCurrencySymbol } from '../../constants/currencies';

const CATEGORIES = [
  { id: "food", name: "Food & Drinks", icon: "fast-food" },
  { id: "shopping", name: "Shopping", icon: "cart" },
  { id: "transportation", name: "Transportation", icon: "car" },
  { id: "entertainment", name: "Entertainment", icon: "film" },
  { id: "bills", name: "Bills", icon: "receipt" },
  { id: "health", name: "Health", icon: "medkit" },
  { id: "education", name: "Education", icon: "school" },
  { id: "travel", name: "Travel", icon: "airplane" },
  { id: "pets", name: "Pets", icon: "paw" },
  { id: "sports", name: "Sports", icon: "football" },
  { id: "gifts", name: "Gifts", icon: "gift" },
  { id: "house", name: "Housing", icon: "home" },
  { id: "utilities", name: "Utilities", icon: "bulb" },
  { id: "subscriptions", name: "Subscriptions", icon: "repeat" },
  { id: "work", name: "Work/Business", icon: "briefcase" },
  { id: "other", name: "Other", icon: "ellipsis-horizontal" },
];

const EditScreen = () => {
  const router = useRouter();
  const { user } = useUser();
  const { getToken, userId } = useAuth();
  const { id, title: initialTitle, amount: initialAmount, category: initialCategory } = useLocalSearchParams();

  // Hook para manejar la cuenta del usuario
  const { account, fetchAccount } = useAccount(
    getToken, 
    userId, 
    user?.emailAddresses?.[0]?.emailAddress
  );

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Cargar información de la cuenta al montar el componente
  useEffect(() => {
    if (userId && !account.loading) {
      fetchAccount();
    }
  }, [userId]); // Solo depende de userId

  useEffect(() => {
    if (initialTitle) setTitle(initialTitle);
    if (initialAmount) {
      const amt = parseFloat(initialAmount);
      setAmount(Math.abs(amt).toString());
    }
    if (initialCategory) setSelectedCategory(initialCategory);
  }, [initialTitle, initialAmount, initialCategory]);

  const handleUpdate = async () => {
    if (!title.trim()) {
      Alert.alert("Error", "Please enter a transaction title");
      return;
    }

    // Reemplazar coma por punto para decimales
    const normalizedAmount = amount.replace(",", ".");

    if (!normalizedAmount || isNaN(parseFloat(normalizedAmount)) || parseFloat(normalizedAmount) <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }

    const amountNumber = parseFloat(normalizedAmount);
    // Validación: no más de 6 cifras enteras
    if (amountNumber >= 1000000) {
      Alert.alert("Error", "Amount cannot be more than 999,999.99");
      return;
    }

    if (!selectedCategory) {
      Alert.alert("Error", "Please select a category");
      return;
    }

    setIsLoading(true);
    try {
      const formattedAmount = -Math.abs(amountNumber); // Siempre expense

      const response = await fetch(`${API_URL}/transactions/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          amount: formattedAmount,
          category: selectedCategory,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to update transaction");
      }

      Alert.alert("Success", "Transaction updated successfully");
      router.back();
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to update transaction");
      console.error("Error updating transaction:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoidingView}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView contentContainerStyle={styles.scrollViewContent}>
          <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Expense</Text>
        <TouchableOpacity
          style={[styles.saveButtonContainer, isLoading && styles.saveButtonDisabled]}
          onPress={handleUpdate}
          disabled={isLoading}
        >
          <Text style={styles.saveButton}>{isLoading ? "Saving..." : "Save"}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        {/* AMOUNT */}
        <View style={styles.amountContainer}>
          <TextInput
            style={styles.amountInput}
            placeholder="0.00"
            placeholderTextColor={COLORS.textLight}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"  // Mejor UX
          />
          <Text style={styles.currencySymbol}>{getCurrencySymbol(account.currency)}</Text>
        </View>

        {/* TITLE */}
        <View style={styles.inputContainer}>
          <Ionicons
            name="create-outline"
            size={22}
            color={COLORS.textLight}
            style={styles.inputIcon}
          />
          <TextInput
            style={styles.input}
            placeholder="Transaction Title"
            placeholderTextColor={COLORS.textLight}
            value={title}
            onChangeText={setTitle}
          />
        </View>

        <Text style={styles.sectionTitle}>
          <Ionicons name="pricetag-outline" size={16} color={COLORS.text} /> Category
        </Text>

        <View style={styles.categoryGrid}>
          {CATEGORIES.map(category => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryButton,
                selectedCategory == category.name && styles.categoryButtonActive,
              ]}
              onPress={() => setSelectedCategory(category.name)}
            >
              <Ionicons
                name={category.icon}
                size={20}
                color={selectedCategory == category.name ? COLORS.white : COLORS.text}
                style={styles.categoryIcon}
              />
              <Text
                style={[
                  styles.categoryButtonText,
                  selectedCategory == category.name && styles.categoryButtonTextActive,
                ]}
              >
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      )}
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default EditScreen;
