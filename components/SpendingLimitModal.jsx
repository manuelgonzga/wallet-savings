import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/colors";
import { getCurrencySymbol } from "@/constants/currencies";

const SpendingLimitModal = ({ visible, onClose, currentLimit, currency, onUpdate }) => {
  const [newLimit, setNewLimit] = useState(currentLimit?.toString() || "");
  const [loading, setLoading] = useState(false);

  const handleUpdate = async () => {
    const limitValue = parseFloat(newLimit);
    
    if (isNaN(limitValue) || limitValue <= 0) {
      Alert.alert("Error", "Please enter a valid spending limit greater than 0");
      return;
    }

    if (limitValue === currentLimit) {
      onClose();
      return;
    }

    setLoading(true);
    const success = await onUpdate(limitValue);
    setLoading(false);
    
    if (success) {
      onClose();
    }
  };

  const handleClose = () => {
    setNewLimit(currentLimit?.toString() || "");
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView 
        style={styles.overlay} 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <TouchableOpacity 
          style={styles.overlayTouchable} 
          activeOpacity={1} 
          onPress={handleClose}
        >
          <ScrollView 
            contentContainerStyle={styles.scrollContainer}
            keyboardShouldPersistTaps="handled"
          >
            <TouchableOpacity 
              style={styles.modalContainer} 
              activeOpacity={1} 
              onPress={(e) => e.stopPropagation()}
            >
              <View style={styles.modalContent}>
            <View style={styles.header}>
              <Text style={styles.title}>Change Spending Limit</Text>
              <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                <Ionicons name="close" size={24} color={COLORS.text || "#000000"} />
              </TouchableOpacity>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>
                New spending limit ({getCurrencySymbol(currency)})
              </Text>
              <View style={styles.inputWrapper}>
                <Text style={styles.currencySymbol}>
                  {getCurrencySymbol(currency)}
                </Text>
                <TextInput
                  style={styles.input}
                  value={newLimit}
                  onChangeText={setNewLimit}
                  placeholder="0.00"
                  placeholderTextColor={COLORS.textSecondary || "#666666"}
                  keyboardType="numeric"
                  autoFocus={true}
                  editable={!loading}
                />
              </View>
            </View>

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={handleClose}
                disabled={loading}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.button, styles.updateButton, loading && styles.disabledButton]}
                onPress={handleUpdate}
                disabled={loading}
              >
                <Text style={styles.updateButtonText}>
                  {loading ? "Updating..." : "Update"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </ScrollView>
    </TouchableOpacity>
  </KeyboardAvoidingView>
</Modal>
);
};

const styles = {
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  overlayTouchable: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContainer: {
    width: "100%",
    maxWidth: 400,
  },
  modalContent: {
    backgroundColor: COLORS.background || "#FFFFFF",
    borderRadius: 16,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border || "#E0E0E0",
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    color: COLORS.text || "#000000",
  },
  closeButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: COLORS.cardBackground || "#F5F5F5",
  },
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: "500",
    color: COLORS.text || "#000000",
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.cardBackground || "#F5F5F5",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border || "#E0E0E0",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  currencySymbol: {
    fontSize: 18,
    fontWeight: "600",
    color: COLORS.text || "#000000",
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 18,
    color: COLORS.text || "#000000",
    fontWeight: "500",
  },
  helperText: {
    fontSize: 14,
    color: COLORS.textSecondary || "#666666",
    marginTop: 8,
    lineHeight: 20,
  },
  buttonContainer: {
    flexDirection: "row",
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: COLORS.cardBackground || "#F5F5F5",
    borderWidth: 1,
    borderColor: COLORS.border || "#E0E0E0",
  },
  updateButton: {
    backgroundColor: COLORS.primary || "#007AFF",
  },
  disabledButton: {
    opacity: 0.6,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.text || "#000000",
  },
  updateButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
};

export default SpendingLimitModal;
