import { useUser } from '@clerk/clerk-expo';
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
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SignOutButton } from '@/components/SignOutButton';
import { useTransactions } from '../../hooks/useTransactions';
import { useUserSettings } from '../../hooks/useUserSettings';
import { useEffect, useState, useCallback, useRef } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import PageLoader from '../../components/PageLoader';
import { styles } from '../../assets/styles/home.styles';
import { Ionicons } from '@expo/vector-icons';
import { BalanceCard } from '../../components/BalanceCard';
import { TransactionItem } from '../../components/TransactionItem';
import NoTransactionsFound from '../../components/NoTransactionsFound';
import { SwipeListView } from 'react-native-swipe-list-view';
import { ResetSettingsButton } from '../../components/ResetSettingsButton';
import PageClean from '../../components/PageClean';
import { COLORS } from '../../constants/colors';
import GraphCard from '../../components/GraphCard';
import SwipeBalance from '../../components/SwipeBalance';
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
  { id: "other", name: "Other", icon: "ellipsis-horizontal" },
];

export default function Page() {
  const { user } = useUser();
  const router = useRouter();

  const userId = user?.id || '';

  const { transactions, summary, isLoading, loadData, deleteTransaction } =
    useTransactions(userId);

  const { settings, fetchSettings } = useUserSettings(userId);

  const [refreshing, setRefreshing] = useState(false);

  const [filterVisible, setFilterVisible] = useState(false);
  const [filterAmount, setFilterAmount] = useState(10000);
  const [filterCategories, setFilterCategories] = useState([]);

  const filterOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(filterOpacity, {
      toValue: filterVisible ? 1 : 0,
      duration: 300,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [filterVisible]);

  // Recarga datos y settings al montar o cuando cambia userId
  useEffect(() => {
    if (userId) {
      loadData();
      fetchSettings();
    }
  }, [userId, loadData, fetchSettings]);

  // Recarga automática cada vez que la pantalla gana foco (vuelves de Create)
  useFocusEffect(
    useCallback(() => {
      if (userId) {
        loadData();
        fetchSettings();
      }
    }, [userId, loadData, fetchSettings])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    if (userId) {
      await Promise.all([loadData(), fetchSettings()]);
    }
    setRefreshing(false);
  };

  const maxTransactionAmount = transactions.length
    ? Math.max(...transactions.map(tx => Math.abs(parseFloat(tx.amount))))
    : 10000;

  useEffect(() => {
    if (filterAmount > maxTransactionAmount) {
      setFilterAmount(maxTransactionAmount);
    }
  }, [maxTransactionAmount]);

  const filteredTransactions = transactions.filter((tx) => {
    const amount = Math.abs(parseFloat(tx.amount));
    const inAmountRange = amount <= filterAmount;

    const txCategoryId = CATEGORIES.find(cat => cat.name === tx.category)?.id || '';

    const inCategory =
      filterCategories.length === 0 || filterCategories.includes(txCategoryId);

    return inAmountRange && inCategory;
  });

  const username = user?.emailAddresses?.[0]?.emailAddress
    ? String(
        user.emailAddresses[0].emailAddress
          .split('@')[0]
          .split('.')[0]
          .replace(/\d+$/, '')
      )
    : 'User';

  const noSettings =
    !settings ||
    Object.keys(settings).length === 0 ||
    (settings.total_amount === 0 &&
      settings.period_days === 0 &&
      (settings.start_date === "" || !settings.start_date));

  if (isLoading && !refreshing) return <PageLoader />;

  if (noSettings) {
    return <PageClean summary={summary} settings={settings} transactions={[]} />;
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

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* HEADER */}
        <View
          style={[
            styles.header,
            {
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingVertical: 20,
            },
          ]}
        >
          {/* LEFT */}
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Image
              source={require('../../assets/images/logo.png')}
              style={[styles.headerLogo, { width: 40, height: 40, marginRight: 12 }]}
              resizeMode="contain"
            />
            <View>
              <Text style={[styles.welcomeText, { fontSize: 14, color: '#888' }]}>
                Welcome Back 👋
              </Text>
              <Text style={[styles.usernameText, { fontSize: 18, fontWeight: 'bold' }]}>
                {username}
              </Text>
            </View>
          </View>

          {/* RIGHT */}
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity style={{ marginHorizontal: 8 }} onPress={() => router.push('/settings')}>
              <Ionicons name="settings-outline" size={24} color="#333" />
            </TouchableOpacity>

            <View style={{ marginHorizontal: 8 }}>
              <ResetSettingsButton />
            </View>

            <View style={{ marginHorizontal: 8 }}>
              <SignOutButton />
            </View>
          </View>
        </View>

        {/* SWIPE BALANCE CARD */}
        <SwipeBalance summary={summary} settings={settings} transactions={transactions} />

        {/* TRANSACTIONS HEADER */}
        <View
          style={[
            styles.transactionsHeaderContainer,
            {
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 24,
              marginBottom: 8,
            },
          ]}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              flex: 1,
              justifyContent: 'space-between',
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons
                name="time-outline"
                size={20}
                color="#333"
                style={{ marginRight: 6 }}
              />
              <Text
                style={[
                  styles.sectionTitle,
                  { fontSize: 18, fontWeight: 'bold' },
                ]}
              >
                Recent Transactions
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.logoutButton, { marginLeft: 12 }]}
              onPress={() => setFilterVisible(!filterVisible)}
            >
              <Ionicons name="filter-outline" size={18} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[
              styles.emptyStateButton,
              {
                flexDirection: 'row',
                alignItems: 'center',
                borderRadius: 30,
                paddingHorizontal: 16,
                paddingVertical: 8,
                backgroundColor: COLORS.primary,
                marginLeft: 12,
              },
            ]}
            onPress={() => router.push('/create')}
          >
            <Ionicons
              name="add"
              size={18}
              color={COLORS.white}
              style={{ marginRight: 4 }}
            />
            <Text
              style={[
                styles.addButtonText,
                { color: COLORS.white, fontWeight: 'bold' },
              ]}
            >
              Add
            </Text>
          </TouchableOpacity>
        </View>

        {/* FILTRO */}
        <Animated.View
          style={{
            position: 'absolute',
            top: 30,
            left: 16,
            right: 16,
            backgroundColor: COLORS.white,
            borderRadius: 16,
            padding: 20,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.2,
            shadowRadius: 10,
            elevation: 10,
            zIndex: 9999,
            opacity: filterOpacity,
            pointerEvents: filterVisible ? 'auto' : 'none',
          }}
        >
          <TouchableOpacity
            onPress={() => setFilterVisible(false)}
            style={{
              position: 'absolute',
              top: 14,
              right: 14,
              width: 24,
              height: 24,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            accessibilityLabel="Close filter"
            accessibilityHint="Closes the filter panel"
          >
            <Ionicons name="close" size={24} color="#888" />
          </TouchableOpacity>

          <Text style={[styles.balanceTitle, { fontSize: 18, fontWeight: "bold", marginTop: 12 }]}>
            Filter by Maximum Amount:
          </Text>
          <Slider
            minimumValue={0}
            maximumValue={maxTransactionAmount}
            step={1}
            value={filterAmount}
            onValueChange={setFilterAmount}
            minimumTrackTintColor={COLORS.primary}
            maximumTrackTintColor="#ddd"
            style={{ width: '100%', height: 40, marginBottom: 12 }}
          />
          <Text style={{ textAlign: 'right', marginBottom: 16, fontWeight: '600', color: COLORS.primary }}>
            {filterAmount}€
          </Text>

          <Text style={[styles.balanceTitle, { fontSize: 18, fontWeight: "bold", marginTop: -30, marginBottom: 10 }]}>
            Filter by Categories:
          </Text>
          <ScrollView
            style={{ maxHeight: 120 }}
            contentContainerStyle={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: 0,
              justifyContent: 'flex-start',
            }}
            showsVerticalScrollIndicator={false}
          >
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
                    {
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingVertical: 8,
                      paddingHorizontal: 14,
                      borderRadius: 30,
                      marginBottom: 10,
                      marginRight: 10,
                      borderWidth: 1.2,
                      borderColor: selected ? COLORS.primary : '#ccc',
                      backgroundColor: selected ? COLORS.primary : '#fff',
                      shadowColor: selected ? COLORS.primary : '#000',
                      shadowOffset: { width: 0, height: selected ? 4 : 1 },
                      shadowOpacity: selected ? 0.25 : 0.1,
                      shadowRadius: selected ? 6 : 2,
                      elevation: selected ? 6 : 2,
                    }
                  ]}
                >
                  <Ionicons
                    name={icon}
                    size={20}
                    color={selected ? COLORS.white : COLORS.text}
                    style={{ marginRight: 10 }}
                  />
                  <Text style={{ color: selected ? COLORS.white : COLORS.text, fontWeight: selected ? '700' : '500' }}>
                    {name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <TouchableOpacity
            onPress={() => {
              setFilterAmount(maxTransactionAmount);
              setFilterCategories([]);
            }}
            style={{
              marginTop: 18,
              paddingVertical: 10,
              borderRadius: 20,
              alignItems: 'center',
              borderWidth: 1,
              borderColor: COLORS.primary,
            }}
          >
            <Text style={{ color: COLORS.primary, fontWeight: '600', fontSize: 16 }}>
              Reset Filters
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>

      <SwipeListView
        style={styles.transactionsList}
        contentContainerStyle={styles.transactionsListContent}
        data={filteredTransactions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <TransactionItem item={item} />}
        renderHiddenItem={({ item }) => (
          <LinearGradient
            colors={['#56ab2f', '#a8e063']}
            style={{
              flex: 1,
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingHorizontal: 20,
              borderRadius: 12,
              marginVertical: 4,
            }}
          >
            <TouchableOpacity
              style={{
                backgroundColor: '#ffffff30',
                padding: 12,
                borderRadius: 50,
                alignItems: 'center',
                justifyContent: 'center',
              }}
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
              style={{
                backgroundColor: '#ffffff30',
                padding: 12,
                borderRadius: 50,
                alignItems: 'center',
                justifyContent: 'center',
              }}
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
        ListEmptyComponent={<NoTransactionsFound />}
      />
    </View>
  );
}
