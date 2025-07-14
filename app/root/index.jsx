import { useUser, useAuth } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import {
  Image,
  Text,
  TouchableOpacity,
  View,
  RefreshControl,
  Alert,
  ScrollView,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTransactions } from '../../hooks/useTransactions';
import { useUserSettings } from '../../hooks/useUserSettings';
import { useAccount } from '../../hooks/useAccount';
import { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import PageLoader from '../../components/PageLoader';
import { styles } from '../../assets/styles/home.styles';
import { Ionicons } from '@expo/vector-icons';
import { TransactionItem } from '../../components/TransactionItem';
import NoTransactionsFound from '../../components/NoTransactionsFound';
import { SwipeListView } from 'react-native-swipe-list-view';
import { ResetSettingsButton } from '../../components/ResetSettingsButton';
import PageClean from '../../components/PageClean';
import { COLORS } from '../../constants/colors';
import { getCurrencySymbol } from '../../constants/currencies';
import SwipeBalance from '../../components/SwipeBalance';
import BudgetPeriodIndicator from '../../components/BudgetPeriodIndicator';
import Slider from '@react-native-community/slider';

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
];

export default function Page() {
  const { user } = useUser();
  const { getToken, userId } = useAuth();
  const router = useRouter();

  const { transactions, summary, isLoading, loadData, deleteTransaction } =
    useTransactions(userId);

  const { settings, fetchSettings } = useUserSettings(userId);

  // Hook para manejar la cuenta del usuario
  const { account, fetchAccount } = useAccount(
    getToken, 
    userId, 
    user?.emailAddresses?.[0]?.emailAddress
  );

  const [refreshing, setRefreshing] = useState(false);

  // Advanced filter state (compact version)
  const [filterVisible, setFilterVisible] = useState(false);
  const [activeFilterTab, setActiveFilterTab] = useState('categories');
  const [filterCategories, setFilterCategories] = useState([]);
  const [filterAmount, setFilterAmount] = useState(9999);
  const [quickFilterActive, setQuickFilterActive] = useState(null);
  
  // Expenses section expansion state
  const [expensesExpanded, setExpensesExpanded] = useState(false);
  
  // Animation for filter panel
  const filterAnimation = useState(new Animated.Value(0))[0];

  const maxTransactionAmount = (transactions && transactions.length)
    ? Math.max(...transactions.map(tx => Math.abs(parseFloat(tx.amount))))
    : 100;

  useEffect(() => {
    if (userId && !account.loading) {
      fetchAccount();
    }
  }, [userId]); // Solo depende de userId

  useEffect(() => {
    if (userId) {
      loadData();
      fetchSettings();
    }
  }, [userId]); // Solo depende de userId

  useEffect(() => {
    setFilterAmount(maxTransactionAmount);
  }, [maxTransactionAmount]);

  useFocusEffect(
    useCallback(() => {
      if (userId) {
        loadData();
        fetchSettings();
        fetchAccount(); // Actualizar info de cuenta cuando la pantalla recibe foco
      }
    }, [userId])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    if (userId) {
      await Promise.all([loadData(), fetchSettings()]);
      // Refrescar account solo si es necesario
      await fetchAccount();
    }
    setRefreshing(false);
  };

  // Helper functions for filtering
  const getDateRangeForPreset = (preset) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    switch (preset) {
      case 'today':
        return { start: today, end: new Date(today.getTime() + 24 * 60 * 60 * 1000) };
      case 'week':
        const weekStart = new Date(today);
        weekStart.setDate(today.getDate() - today.getDay());
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 7);
        return { start: weekStart, end: weekEnd };
      case 'month':
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        return { start: monthStart, end: monthEnd };
      default:
        return { start: null, end: null };
    }
  };

  const getQuickFilterRange = (type) => {
    if (!type || transactions.length === 0) return { min: 0, max: Infinity };
    
    const amounts = transactions.map(tx => Math.abs(parseFloat(tx.amount)));
    const maxAmount = Math.max(...amounts);
    
    switch (type) {
      case 'low':
        return { min: 0, max: maxAmount * 0.33 };
      case 'medium':
        return { min: maxAmount * 0.33, max: maxAmount * 0.66 };
      case 'high':
        return { min: maxAmount * 0.66, max: Infinity };
      default:
        return { min: 0, max: Infinity };
    }
  };

  // Advanced filtering logic
  const filteredTransactions = (transactions || []).filter((tx) => {
    // Amount filter
    const amount = Math.abs(parseFloat(tx.amount));
    const inAmountRange = amount <= filterAmount;

    // Category filter
    const txCategoryId = CATEGORIES.find(cat => cat.name === tx.category)?.id || '';
    const inCategory = filterCategories.length === 0 || filterCategories.includes(txCategoryId);

    // Quick filter (amount ranges)
    const quickFilterRange = getQuickFilterRange(quickFilterActive);
    const inQuickFilter = amount >= quickFilterRange.min && amount <= quickFilterRange.max;

    return inAmountRange && inCategory && inQuickFilter;
  });

  // Check if any filters are active
  const hasActiveFilters = () => {
    return filterCategories.length > 0 ||
           filterAmount < maxTransactionAmount ||
           quickFilterActive !== null;
  };

  const resetAllFilters = () => {
    setFilterCategories([]);
    setFilterAmount(maxTransactionAmount);
    setQuickFilterActive(null);
  };

  // Animation functions for filter panel
  const toggleFilterPanel = () => {
    if (filterVisible) {
      // Close animation
      Animated.timing(filterAnimation, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }).start(() => {
        setFilterVisible(false);
      });
    } else {
      // Open animation
      setFilterVisible(true);
      Animated.timing(filterAnimation, {
        toValue: 1,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  };

  const closeFilterPanel = () => {
    Animated.timing(filterAnimation, {
      toValue: 0,
      duration: 300,
      useNativeDriver: false,
    }).start(() => {
      setFilterVisible(false);
    });
  };

  // Simple toggle function for expenses expansion
  const toggleExpensesExpansion = () => {
    setExpensesExpanded(!expensesExpanded);
  };

  // Use username from account, fallback to email prefix, or 'User'
  const username = account.username || 
    (user?.emailAddresses?.[0]?.emailAddress
      ? String(
          user.emailAddresses[0].emailAddress
            .split('@')[0]
            .split('.')[0]
            .replace(/\d+$/, '')
        )
      : 'User');

  const noSettings =
    !settings ||
    Object.keys(settings).length === 0 ||
    (settings.total_amount === 0 &&
      settings.period_days === 0 &&
      (settings.start_date === "" || !settings.start_date));

  if (isLoading && !refreshing) return <PageLoader />;

  if (noSettings) {
    return <PageClean summary={summary} settings={settings} transactions={[]} username={username} currency={account.currency} />;
  }

  const handleDeleteTransaction = (id) => {
    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to delete this transaction?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteTransaction(id),
        },
      ]
    );
  };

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

  const budgetExpired = isBudgetPeriodExpired();

  // Handle add transaction with period validation
  const handleAddTransaction = () => {
    if (budgetExpired) {
      Alert.alert(
        'Budget Period Expired',
        'Your current budget period has ended. Please set up a new budget period to continue adding transactions.',
        [
          { text: 'OK', style: 'default' },
          {
            text: 'New Budget',
            style: 'default',
            onPress: () => router.push('/start'),
          },
        ]
      );
      return;
    }
    
    // Si hay período válido, ir directamente a crear transacción
    router.push('/root/create');
  };

  return (
    <View style={styles.container}>
      {/* COMPACT ADVANCED FILTER PANEL - Always on top */}
      {filterVisible && (
        <Animated.View 
          style={[
            expensesExpanded ? styles.indexFilterPanelExpanded : styles.indexFilterPanel,
            {
              maxHeight: filterAnimation.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 433],
              }),
              opacity: filterAnimation,
              transform: [{
                translateY: filterAnimation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-20, 0],
                }),
              }],
              // Ajustar posición cuando está expandido
              ...(expensesExpanded && {
                top: 110,
                left: 20,
                right: 20,
                position: 'absolute',
                zIndex: 200,
              })
            }
          ]}
        >
          {/* Header */}
          <View style={styles.indexFilterHeader}>
            <Text style={styles.indexFilterTitle}>Filters</Text>
            <TouchableOpacity
              onPress={closeFilterPanel}
              style={styles.indexFilterCloseButton}
            >
              <Ionicons name="close" size={20} color="#888" />
            </TouchableOpacity>
          </View>

          {/* Compact Tabs */}
          <View style={styles.indexFilterCompactTabs}>
            {[
              { key: 'categories', icon: 'grid-outline' },
              { key: 'amount', icon: 'cash-outline' }
            ].map(tab => (
              <TouchableOpacity
                key={tab.key}
                style={[
                  styles.indexFilterCompactTab,
                  activeFilterTab === tab.key && styles.indexFilterCompactTabActive
                ]}
                onPress={() => setActiveFilterTab(tab.key)}
              >
                <Ionicons 
                  name={tab.icon} 
                  size={16} 
                  color={activeFilterTab === tab.key ? COLORS.white : COLORS.text} 
                />
              </TouchableOpacity>
            ))}
          </View>

          {/* Scrollable Content */}
          <ScrollView 
            style={styles.indexFilterContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.indexFilterTabContent}>
              {/* Categories Tab */}
              {activeFilterTab === 'categories' && (
                <View>
                  <View style={styles.indexFilterCompactActions}>
                    <TouchableOpacity
                      style={styles.indexFilterCompactActionButton}
                      onPress={() => setFilterCategories(CATEGORIES.map(cat => cat.id))}
                    >
                      <Text style={styles.indexFilterCompactActionText}>All</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.indexFilterCompactActionButton}
                      onPress={() => setFilterCategories([])}
                    >
                      <Text style={styles.indexFilterCompactActionText}>None</Text>
                    </TouchableOpacity>
                  </View>
                  <View style={styles.indexFilterCompactCategoriesGrid}>
                    {CATEGORIES.map(({ id, name, icon }) => {
                      const selected = filterCategories.includes(id);
                      return (
                        <TouchableOpacity
                          key={id}
                          onPress={() => {
                            if (selected) {
                              setFilterCategories(filterCategories.filter((c) => c !== id));
                            } else {
                              setFilterCategories([...filterCategories, id]);
                            }
                          }}
                          style={[
                            styles.indexFilterCompactCategoryCard,
                            selected && styles.indexFilterCompactCategoryCardSelected
                          ]}
                        >
                          <Ionicons
                            name={icon}
                            size={24}
                            color={selected ? COLORS.white : COLORS.text}
                          />
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}

              {/* Amount Tab */}
              {activeFilterTab === 'amount' && (
                <View>
                  <Text style={styles.indexFilterCompactSectionTitle}>Max Amount</Text>
                  <Slider
                    minimumValue={0}
                    maximumValue={maxTransactionAmount}
                    step={1}
                    value={filterAmount}
                    onValueChange={setFilterAmount}
                    minimumTrackTintColor={COLORS.primary}
                    maximumTrackTintColor="#ddd"
                    style={styles.indexFilterCompactSlider}
                  />
                  <Text style={styles.indexFilterCompactAmountDisplay}>
                    {getCurrencySymbol(account.currency)}{filterAmount.toFixed(0)}
                  </Text>
                  
                  <Text style={styles.indexFilterCompactSectionTitle}>Quick Filters</Text>
                  <View style={styles.indexFilterCompactQuickButtons}>
                    {[
                      { key: 'low', label: 'Low', range: '0-33%' },
                      { key: 'medium', label: 'Mid', range: '33-66%' },
                      { key: 'high', label: 'High', range: '66-100%' }
                    ].map(filter => (
                      <TouchableOpacity
                        key={filter.key}
                        style={[
                          styles.indexFilterCompactQuickButton,
                          quickFilterActive === filter.key && styles.indexFilterCompactQuickButtonActive
                        ]}
                        onPress={() => setQuickFilterActive(quickFilterActive === filter.key ? null : filter.key)}
                      >
                        <Text style={[
                          styles.indexFilterCompactQuickButtonText,
                          quickFilterActive === filter.key && styles.indexFilterCompactQuickButtonTextActive
                        ]}>
                          {filter.label}
                        </Text>
                        <Text style={[
                          styles.indexFilterCompactQuickButtonRange,
                          quickFilterActive === filter.key && styles.indexFilterCompactQuickButtonRangeActive
                        ]}>
                          {filter.range}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}
            </View>
          </ScrollView>

          {/* Compact Footer */}
          <View style={styles.indexFilterCompactFooter}>
            <TouchableOpacity
              onPress={resetAllFilters}
              style={styles.indexFilterCompactResetButton}
            >
              <Ionicons name="refresh-outline" size={14} color={COLORS.primary} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={closeFilterPanel}
              style={styles.indexFilterCompactApplyButton}
            >
              <Text style={styles.indexFilterCompactApplyButtonText}>Apply</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}

      {!expensesExpanded && (
        <View style={styles.content}>
          {/* HEADER */}
          <View style={[styles.header, styles.indexHeaderContainer]}>
            {/* LEFT */}
            <View style={styles.indexHeaderLeft}>
              <Image
                source={require('../../assets/images/icon.png')}
                style={[styles.headerLogo, styles.indexHeaderLogo]}
                resizeMode="contain"
              />
              <View>
                <Text style={[styles.welcomeText, styles.indexWelcomeText]}>
                  Safe in the nest. 🌿
                </Text>
                <Text style={[styles.usernameText, styles.indexUsernameText]}>
                  {username}
                </Text>
              </View>
            </View>

            {/* RIGHT */}
            <View style={styles.indexHeaderRight}>

              <View style={styles.indexResetButtonContainer}>
                <ResetSettingsButton />
              </View>

              <TouchableOpacity style={styles.indexHistoryButton} onPress={() => router.push('/root/history')}>
                <Ionicons name="time-outline" size={24} color="#333" />
              </TouchableOpacity>

              <TouchableOpacity style={styles.indexSettingsButton} onPress={() => router.push('/root/settings')}>
                <Ionicons name="settings-outline" size={24} color="#333" />
              </TouchableOpacity>
            </View>
          </View>

      {/* Divider debajo del header */}
      <View style={{ height: 1, backgroundColor: '#E0E0E0', marginHorizontal: 20, marginTop: -35, marginBottom: 40 }} />

      {/* BUDGET PERIOD INDICATOR */}
      <BudgetPeriodIndicator settings={settings} summary={summary} />

          {/* SWIPE BALANCE CARD */}
          <SwipeBalance 
            summary={summary} 
            settings={settings} 
            transactions={transactions} 
            currency={account.currency}
          />
        </View>
      )}

      {/* TRANSACTIONS SECTION */}
      {!expensesExpanded ? (
        // Normal view
        <View style={styles.indexNormalTransactionsContainer}>
          {/* TRANSACTIONS HEADER */}
          <View style={[
            styles.transactionsHeaderContainer, 
            styles.indexTransactionsHeader
          ]}>
            <View style={styles.indexTransactionsHeaderContent}>
              <View style={styles.indexTransactionsHeaderLeft}>
                <Ionicons
                  name="time-outline"
                  size={20}
                  color="#333"
                  style={styles.indexTransactionsIcon}
                />
                <Text style={[styles.sectionTitle, styles.indexTransactionsTitle]}>
                  Recent Expenses {filteredTransactions.length > 0 && hasActiveFilters() && (
                    <Text style={styles.indexResultsCount}>({filteredTransactions.length})</Text>
                  )}
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.logoutButton, styles.indexFilterButton]}
                onPress={toggleFilterPanel}
              >
                <Ionicons name="filter-outline" size={18} color={COLORS.text} />
                {hasActiveFilters() && (
                  <View style={styles.indexFilterBadge}>
                    <Text style={styles.indexFilterBadgeText}>!</Text>
                  </View>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.logoutButton, styles.indexExpandButton]}
                onPress={toggleExpensesExpansion}
              >
                <Ionicons 
                  name="chevron-up-outline"
                  size={18} 
                  color={COLORS.text} 
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[
                styles.emptyStateButton, 
                styles.indexAddTransactionButton,
                budgetExpired && { backgroundColor: '#888' }
              ]}
              onPress={handleAddTransaction}
              disabled={budgetExpired}
            >
              <Ionicons
                name="add"
                size={18}
                color={COLORS.white}
                style={styles.indexAddIcon}
              />
              <Text style={[styles.addButtonText, styles.indexAddButtonText]}>
                Add
              </Text>
            </TouchableOpacity>
          </View>

          {/* TRANSACTIONS LIST */}
          <SwipeListView
            style={styles.transactionsList}
            contentContainerStyle={styles.transactionsListContent}
            data={filteredTransactions}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => <TransactionItem item={item} currency={account.currency} />}
            renderHiddenItem={({ item }) => (
              <LinearGradient
                colors={['#56ab2f', '#a8e063']}
                style={styles.indexSwipeHiddenItem}
              >
                <TouchableOpacity
                  style={styles.indexSwipeActionButton}
                  onPress={() =>
                    router.push({
                      pathname: '/root/edit',
                      params: {
                        id: item.id,
                        title: item.title,
                        amount: item.amount,
                        category: item.category,
                      },
                    })
                  }
                >
                  <Ionicons name="create-outline" size={24} color="#FFF" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.indexSwipeActionButton}
                  onPress={() => handleDeleteTransaction(item.id)}
                >
                  <Ionicons name="trash-outline" size={24} color="#FFF" />
                </TouchableOpacity>
              </LinearGradient>
            )}
            rightOpenValue={-140}
            leftOpenValue={140}
            disableRightSwipe={false}
            disableLeftSwipe={false}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListEmptyComponent={<NoTransactionsFound budgetExpired={budgetExpired} />}
          />
        </View>
      ) : (
        // Expanded view
        <View style={[
          styles.indexNormalTransactionsContainer,
          {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: '#F1F8E9',
            zIndex: 100,
            paddingTop: 50,
            paddingHorizontal: 20,
          }
        ]}>
          {/* TRANSACTIONS HEADER */}
          <View style={[
            styles.transactionsHeaderContainer, 
            styles.indexTransactionsHeader,
            styles.indexExpandedTransactionsHeader
          ]}>
            <View style={styles.indexTransactionsHeaderContent}>
              <View style={styles.indexTransactionsHeaderLeft}>
                <Ionicons
                  name="time-outline"
                  size={20}
                  color="#333"
                  style={styles.indexTransactionsIcon}
                />
                <Text style={[styles.sectionTitle, styles.indexTransactionsTitle]}>
                  Recent Expenses {filteredTransactions.length > 0 && hasActiveFilters() && (
                    <Text style={styles.indexResultsCount}>({filteredTransactions.length})</Text>
                  )}
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.logoutButton, styles.indexFilterButton]}
                onPress={toggleFilterPanel}
              >
                <Ionicons name="filter-outline" size={18} color={COLORS.text} />
                {hasActiveFilters() && (
                  <View style={styles.indexFilterBadge}>
                    <Text style={styles.indexFilterBadgeText}>!</Text>
                  </View>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.logoutButton, styles.indexExpandButton]}
                onPress={toggleExpensesExpansion}
              >
                <Ionicons 
                  name="chevron-down-outline"
                  size={18} 
                  color={COLORS.text} 
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[
                styles.emptyStateButton, 
                styles.indexAddTransactionButton,
                budgetExpired && { backgroundColor: '#888' }
              ]}
              onPress={handleAddTransaction}
              disabled={budgetExpired}
            >
              <Ionicons
                name="add"
                size={18}
                color={COLORS.white}
                style={styles.indexAddIcon}
              />
              <Text style={[styles.addButtonText, styles.indexAddButtonText]}>
                Add
              </Text>
            </TouchableOpacity>
          </View>

          {/* TRANSACTIONS LIST */}
          <SwipeListView
            style={[
              styles.transactionsList,
              styles.indexExpandedTransactionsList
            ]}
            contentContainerStyle={styles.transactionsListContentExpanded}
            data={filteredTransactions}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => <TransactionItem item={item} currency={account.currency} />}
            renderHiddenItem={({ item }) => (
              <LinearGradient
                colors={['#56ab2f', '#a8e063']}
                style={styles.indexSwipeHiddenItemExpanded}
              >
                <TouchableOpacity
                  style={styles.indexSwipeActionButton}
                  onPress={() =>
                    router.push({
                      pathname: '/edit',
                      params: {
                        id: item.id,
                        title: item.title,
                        amount: item.amount,
                        category: item.category,
                      },
                    })
                  }
                >
                  <Ionicons name="create-outline" size={24} color="#FFF" />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.indexSwipeActionButton}
                  onPress={() => handleDeleteTransaction(item.id)}
                >
                  <Ionicons name="trash-outline" size={24} color="#FFF" />
                </TouchableOpacity>
              </LinearGradient>
            )}
            rightOpenValue={-140}
            leftOpenValue={140}
            disableRightSwipe={false}
            disableLeftSwipe={false}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListEmptyComponent={<NoTransactionsFound budgetExpired={budgetExpired} />}
          />
        </View>
      )}
    </View>
  );
}
