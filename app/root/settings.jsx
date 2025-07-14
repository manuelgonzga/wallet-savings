import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, ScrollView, Alert, Modal, TextInput, KeyboardAvoidingView, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { COLORS } from "@/constants/colors";
import { useAuth, useUser } from "@clerk/clerk-expo";
import { API_URL } from "../../constants/api";
import { styles } from "../../assets/styles/settings.styles";
import { useAccount } from "../../hooks/useAccount";
import { useUserSettings } from "../../hooks/useUserSettings";
import UsernameModal from "../../components/UsernameModal";
import CurrencyModal from "../../components/CurrencyModal";
import SpendingLimitModal from "../../components/SpendingLimitModal";
import PeriodDaysModal from "../../components/PeriodDaysModal";
import ContactModal from "../../components/ContactModal";
import TermsModal from "../../components/TermsModal";
import PrivacyModal from "../../components/PrivacyModal";
import { getCurrencySymbol } from "@/constants/currencies";
import { LinearGradient } from 'expo-linear-gradient';


export default function SettingsScreen() {
  const router = useRouter();
  const { signOut, getToken, userId } = useAuth();
  const { user } = useUser();
  const [usernameModalVisible, setUsernameModalVisible] = useState(false);
  const [currencyModalVisible, setCurrencyModalVisible] = useState(false);
  const [spendingLimitModalVisible, setSpendingLimitModalVisible] = useState(false);
  const [periodDaysModalVisible, setPeriodDaysModalVisible] = useState(false);
  const [deleteAccountModalVisible, setDeleteAccountModalVisible] = useState(false);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteCountdown, setDeleteCountdown] = useState(0);
  const [contactModalVisible, setContactModalVisible] = useState(false);
  const [termsModalVisible, setTermsModalVisible] = useState(false);
  const [privacyModalVisible, setPrivacyModalVisible] = useState(false);

  // Hook para manejar la cuenta del usuario
  const { account, fetchAccount, updateUsername, updateCurrency, updateDarkMode } = useAccount(
    getToken, 
    userId, 
    user?.emailAddresses?.[0]?.emailAddress
  );

  // Hook para manejar la configuración del usuario
  const { settings, fetchSettings, updateSpendingLimit, updatePeriodDays } = useUserSettings(userId);

  // Cargar información de la cuenta al montar el componente
  useEffect(() => {
    if (userId && !account.loading) {
      fetchAccount();
      fetchSettings();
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
              router.replace("/auth/sign-in");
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
      Alert.alert("Token copied", "Clerk token logged in console. Use it in Postman.");
    } catch (error) {
      Alert.alert("Error", "Failed to get token.");
    }
  };
  */}

  const handleDeleteAccount = async () => {
    setDeleteAccountModalVisible(true);
  };

  const startDeleteCountdown = () => {
    setDeleteCountdown(10);
    const interval = setInterval(() => {
      setDeleteCountdown(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const confirmDeleteAccount = async () => {
    if (deleteConfirmationText.toUpperCase() !== "DELETE") {
      Alert.alert("Error", "Please type DELETE to confirm account deletion.");
      return;
    }

    if (deleteCountdown > 0) {
      Alert.alert("Please wait", `You must wait ${deleteCountdown} seconds before confirming deletion.`);
      return;
    }

    setIsDeleting(true);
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
        setDeleteAccountModalVisible(false);
        Alert.alert(
          "Account Deleted",
          "Your account has been permanently deleted.",
          [
            {
              text: "OK",
              onPress: async () => {
                await signOut();
                router.replace("/auth/sign-in");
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
    } finally {
      setIsDeleting(false);
    }
  };

  const closeDeleteModal = () => {
    setDeleteAccountModalVisible(false);
    setDeleteConfirmationText("");
    setDeleteCountdown(0);
  };


  const SettingItem = ({ icon, color, text, onPress, rightElement }) => {
    const ItemContent = () => (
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
    );

    if (onPress) {
      return (
        <TouchableOpacity
          onPress={onPress}
          activeOpacity={0.7}
          style={styles.settingItem}
        >
          <ItemContent />
          {rightElement}
        </TouchableOpacity>
      );
    }

    return (
      <View style={styles.settingItem}>
        <ItemContent />
        {rightElement}
      </View>
    );
  };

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
      <View style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              zIndex: 1000,
              backgroundColor: '#F1F8E9',
              paddingTop: 20,  // Reducido de 50 a 45
              paddingBottom: 8,  // Reducido de 12 a 8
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
                height: 36,  // Reducido de 44 a 36
              }}>
                <TouchableOpacity 
                  style={{
                    padding: 8,
                  }}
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
                      style={{
                        flex: 1,
                        borderRadius: 2,
                      }}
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
                    <Ionicons name="settings-outline" size={24} color="#4CAF50" />

                  </View>
                  
                  {/* Title text */}
                  <Text style={{
                    fontSize: 18,
                    fontWeight: '700',
                    color: '#2c3e50',
                    letterSpacing: 0.3,
                  }}>
                    Settings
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
                      style={{
                        flex: 1,
                        borderRadius: 2,
                      }}
                    />
                  </View>
                </View>
                
                <View style={{ width: 40 }} />
              </View>
            </View>
      
      <View style={styles.divider} marginTop={60}/>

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
          <SettingItem 
            icon="bar-chart-outline" 
            color={settings.total_amount ? COLORS.primary : COLORS.textLight} 
            text="Change Spending Limit" 
            onPress={settings.total_amount ? () => setSpendingLimitModalVisible(true) : null}
            rightElement={
              settings.total_amount ? (
                <Text style={styles.valueText}>
                  {getCurrencySymbol(account.currency)}{settings.total_amount}
                </Text>
              ) : (
                <Text style={styles.disabledText}>
                  Not configured
                </Text>
              )
            }
          />
          <SettingItem 
            icon="calendar-outline" 
            color={settings.period_days ? COLORS.primary : COLORS.textLight} 
            text="Change Budget Period" 
            onPress={settings.period_days ? () => setPeriodDaysModalVisible(true) : null}
            rightElement={
              settings.period_days ? (
                <Text style={styles.valueText}>
                  {settings.period_days} days
                </Text>
              ) : (
                <Text style={styles.disabledText}>
                  Not configured
                </Text>
              )
            }
          />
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
          <SettingItem
            icon="language-outline"
            color={COLORS.primary}
            text="Change Language"
            onPress={showComingSoonAlert}
            rightElement={
              <Text style={styles.comingSoonText}>
                (Coming Soon)
              </Text>
            }
          />
        </Section>

        <Section title="Support">
          <SettingItem icon="heart-outline" color={COLORS.primary} text="Fuel Nestly's Nest" onPress={() => {}} />
          <SettingItem icon="star-outline" color={COLORS.primary} text="Love Nestly? Leave a Review!" onPress={() => {}} />
          <SettingItem 
            icon="mail-outline" 
            color={COLORS.primary} 
            text="Contact" 
            onPress={() => setContactModalVisible(true)} 
          />
          <SettingItem 
            icon="document-text-outline" 
            color={COLORS.primary} 
            text="Terms and Conditions" 
            onPress={() => setTermsModalVisible(true)} 
          />
          <SettingItem 
            icon="shield-checkmark-outline" 
            color={COLORS.primary} 
            text="Privacy Policy" 
            onPress={() => setPrivacyModalVisible(true)} 
          />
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

      <SpendingLimitModal
        visible={spendingLimitModalVisible}
        onClose={() => setSpendingLimitModalVisible(false)}
        currentLimit={settings.total_amount}
        currency={account.currency}
        onUpdate={updateSpendingLimit}
      />

      <PeriodDaysModal
        visible={periodDaysModalVisible}
        onClose={() => setPeriodDaysModalVisible(false)}
        currentPeriodDays={settings.period_days}
        onUpdate={updatePeriodDays}
      />

      <ContactModal
        visible={contactModalVisible}
        onClose={() => setContactModalVisible(false)}
      />

      <TermsModal
        visible={termsModalVisible}
        onClose={() => setTermsModalVisible(false)}
      />

      <PrivacyModal
        visible={privacyModalVisible}
        onClose={() => setPrivacyModalVisible(false)}
      />

      {/* Delete Account Modal */}
      <Modal
        visible={deleteAccountModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={closeDeleteModal}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity 
            style={styles.modalOverlayTouchable} 
            activeOpacity={1} 
            onPress={closeDeleteModal}
          >
            <KeyboardAvoidingView 
              behavior={Platform.OS === "ios" ? "padding" : "height"}
              style={styles.modalContainer}
            >
              <TouchableOpacity 
                activeOpacity={1} 
                onPress={(e) => e.stopPropagation()}
              >
                <View style={styles.deleteModalContent}>
                <View style={styles.deleteModalHeader}>
                  <Ionicons name="warning" size={32} color={COLORS.expense} />
                  <Text style={styles.deleteModalTitle}>Delete Account</Text>
                  <TouchableOpacity onPress={closeDeleteModal} style={styles.modalCloseButton}>
                    <Ionicons name="close" size={24} color={COLORS.text} />
                  </TouchableOpacity>
                </View>

                <Text style={styles.deleteModalWarning}>
                  ⚠️ This action is <Text style={styles.deleteModalWarningBold}>permanent and irreversible</Text>
                </Text>

                <Text style={styles.deleteModalDescription}>
                  Deleting your account will permanently remove:
                </Text>

                <View style={styles.deleteModalList}>
                  <Text style={styles.deleteModalListItem}>• All your transactions and financial data</Text>
                  <Text style={styles.deleteModalListItem}>• Your spending limits and budget settings</Text>
                  <Text style={styles.deleteModalListItem}>• Your account preferences and currency settings</Text>
                  <Text style={styles.deleteModalListItem}>• Your username and profile information</Text>
                </View>

                <View style={styles.deleteModalInputContainer}>
                  <Text style={styles.deleteModalInputLabel}>
                    To confirm, type <Text style={styles.deleteModalInputLabelBold}>DELETE</Text> below:
                  </Text>
                  <TextInput
                    style={styles.deleteModalInput}
                    value={deleteConfirmationText}
                    onChangeText={(text) => {
                      setDeleteConfirmationText(text);
                      if (text.toUpperCase() === "DELETE" && deleteCountdown === 0) {
                        startDeleteCountdown();
                      }
                    }}
                    placeholder="Type DELETE to confirm"
                    placeholderTextColor={COLORS.textSecondary}
                    autoCapitalize="characters"
                    autoComplete="off"
                    autoCorrect={false}
                    editable={!isDeleting}
                  />
                </View>

                <View style={styles.deleteModalButtonContainer}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.modalCancelButton]}
                    onPress={closeDeleteModal}
                    disabled={isDeleting}
                  >
                    <Text style={styles.modalCancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[
                      styles.modalButton, 
                      styles.deleteModalDeleteButton,
                      (deleteConfirmationText.toUpperCase() !== "DELETE" || deleteCountdown > 0 || isDeleting) && styles.modalDisabledButton
                    ]}
                    onPress={confirmDeleteAccount}
                    disabled={deleteConfirmationText.toUpperCase() !== "DELETE" || deleteCountdown > 0 || isDeleting}
                  >
                    <Text style={styles.deleteModalDeleteButtonText}>
                      {isDeleting ? "Deleting..." : deleteCountdown > 0 ? `Wait ${deleteCountdown}s` : "Delete Forever"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
              </TouchableOpacity>
            </KeyboardAvoidingView>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}
