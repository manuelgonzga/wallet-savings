import React from "react";
import { View, Text, TouchableOpacity, ScrollView, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { COLORS } from "@/constants/colors";
import { useAuth } from "@clerk/clerk-expo";
import { API_URL } from "../../constants/api";


export default function SettingsScreen() {
  const router = useRouter();
  const { signOut, getToken } = useAuth();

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

                      const response = await fetch(`${API_URL}/users/delete-account`, {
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
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#fff",
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 14,
        marginBottom: 8,
        shadowColor: "#000",
        shadowOpacity: 0.08,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 4,
        elevation: 3,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <View
          style={{
            backgroundColor: color + "22",
            padding: 10,
            borderRadius: 10,
            marginRight: 14,
            justifyContent: "center",
            alignItems: "center",
            width: 38,
            height: 38,
          }}
        >
          <Ionicons name={icon} size={19} color={color} />
        </View>
        <Text style={{ fontSize: 14, fontWeight: "600", color: COLORS.text }}>
          {text}
        </Text>
      </View>
      {rightElement}
    </TouchableOpacity>
  );

  const Section = ({ title, children }) => (
    <View style={{ marginBottom: 28 }}>
      <Text
        style={{
          fontSize: 14,
          fontWeight: "bold",
          color: COLORS.primary,
          marginBottom: 9,
          textTransform: "uppercase",
          letterSpacing: 0.8,
        }}
      >
        {title}
      </Text>
      {children}
    </View>
  );

  const showComingSoonAlert = () => {
    Alert.alert("Coming Soon", "This feature will be available in future versions.", [{ text: "OK" }]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#f5f7fa" }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 20,
          paddingTop: 20,
          paddingBottom: 15,
          backgroundColor: COLORS.background,
          shadowColor: "#000",
          shadowOpacity: 0.05,
          shadowOffset: { width: 0, height: 3 },
          shadowRadius: 10,
          elevation: 6,
        }}
      >
        <TouchableOpacity onPress={() => router.back()} style={{ padding: 6 }}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text
          style={{
            flex: 1,
            textAlign: "center",
            fontSize: 20,
            fontWeight: "bold",
            color: COLORS.text,
          }}
        >
          Settings
        </Text>
        <View style={{ width: 30 }} />
      </View>

      <View
        style={{
          height: 1,
          backgroundColor: "#ddd",
          marginHorizontal: 20,
        }}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 24,
          paddingBottom: 40,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Section title="Account">
          <SettingItem
            icon="time-outline"
            color={COLORS.primary}
            text="View History"
            onPress={showComingSoonAlert}
            rightElement={
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "500",
                  color: "#999",
                  fontStyle: "italic",
                }}
              >
                (Coming Soon)
              </Text>
            }
          />
          <SettingItem icon="log-out-outline" color={COLORS.primary} text="Sign Out" onPress={handleSignOut} />
        </Section>

        <Section title="Preferences">
          <SettingItem icon="cash-outline" color={COLORS.primary} text="Change Currency" onPress={() => {}} />
          <SettingItem icon="bar-chart-outline" color={COLORS.primary} text="Change Spending Limit" onPress={() => {}} />
          <SettingItem
            icon="moon-outline"
            color={COLORS.primary}
            text="Dark Mode"
            onPress={showComingSoonAlert}
            rightElement={
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "500",
                  color: "#999",
                  fontStyle: "italic",
                }}
              >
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

        <View style={{ alignItems: "center" }}>
          <Text
            style={{
              fontSize: 12,
              color: "#888",
              fontWeight: "500",
              textAlign: "center",
            }}
          >
            © 2025 Nestly • Developed by Manuel González Gamito
          </Text>
          <Text
            style={{
              fontSize: 10,
              color: "#aaa",
              marginTop: 4,
              textAlign: "center",
              letterSpacing: 0.5,
            }}
          >
            All rights reserved — Version 1.0.0
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
