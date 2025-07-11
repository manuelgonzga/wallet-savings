import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/colors";

export default function TermsModal({ visible, onClose }) {
  const handleOverlayPress = () => {
    onClose();
  };

  const handleContentPress = (e) => {
    e.stopPropagation();
  };

  return (
    <Modal 
      visible={visible}
      animationType="fade" 
      transparent={true} 
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalOverlayTouchable}>
          <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Ionicons name="document-text" size={32} color={COLORS.primary} />
                  <Text style={styles.modalTitle}>Terms and Conditions</Text>
                  <TouchableOpacity onPress={onClose} style={styles.modalCloseButton}>
                    <Ionicons name="close" size={24} color={COLORS.text} />
                  </TouchableOpacity>
                </View>

                <ScrollView 
                  style={styles.scrollContainer}
                  contentContainerStyle={styles.scrollContentContainer}
                  showsVerticalScrollIndicator={true}
                  nestedScrollEnabled={true}
                  scrollEnabled={true}
                  bounces={true}
                >
                  <View style={styles.contentContainer}>
                    <Text style={styles.lastUpdated}>Last updated: January 11, 2025</Text>

                    <Text style={styles.intro}>
                      Welcome to Nestly! These Terms and Conditions ("Terms") govern your use of the Nestly mobile application and services. By using our app, you agree to these terms.
                    </Text>

                    <Text style={styles.sectionTitle}>1. Acceptance of Terms</Text>
                    <Text style={styles.sectionText}>
                      By downloading, installing, or using Nestly, you acknowledge that you have read, understood, and agree to be bound by these Terms and our Privacy Policy.
                    </Text>

                    <Text style={styles.sectionTitle}>2. Description of Service</Text>
                    <Text style={styles.sectionText}>
                      Nestly is a personal finance management application that helps you:
                      {"\n"}• Track your income and expenses
                      {"\n"}• Set and monitor spending limits
                      {"\n"}• Categorize transactions
                      {"\n"}• Manage budget periods
                      {"\n"}• Visualize your financial data
                      {"\n"}• Set financial goals and preferences
                    </Text>

                    <Text style={styles.sectionTitle}>3. User Accounts and Data</Text>
                    <Text style={styles.sectionText}>
                      • You are responsible for maintaining the confidentiality of your account credentials
                      {"\n"}• You must provide accurate and current information
                      {"\n"}• You are responsible for all activities under your account
                      {"\n"}• Financial data you enter is stored securely and used only for app functionality
                    </Text>

                    <Text style={styles.sectionTitle}>4. Acceptable Use</Text>
                    <Text style={styles.sectionText}>
                      You agree to use Nestly only for lawful purposes and in accordance with these Terms. You may not:
                      {"\n"}• Use the app for any illegal activities
                      {"\n"}• Attempt to gain unauthorized access to our systems
                      {"\n"}• Share your account with others
                      {"\n"}• Use the app to store fraudulent or misleading financial information
                    </Text>

                    <Text style={styles.sectionTitle}>5. Financial Information Disclaimer</Text>
                    <Text style={styles.sectionText}>
                      Nestly is a personal finance tracking tool. We do not:
                      {"\n"}• Provide financial advice or investment recommendations
                      {"\n"}• Connect to your actual bank accounts or financial institutions
                      {"\n"}• Guarantee the accuracy of financial calculations
                      {"\n"}• Take responsibility for financial decisions made based on app data
                    </Text>

                    <Text style={styles.sectionTitle}>6. Data and Privacy</Text>
                    <Text style={styles.sectionText}>
                      Your privacy is important to us. We collect and use your information as described in our Privacy Policy. You retain ownership of your financial data, and we implement security measures to protect it.
                    </Text>

                    <Text style={styles.sectionTitle}>7. Currency and Calculations</Text>
                    <Text style={styles.sectionText}>
                      • Currency exchange rates and calculations are provided for convenience
                      {"\n"}• We are not responsible for currency fluctuation impacts
                      {"\n"}• You should verify important financial calculations independently
                    </Text>

                    <Text style={styles.sectionTitle}>8. Account Termination</Text>
                    <Text style={styles.sectionText}>
                      • You may delete your account at any time through the app settings
                      {"\n"}• Account deletion permanently removes all your data
                      {"\n"}• We may suspend accounts that violate these terms
                    </Text>

                    <Text style={styles.sectionTitle}>9. Limitations of Liability</Text>
                    <Text style={styles.sectionText}>
                      Nestly is provided "as is" without warranties. We are not liable for any financial losses, data loss, or damages arising from your use of the app.
                    </Text>

                    <Text style={styles.sectionTitle}>10. Updates and Changes</Text>
                    <Text style={styles.sectionText}>
                      • We may update these Terms from time to time
                      {"\n"}• Continued use of the app constitutes acceptance of updated terms
                      {"\n"}• We may add new features or modify existing ones
                    </Text>

                    <Text style={styles.sectionTitle}>11. Contact Information</Text>
                    <Text style={styles.sectionText}>
                      If you have questions about these Terms, please contact us through the Contact option in the app settings.
                    </Text>

                    <Text style={styles.footer}>
                      © 2025 Nestly • Developed by Manuel González Gamito
                      {"\n"}All rights reserved — Version 1.0.0
                    </Text>
                  </View>
                </ScrollView>

                <View style={styles.buttonContainer}>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={onClose}
                  >
                    <Text style={styles.closeButtonText}>I Understand</Text>
                  </TouchableOpacity>
                </View>
              </View>
          </View>
        </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalOverlayTouchable: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    maxHeight: "90%",
  },
  modalContent: {
    backgroundColor: COLORS.background,
    borderRadius: 20,
    width: "90%",
    maxWidth: 400,
    height: "80%",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border || "#E0E0E0",
    backgroundColor: COLORS.background,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: COLORS.text,
    flex: 1,
    textAlign: "center",
    marginLeft: -24,
  },
  modalCloseButton: {
    padding: 4,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContentContainer: {
    paddingBottom: 20,
  },
  contentContainer: {
    padding: 20,
    paddingTop: 15,
    backgroundColor: COLORS.background || "#FFFFFF",
  },
  lastUpdated: {
    fontSize: 14,
    color: "#666666",
    fontStyle: "italic",
    marginBottom: 16,
    textAlign: "center",
  },
  intro: {
    fontSize: 16,
    color: "#000000",
    lineHeight: 24,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#000000",
    marginTop: 20,
    marginBottom: 12,
  },
  sectionText: {
    fontSize: 15,
    color: "#333333",
    lineHeight: 22,
    marginBottom: 8,
  },
  footer: {
    fontSize: 14,
    color: COLORS.textLight || "#999",
    textAlign: "center",
    marginTop: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border || "#E0E0E0",
    fontStyle: "italic",
  },
  buttonContainer: {
    padding: 20,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: COLORS.border || "#E0E0E0",
    backgroundColor: COLORS.background,
  },
  closeButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 45,
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
