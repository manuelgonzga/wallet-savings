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
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useLocalSearchParams } from "expo-router";
import { useUser, useAuth } from "@clerk/clerk-expo";
import { useState, useEffect } from 'react';
import { API_URL } from '../../constants/api';
import { styles } from "../../assets/styles/create.styles";
import { COLORS } from '../../constants/colors';
import { Ionicons } from "@expo/vector-icons";
import LoadingOverlay from '../../components/LoadingOverlay';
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
      {/* HEADER (copied from create.jsx for visual consistency) */}
      <View style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        backgroundColor: '#F1F8E9',
        paddingTop: 20,
        paddingBottom: 8,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#E0E0E0',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
      }}>
        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 36,
        }}>
          <TouchableOpacity 
            style={{ padding: 8 }}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            flex: 1,
          }}>
            {/* Decorative left bar (full height, covers left of title) */}
            <View style={{
              flex: 1,
              justifyContent: 'center',
              alignItems: 'flex-end',
              marginRight: 8,
            }}>
              <LinearGradient
                colors={['#4CAF50', '#2E7D32']}
                style={{ width: 3, height: 28, borderRadius: 2 }}
              />
            </View>
            {/* Icon container */}
            <View style={{
              width: 28,
              height: 28,
              borderRadius: 14,
              backgroundColor: 'rgba(76, 175, 80, 0.15)',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 8,
              borderWidth: 1,
              borderColor: 'rgba(76, 175, 80, 0.3)',
            }}>
              <Ionicons name="create-outline" size={14} color="#4CAF50" />
            </View>
            {/* Title text */}
            <Text style={{
              fontSize: 18,
              fontWeight: '700',
              color: '#2c3e50',
              letterSpacing: 0.3,
            }}>
              Edit
              <Text style={{ color: '#4CAF50', fontWeight: '800' }}> Expense</Text>
            </Text>
            {/* Decorative right bar (full height, covers right of title) */}
            <View style={{
              flex: 1,
              justifyContent: 'center',
              alignItems: 'flex-start',
              marginLeft: 8,
            }}>
              <LinearGradient
                colors={['#2E7D32', '#4CAF50']}
                style={{ width: 3, height: 28, borderRadius: 2 }}
              />
            </View>
          </View>
          {/* Save button (right) */}
          <TouchableOpacity
            style={[styles.saveButtonContainer, isLoading && styles.saveButtonDisabled]}
            onPress={handleUpdate}
            disabled={isLoading}
          >
            <Text style={styles.saveButton}>{isLoading ? "Saving..." : "Save"}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.card} marginTop={90}>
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
      
      {isLoading && <LoadingOverlay />}
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default EditScreen;
