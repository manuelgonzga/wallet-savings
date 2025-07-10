import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "@/constants/colors";
import { VALID_CURRENCIES, getCurrencySymbol, getCurrencyName } from "@/constants/currencies";

const CurrencyModal = ({ visible, onClose, currentCurrency, onUpdate }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);

  const filteredCurrencies = (VALID_CURRENCIES || []).filter(currency => {
    const name = getCurrencyName(currency.code).toLowerCase();
    const code = currency.code.toLowerCase();
    const query = searchQuery.toLowerCase();
    return name.includes(query) || code.includes(query);
  });

  // Debug: verificar que las monedas se cargan
  React.useEffect(() => {
    if (visible) {
      console.log("CurrencyModal opened");
      console.log("Total currencies:", VALID_CURRENCIES?.length || 0);
      console.log("Filtered currencies:", filteredCurrencies.length);
      console.log("Current currency:", currentCurrency);
    }
  }, [visible, filteredCurrencies.length, currentCurrency]);

  const handleCurrencySelect = async (currency) => {
    if (currency === currentCurrency) {
      onClose();
      return;
    }

    setLoading(true);
    const success = await onUpdate(currency);
    setLoading(false);
    
    if (success) {
      onClose();
    }
  };

  const handleClose = () => {
    setSearchQuery("");
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={handleClose}
    >
      <TouchableOpacity 
        style={styles.overlay} 
        activeOpacity={1} 
        onPress={handleClose}
      >
        <TouchableOpacity 
          style={styles.modalContainer} 
          activeOpacity={1} 
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.modalContent}>
            <View style={styles.header}>
              <Text style={styles.title}>Select Currency</Text>
              <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.searchContainer}>
              <Ionicons name="search" size={20} color={COLORS.textSecondary} style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search currencies..."
                placeholderTextColor={COLORS.textSecondary}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <ScrollView style={styles.currencyList} showsVerticalScrollIndicator={false}>
              {filteredCurrencies.length > 0 ? (
                filteredCurrencies.map((currency) => (
                  <TouchableOpacity
                    key={currency.code}
                    style={[
                      styles.currencyItem,
                      currency.code === currentCurrency && styles.selectedCurrency,
                      loading && styles.disabledItem,
                    ]}
                    onPress={() => handleCurrencySelect(currency.code)}
                    disabled={loading}
                  >
                    <View style={styles.currencyInfo}>
                      <Text style={styles.currencySymbol}>
                        {getCurrencySymbol(currency.code)}
                      </Text>
                      <View style={styles.currencyDetails}>
                        <Text style={styles.currencyCode}>{currency.code}</Text>
                        <Text style={styles.currencyName}>
                          {getCurrencyName(currency.code)}
                        </Text>
                      </View>
                    </View>
                    {currency.code === currentCurrency && (
                      <Ionicons name="checkmark" size={20} color={COLORS.primary || "#007AFF"} />
                    )}
                  </TouchableOpacity>
                ))
              ) : (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyText}>
                    {searchQuery ? "No currencies found" : "Loading currencies..."}
                  </Text>
                </View>
              )}
            </ScrollView>

            {loading && (
              <View style={styles.loadingOverlay}>
                <Text style={styles.loadingText}>Updating currency...</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = {
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContainer: {
    width: "100%",
    maxWidth: 400,
    height: "80%",
    maxHeight: 600,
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
    flex: 1,
    minHeight: 400,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    paddingBottom: 10,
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
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.cardBackground || "#F5F5F5",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border || "#E0E0E0",
    minHeight: 48,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: COLORS.text || "#000000",
    minHeight: 24,
  },
  currencyList: {
    flex: 1,
    marginTop: 8,
  },
  currencyItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: COLORS.cardBackground || "#F5F5F5",
    borderWidth: 1,
    borderColor: COLORS.border || "#E0E0E0",
    minHeight: 60,
  },
  selectedCurrency: {
    backgroundColor: (COLORS.primary || "#007AFF") + "15",
    borderColor: COLORS.primary || "#007AFF",
  },
  disabledItem: {
    opacity: 0.6,
  },
  currencyInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  currencySymbol: {
    fontSize: 24,
    fontWeight: "600",
    color: COLORS.text || "#000000",
    marginRight: 16,
    width: 32,
    textAlign: "center",
  },
  currencyDetails: {
    flex: 1,
  },
  currencyCode: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.text || "#000000",
  },
  currencyName: {
    fontSize: 14,
    color: COLORS.textSecondary || "#666666",
    marginTop: 2,
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 16,
  },
  loadingText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "500",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary || "#666666",
    textAlign: "center",
  },
};

export default CurrencyModal;
