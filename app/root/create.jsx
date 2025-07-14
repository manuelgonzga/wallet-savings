import React, { useState, useEffect } from 'react'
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
} from 'react-native'
import { useRouter } from "expo-router"
import { useUser, useAuth } from "@clerk/clerk-expo"
import { API_URL } from '../../constants/api'
import { styles } from "../../assets/styles/create.styles"
import { COLORS } from '../../constants/colors'
import { Ionicons } from "@expo/vector-icons"
import LoadingOverlay from '../../components/LoadingOverlay'
import { useAccount } from '../../hooks/useAccount'
import { useUserSettings } from '../../hooks/useUserSettings'
import { getCurrencySymbol } from '../../constants/currencies'
import { LinearGradient } from 'expo-linear-gradient'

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
]

const CreateScreen = () => {
  const router = useRouter()
  const { user } = useUser()
  const { getToken, userId } = useAuth()

  // Hook para manejar la cuenta del usuario
  const { account, fetchAccount } = useAccount(
    getToken, 
    userId, 
    user?.emailAddresses?.[0]?.emailAddress
  )

  // Hook para obtener settings del usuario
  const { settings, fetchSettings } = useUserSettings(userId)

  const [title, setTitle] = useState("")
  const [amount, setAmount] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  // Check if budget period has expired
  const isBudgetPeriodExpired = () => {
    if (!settings || !settings.start_date || !settings.period_days) {
      return false;
    }

    const startDate = new Date(settings.start_date);
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + parseInt(settings.period_days));
    
    const now = new Date();
    
    return now > endDate;
  };

  // Cargar información de la cuenta y settings al montar el componente
  useEffect(() => {
    if (userId && !account.loading) {
      fetchAccount();
      fetchSettings();
    }
  }, [userId]); // Solo depende de userId

  const handleCreate = async () => {
    // Check if budget period has expired first
    if (isBudgetPeriodExpired()) {
      Alert.alert(
        "Budget Period Expired",
        "Your current budget period has ended. Please set up a new budget period to continue adding transactions.",
        [
          { text: "OK", style: "default" },
          {
            text: "Settings",
            style: "default",
            onPress: () => router.push('/settings'),
          },
        ]
      );
      return;
    }

    if (!title.trim()) return Alert.alert("Error", "Please enter a transaction title")

    const normalizedAmount = amount.replace(",", ".")

    if (!normalizedAmount || isNaN(parseFloat(normalizedAmount)) || parseFloat(normalizedAmount) <= 0) {
      Alert.alert("Error", "Please enter a valid amount")
      return
    }

    const amountNumber = parseFloat(normalizedAmount)
    if (amountNumber >= 1000000) {
      Alert.alert("Error", "Amount cannot be more than 999,999.99")
      return
    }

    if (!selectedCategory) return Alert.alert("Error", "Please select a category")

    setIsLoading(true)
    try {
      const formattedAmount = -Math.abs(amountNumber)

      const response = await fetch(`${API_URL}/transactions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: user.id,
          title,
          amount: formattedAmount,
          category: selectedCategory,
          settings_tag: settings.settings_tag, // Include the current settings_tag
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to create transaction")
      }

      Alert.alert("Success", "Transaction created successfully")
      router.back()  // <- Aquí volvemos para que la lista se refresque

    } catch (error) {
      Alert.alert("Error", error.message || "Failed to create transaction")
      console.error("Error creating transaction:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoidingView}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView contentContainerStyle={styles.scrollViewContent}>
          <View style={styles.container}>
            {/* HEADER (copied from history.jsx for visual consistency) */}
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
                  {/* Decorative left element */}
                  <View style={{
                    width: 3,
                    height: 20,
                    borderRadius: 2,
                    marginRight: 8,
                  }}>
                    <LinearGradient
                      colors={['#4CAF50', '#2E7D32']}
                      style={{ flex: 1, borderRadius: 2 }}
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
                    <Ionicons name="add-circle-outline" size={14} color="#4CAF50" />
                  </View>
                  {/* Title text */}
                  <Text style={{
                    fontSize: 18,
                    fontWeight: '700',
                    color: '#2c3e50',
                    letterSpacing: 0.3,
                  }}>
                    New
                    <Text style={{ color: '#4CAF50', fontWeight: '800' }}> Expense</Text>
                  </Text>
                  {/* Decorative right element */}
                  <View style={{
                    width: 3,
                    height: 20,
                    borderRadius: 2,
                    marginLeft: 8,
                  }}>
                    <LinearGradient
                      colors={['#2E7D32', '#4CAF50']}
                      style={{ flex: 1, borderRadius: 2 }}
                    />
                  </View>
                </View>
                {/* Save button (right) */}
                <TouchableOpacity
                  style={[styles.saveButtonContainer, isLoading && styles.saveButtonDisabled]}
                  onPress={handleCreate}
                  disabled={isLoading}
                >
                  <Text style={styles.saveButton}>{isLoading ? "Saving..." : "Save"}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.card} marginTop={90}>
              {/* AMOUNT INPUT */}
              <View style={styles.amountContainer}>
                <TextInput
                  style={styles.amountInput}
                  placeholder="0.00"
                  placeholderTextColor={COLORS.textLight}
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="decimal-pad"
                />
                <Text style={styles.currencySymbol}>{getCurrencySymbol(account.currency)}</Text>
              </View>

              {/* TITLE INPUT */}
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

              {/* CATEGORY */}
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
  )
}

export default CreateScreen
