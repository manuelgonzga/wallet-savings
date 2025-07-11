import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/colors";

export default function PrivacyModal({ visible, onClose }) {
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
                  <Ionicons name="shield-checkmark" size={32} color={COLORS.primary} />
                  <Text style={styles.modalTitle}>Privacy Policy</Text>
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
                      At Nestly, we respect your privacy and are committed to protecting your personal information. This Privacy Policy explains how we collect, use, and safeguard your data when you use our mobile application.
                    </Text>

                    <Text style={styles.sectionTitle}>1. Information We Collect</Text>
                    <Text style={styles.sectionText}>
                      We collect the following types of information:
                      {"\n"}• Account Information: Username, email address, and authentication data
                      {"\n"}• Financial Data: Transaction records, spending limits, budget periods, and currency preferences
                      {"\n"}• Usage Data: App interactions, feature usage, and preferences
                      {"\n"}• Device Information: Device type, operating system, and app version
                    </Text>

                    <Text style={styles.sectionTitle}>2. How We Use Your Information</Text>
                    <Text style={styles.sectionText}>
                      Your information is used to:
                      {"\n"}• Provide and maintain our financial tracking services
                      {"\n"}• Process and store your financial transactions
                      {"\n"}• Calculate spending analytics and budget insights
                      {"\n"}• Personalize your app experience
                      {"\n"}• Improve our services and develop new features
                      {"\n"}• Communicate with you about your account
                    </Text>

                    <Text style={styles.sectionTitle}>3. Data Storage and Security</Text>
                    <Text style={styles.sectionText}>
                      We implement robust security measures to protect your data:
                      {"\n"}• All data is encrypted in transit and at rest
                      {"\n"}• We use secure authentication protocols
                      {"\n"}• Regular security audits and updates
                      {"\n"}• Limited access to personal data by authorized personnel only
                      {"\n"}• No financial institution connections - we only store data you manually enter
                    </Text>

                    <Text style={styles.sectionTitle}>4. Data Sharing</Text>
                    <Text style={styles.sectionText}>
                      We do not sell, trade, or rent your personal information to third parties. We may share data only in these limited circumstances:
                      {"\n"}• When required by law or legal process
                      {"\n"}• To protect our rights, property, or safety
                      {"\n"}• With your explicit consent
                      {"\n"}• For technical service providers under strict confidentiality agreements
                    </Text>

                    <Text style={styles.sectionTitle}>5. Your Data Rights</Text>
                    <Text style={styles.sectionText}>
                      You have the right to:
                      {"\n"}• Access your personal data
                      {"\n"}• Correct inaccurate information
                      {"\n"}• Delete your account and all associated data
                      {"\n"}• Export your data
                      {"\n"}• Withdraw consent for data processing
                      {"\n"}• Contact us with privacy concerns
                    </Text>

                    <Text style={styles.sectionTitle}>6. Data Retention</Text>
                    <Text style={styles.sectionText}>
                      We retain your data only as long as necessary to provide our services or as required by law. When you delete your account, all personal data is permanently removed from our systems within 30 days.
                    </Text>

                    <Text style={styles.sectionTitle}>7. Children's Privacy</Text>
                    <Text style={styles.sectionText}>
                      Nestly is not intended for children under 13 years of age. We do not knowingly collect personal information from children under 13. If we become aware of such collection, we will delete the information immediately.
                    </Text>

                    <Text style={styles.sectionTitle}>8. Cookies and Tracking</Text>
                    <Text style={styles.sectionText}>
                      Our mobile app may use local storage and analytics to improve functionality. We do not use third-party tracking cookies or advertising networks.
                    </Text>

                    <Text style={styles.sectionTitle}>9. International Data Transfers</Text>
                    <Text style={styles.sectionText}>
                      Your data may be processed in countries other than your own. We ensure appropriate safeguards are in place to protect your information during any international transfers.
                    </Text>

                    <Text style={styles.sectionTitle}>10. Changes to This Policy</Text>
                    <Text style={styles.sectionText}>
                      We may update this Privacy Policy from time to time. We will notify you of any significant changes through the app or by email. Continued use of Nestly after changes constitutes acceptance of the updated policy.
                    </Text>

                    <Text style={styles.sectionTitle}>11. Contact Us</Text>
                    <Text style={styles.sectionText}>
                      If you have questions about this Privacy Policy or our data practices, please contact us through the Contact option in the app settings or reach out to our privacy team.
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
