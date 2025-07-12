import { View, Text, ScrollView, TouchableOpacity, RefreshControl, Alert, ActivityIndicator } from "react-native";
import { useState, useEffect, useCallback } from "react";
import { useUser } from "@clerk/clerk-expo";
import { useRouter } from "expo-router";
import { COLORS } from "../../constants/colors";
import { Ionicons } from "@expo/vector-icons";
import { useUserSettings } from "../../hooks/useUserSettings";
import { useTransactions } from "../../hooks/useTransactions";
import SafeScreen from "../../components/SafeScreen";
import { TransactionItem } from "../../components/TransactionItem";
import { styles } from "../../assets/styles/home.styles";

export default function HistoryPage() {
  const router = useRouter();
  const { user } = useUser();
  const userId = user?.id;
  
  const { settingsHistory, fetchSettingsHistory, fetchSettingsByTag } = useUserSettings(userId);
  const { fetchTransactionsByTag, fetchSummaryByTag } = useTransactions(userId);
  
  const [selectedPeriod, setSelectedPeriod] = useState(null);
  const [periodTransactions, setPeriodTransactions] = useState([]);
  const [periodSummary, setPeriodSummary] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Load settings history on component mount
  useEffect(() => {
    if (userId) {
      loadSettingsHistory();
    }
  }, [userId]);

  // Auto-select the most recent period
  useEffect(() => {
    if (settingsHistory.length > 0 && !selectedPeriod) {
      const mostRecent = settingsHistory[0];
      setSelectedPeriod(mostRecent);
      loadPeriodData(mostRecent.settings_tag);
    }
  }, [settingsHistory, selectedPeriod]);

  const loadSettingsHistory = async () => {
    try {
      await fetchSettingsHistory();
    } catch (error) {
      console.error("Error loading settings history:", error);
      Alert.alert("Error", "Failed to load history");
    }
  };

  const loadPeriodData = async (settingsTag) => {
    setIsLoading(true);
    try {
      const [transactions, summary] = await Promise.all([
        fetchTransactionsByTag(settingsTag),
        fetchSummaryByTag(settingsTag)
      ]);
      
      setPeriodTransactions(transactions || []);
      setPeriodSummary(summary);
    } catch (error) {
      console.error("Error loading period data:", error);
      Alert.alert("Error", "Failed to load period data");
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSettingsHistory();
    if (selectedPeriod) {
      await loadPeriodData(selectedPeriod.settings_tag);
    }
    setRefreshing(false);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(Math.abs(amount));
  };

  const renderPeriodCard = (period) => {
    const isSelected = selectedPeriod?.settings_tag === period.settings_tag;
    const endDate = new Date(period.start_date);
    endDate.setDate(endDate.getDate() + period.period_days);
    
    return (
      <TouchableOpacity
        key={period.settings_tag}
        style={[styles.periodCard, isSelected && styles.selectedPeriod]}
        onPress={() => {
          setSelectedPeriod(period);
          loadPeriodData(period.settings_tag);
        }}
      >
        <View style={styles.periodHeader}>
          <Text style={[styles.periodTitle, isSelected && styles.selectedText]}>
            Budget Period
          </Text>
          {period.is_active && (
            <View style={styles.activeBadge}>
              <Text style={styles.activeBadgeText}>Active</Text>
            </View>
          )}
        </View>
        
        <View style={styles.periodInfo}>
          <Text style={[styles.periodAmount, isSelected && styles.selectedText]}>
            {formatCurrency(period.total_amount)}
          </Text>
          <Text style={[styles.periodDates, isSelected && styles.selectedText]}>
            {formatDate(period.start_date)} - {formatDate(endDate)}
          </Text>
          <Text style={[styles.periodDuration, isSelected && styles.selectedText]}>
            {period.period_days} days
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeScreen>
      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.historyHeader}>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.historyTitle}>Budget History</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.historyContent}>
          {/* Period Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Budget Periods</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.periodsContainer}>
                {settingsHistory.map(renderPeriodCard)}
              </View>
            </ScrollView>
          </View>

          {/* Selected Period Details */}
          {selectedPeriod && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Period Details</Text>
              
              {/* Summary Card */}
              {periodSummary && (
                <View style={styles.summaryCard}>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Budget</Text>
                    <Text style={styles.summaryValue}>
                      {formatCurrency(selectedPeriod.total_amount)}
                    </Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Spent</Text>
                    <Text style={[styles.summaryValue, styles.expenseText]}>
                      {formatCurrency(Math.abs(periodSummary.expenses || 0))}
                    </Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>Remaining</Text>
                    <Text style={[
                      styles.summaryValue,
                      (periodSummary.balance >= 0) ? styles.positiveText : styles.negativeText
                    ]}>
                      {formatCurrency(periodSummary.balance || 0)}
                    </Text>
                  </View>
                </View>
              )}

              {/* Transactions List */}
              <View style={styles.transactionsSection}>
                <View style={styles.transactionsHeader}>
                  <Text style={styles.sectionTitle}>Transactions</Text>
                  <Text style={styles.transactionCount}>
                    {periodTransactions.length} transaction{periodTransactions.length !== 1 ? 's' : ''}
                  </Text>
                </View>
                
                {isLoading ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#2E7D32" />
                    <Text style={styles.loadingText}>Loading transactions...</Text>
                  </View>
                ) : periodTransactions.length > 0 ? (
                  periodTransactions.map((transaction) => (
                    <TransactionItem
                      key={transaction.id}
                      transaction={transaction}
                      onDelete={null} // Disable deletion for historical transactions
                    />
                  ))
                ) : (
                  <View style={styles.emptyContainer}>
                    <Ionicons name="receipt-outline" size={48} color={COLORS.textSecondary} />
                    <Text style={styles.emptyText}>No transactions in this period</Text>
                  </View>
                )}
              </View>
            </View>
          )}

          {settingsHistory.length === 0 && (
            <View style={styles.emptyContainer}>
              <Ionicons name="time-outline" size={48} color={COLORS.textSecondary} />
              <Text style={styles.emptyText}>No budget history found</Text>
              <Text style={styles.emptySubtext}>
                Start creating budgets to see your history here
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeScreen>
  );
}
