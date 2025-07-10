import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, ScrollView, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { COLORS } from "@/constants/colors";
import { useAuth, useUser } from "@clerk/clerk-expo";
import { API_URL } from "../../constants/api";
import { styles } from "../../assets/styles/settings.style";
import { useAccount } from "../../hooks/useAccount";
import UsernameModal from "../../components/UsernameModal";
import CurrencyModal from "../../components/CurrencyModal";
import { getCurrencySymbol } from "@/constants/currencies";


export default function SettingsScreen() {
  const router = useRouter();
  const { signOut, getToken, userId } = useAuth();
  const { user } = useUser();
  const [usernameModalVisible, setUsernameModalVisible] = useState(false);
  const [currencyModalVisible, setCurrencyModalVisible] = useState(false);

  // Hook para manejar la cuenta del usuario
  const { account, fetchAccount, updateUsername, updateCurrency } = useAccount(
    getToken, 
    userId, 
    user?.emailAddresses?.[0]?.emailAddress
  );

  // Cargar información de la cuenta al montar el componente
  useEffect(() => {
    if (userId && !account.loading) {
      fetchAccount();
    }
  }, [userId]); // Solo depende de userId

  const handleSignOut = () => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign Out",
          style: "destructive",
          onPress: async () => {
            try {
              await signOut();
              router.replace("/sign-in");
            } catch (error) {
              Alert.alert("Error", "Unable to sign out. Please try again.");
              console.error(error);
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  {/*
  const handleGetToken = async () => {
    try {
      const token = await getToken();
      console.log("Clerk Token:", token);
      Alert.alert("Token copied", "Clerk token logged in console. Use it in Postman.");
    } catch (error) {
      console.error("Error getting token:", error);
      Alert.alert("Error", "Failed to get token.");
    }
  };
  */}

  const handleDeleteAccount = async () => {
    Alert.alert(
      "Are you absolutely sure?",
      "This will permanently delete your account, including all your data, transactions, and preferences. This action is irreversible.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Continue",
          style: "destructive",
          onPress: () => {
            // Segunda confirmación más seria
            Alert.alert(
              "Final Confirmation",
              "Type CONFIRM to delete your account permanently. This cannot be undone.",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Yes, delete my account",
                  style: "destructive",
                  onPress: async () => {
                    try {
                      const token = await getToken();

                      const response = await fetch(`${API_URL}/account/delete-account`, {
                        method: "POST",
                        headers: {
                          Authorization: `Bearer ${token}`,
                          "Content-Type": "application/json",
                        },
                      });

                      if (response.ok) {
                        Alert.alert(
                          "Account Deleted",
                          "Your account has been permanently deleted.",
                          [
                            {
                              text: "OK",
                              onPress: async () => {
                                await signOut();
                                router.replace("/sign-in");
                              },
                            },
                          ],
                          { cancelable: false }
                        );
                      } else {
                        const data = await response.json();
                        console.error("Delete account error:", data);
                        Alert.alert("Error", data.error || "Failed to delete account.");
                      }
                    } catch (error) {
                      console.error("Delete account failed:", error);
                      Alert.alert("Error", "Failed to delete account. Please try again.");
                    }
                  },
                },
              ],
              { cancelable: true }
            );
          },
        },
      ],
      { cancelable: true }
    );
  };


  const SettingItem = ({ icon, color, text, onPress, rightElement }) => (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={styles.settingItem}
    >
      <View style={styles.settingItemLeft}>
        <View
          style={[
            styles.settingItemIcon,
            { backgroundColor: color + "22" }
          ]}
        >
          <Ionicons name={icon} size={19} color={color} />
        </View>
        <Text style={styles.settingItemText}>
          {text}
        </Text>
      </View>
      {rightElement}
    </TouchableOpacity>
  );

  const Section = ({ title, children }) => (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionTitle}>
        {title}
      </Text>
      {children}
    </View>
  );

  const showComingSoonAlert = () => {
    Alert.alert("Coming Soon", "This feature will be available in future versions.", [{ text: "OK" }]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          Settings
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.divider} />

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <Section title="Account">
          <SettingItem
            icon="person-outline"
            color={COLORS.primary}
            text="Change Username"
            onPress={() => setUsernameModalVisible(true)}
            rightElement={
              <Text style={styles.valueText}>
                {account.username || "Loading..."}
              </Text>
            }
          />
          <SettingItem
            icon="time-outline"
            color={COLORS.primary}
            text="View History"
            onPress={showComingSoonAlert}
            rightElement={
              <Text style={styles.comingSoonText}>
                (Coming Soon)
              </Text>
            }
          />
          <SettingItem icon="log-out-outline" color={COLORS.primary} text="Sign Out" onPress={handleSignOut} />
        </Section>

        <Section title="Preferences">
          <SettingItem 
            icon="cash-outline" 
            color={COLORS.primary} 
            text="Change Currency" 
            onPress={() => setCurrencyModalVisible(true)}
            rightElement={
              <Text style={styles.valueText}>
                {getCurrencySymbol(account.currency)} {account.currency}
              </Text>
            }
          />
          <SettingItem icon="bar-chart-outline" color={COLORS.primary} text="Change Spending Limit" onPress={() => {}} />
          <SettingItem
            icon="moon-outline"
            color={COLORS.primary}
            text="Dark Mode"
            onPress={showComingSoonAlert}
            rightElement={
              <Text style={styles.comingSoonText}>
                (Coming Soon)
              </Text>
            }
          />
        </Section>

        <Section title="Support">
          <SettingItem icon="heart-outline" color={COLORS.primary} text="Fuel Nestly’s Nest" onPress={() => {}} />
          <SettingItem icon="star-outline" color={COLORS.primary} text="Love Nestly? Leave a Review!" onPress={() => {}} />
        </Section>

        <Section title="Data">
          {/* Aquí no borramos directo, solo mostramos token para Postman */}
          <SettingItem
            icon="trash-outline"
            color={COLORS.expense}
            text="Delete Account"
            onPress={handleDeleteAccount}
          />
        </Section>

        <View style={styles.footerContainer}>
          <Text style={styles.copyrightText}>
            © 2025 Nestly • Developed by Manuel González Gamito
          </Text>
          <Text style={styles.versionText}>
            All rights reserved — Version 1.0.0
          </Text>
        </View>
      </ScrollView>

      {/* Modales */}
      <UsernameModal
        visible={usernameModalVisible}
        onClose={() => setUsernameModalVisible(false)}
        currentUsername={account.username}
        onUpdate={updateUsername}
      />

      <CurrencyModal
        visible={currencyModalVisible}
        onClose={() => setCurrencyModalVisible(false)}
        currentCurrency={account.currency}
        onUpdate={updateCurrency}
      />
    </View>
  );
}
