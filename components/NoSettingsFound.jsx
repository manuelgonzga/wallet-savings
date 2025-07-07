import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";
import { styles } from "../assets/styles/home.styles";
import { COLORS } from "../constants/colors";
import { useRouter } from "expo-router";

const NoSettingsFound = () => {
  const router = useRouter();

  return (
    <View style={styles.emptyState}>
      <Ionicons
        name="alert-circle-outline"
        size={60}
        color={COLORS.textLight}
        style={styles.emptyStateIcon}
      />
      <Text style={styles.emptyStateTitle}>No Spending Limit Set</Text>
      <Text style={styles.emptyStateText}>
        You haven't set a spending limit yet. Set your budget to start tracking your expenses.
      </Text>
      <TouchableOpacity
        style={styles.emptyStateButton}
        onPress={() => router.push("/start")}
      >
        <Ionicons name="settings-outline" size={18} color={COLORS.white} />
        <Text style={styles.emptyStateButtonText}>Set Spending Limit</Text>
      </TouchableOpacity>
    </View>
  );
};

export default NoSettingsFound;
