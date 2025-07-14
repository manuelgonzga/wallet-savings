import { View, Text, ScrollView, TouchableOpacity, RefreshControl, Alert, ActivityIndicator, Dimensions, Animated, Image } from "react-native";
import { useState, useEffect, useCallback } from "react";
import { useUser } from "@clerk/clerk-expo";
import { useAuth } from "@clerk/clerk-expo";
import { useRouter } from "expo-router";
import { COLORS } from "../../constants/colors";
import { Ionicons } from "@expo/vector-icons";
import { useUserSettings } from "../../hooks/useUserSettings";
import { useTransactions } from "../../hooks/useTransactions";
import SafeScreen from "../../components/SafeScreen";
import { TransactionItem } from "../../components/TransactionItem";
import { styles } from "../../assets/styles/home.styles";
import { LinearGradient } from 'expo-linear-gradient';
import { VALID_CURRENCIES, getCurrencySymbol } from '../../constants/currencies';
import Slider from '@react-native-community/slider';
import { useAccount } from "../../hooks/useAccount";

const { width: screenWidth } = Dimensions.get('window');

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

export default function HistoryPage() {
  const router = useRouter();
  const { user } = useUser();
  const { getToken } = useAuth();
  const userId = user?.id;
  const { account, fetchAccount } = useAccount(getToken, userId, user?.emailAddresses?.[0]?.emailAddress);
  const { settingsHistory, fetchSettingsHistory, fetchSettingsByTag, deleteUserSettings, deleteSettingsByTag } = useUserSettings(userId);
  const { fetchTransactionsByTag, fetchSummaryByTag } = useTransactions(userId);
  const [selectedPeriod, setSelectedPeriod] = useState(null);
  const [periodTransactions, setPeriodTransactions] = useState([]);
  const [periodSummary, setPeriodSummary] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  // Transactions expansion state
  const [transactionsExpanded, setTransactionsExpanded] = useState(false);

  // Load account and settings history on component mount
  useEffect(() => {
    if (userId) {
      fetchAccount();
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

  // Handle delete budget period
  const handleDeletePeriod = async (period) => {
    Alert.alert(
      "Delete Budget Period",
      "Are you sure you want to delete this budget period? This action cannot be undone",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              // Usa la función deleteSettingsByTag y pásale el settings_tag
              await deleteSettingsByTag(period.settings_tag);

              // Recarga el historial
              await loadSettingsHistory();

              // Si el periodo eliminado estaba seleccionado, limpia la selección
              if (selectedPeriod?.settings_tag === period.settings_tag) {
                setSelectedPeriod(null);
                setPeriodTransactions([]);
                setPeriodSummary(null);
              }

            } catch (error) {
              console.error("Error deleting period:", error);
              Alert.alert("Error", "Failed to delete budget period");
            }
          }
        }
      ]
    );
  };


  // Simple toggle function for transactions expansion
  const toggleTransactionsExpansion = () => {
    setTransactionsExpanded(!transactionsExpanded);
  };

  // Date formatting function - same logic as utils.js
  const formatDateForHistory = (dateString) => {
    if (!dateString) return "";

    // Extract date string (same logic as GraphCard)
    const extractDateString = (dateStr) => {
      if (!dateStr) return null;
      if (dateStr.includes(" ")) return dateStr.split(" ")[0];
      if (dateStr.includes("T")) return dateStr.split("T")[0];
      return dateStr;
    };

    // Parse date without timezone issues
    const parseDateWithoutTimezone = (dateStr) => {
      return new Date(dateStr + "T00:00:00");
    };

    try {
      const dateOnly = extractDateString(dateString);
      if (!dateOnly) return "";

      // Create local date without timezone (same logic as GraphCard)
      const date = parseDateWithoutTimezone(dateOnly);

      // Validate date
      if (isNaN(date.getTime())) return "";

      // Format: "15 December, 2024" (same as rest of app)
      const monthName = date.toLocaleString("en-US", { month: "long" });
      const day = date.getDate();
      const year = date.getFullYear();

      return `${day} ${monthName}, ${year}`;
    } catch (error) {
      console.warn("Error formatting date:", dateString, error);
      return "";
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };


  const renderPeriodCard = (period, index) => {
    const isSelected = selectedPeriod?.settings_tag === period.settings_tag;
    
    // Safely calculate end date
    let endDateString = "";
    try {
      if (period.start_date && period.period_days) {
        let startDateStr = period.start_date;
        if (typeof startDateStr === 'string') {
          if (startDateStr.includes("T")) {
            startDateStr = startDateStr.split("T")[0];
          }
          if (startDateStr.includes(" ")) {
            startDateStr = startDateStr.split(" ")[0];
          }
        }
        
        const startDate = new Date(startDateStr + "T00:00:00");
        
        if (!isNaN(startDate.getTime())) {
          const endDate = new Date(startDate);
          endDate.setDate(startDate.getDate() + period.period_days);
          
          if (!isNaN(endDate.getTime())) {
            endDateString = endDate.toISOString().split('T')[0];
          }
        }
      }
    } catch (error) {
      console.warn("Error calculating end date for period:", period.settings_tag, error);
    }

    // Light green for unselected cards, dark green for selected
    const gradientColors = isSelected 
      ? ['#2E7D32', '#4CAF50', '#66BB6A'] 
      : ['#C8E6C9', '#A5D6A7', '#81C784']; // Light green gradient
    
    return (
      <TouchableOpacity
        key={period.settings_tag}
        style={{
          width: screenWidth * 0.75,
          height: 180,
          marginRight: 16,
          marginLeft: index === 0 ? 20 : 0,
          borderRadius: 24,
          overflow: 'hidden',
        }}
        onPress={() => {
          setSelectedPeriod(period);
          loadPeriodData(period.settings_tag);
        }}
        activeOpacity={0.9}
      >
        <LinearGradient
          colors={gradientColors}
          style={{
            flex: 1,
            padding: 20,
            position: 'relative',
          }}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Decorative circles */}
          <View style={{
            position: 'absolute',
            top: -20,
            right: -20,
            width: 80,
            height: 80,
            borderRadius: 40,
            backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.1)' : 'rgba(46, 125, 50, 0.1)',
          }} />
          <View style={{
            position: 'absolute',
            bottom: -30,
            left: -30,
            width: 100,
            height: 100,
            borderRadius: 50,
            backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.05)' : 'rgba(46, 125, 50, 0.05)',
          }} />

          {/* Header with badge and delete */}
          <View style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 16,
          }}>
            <View style={{ flex: 1 }}>
              {period.is_active && (
                <View style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.25)',
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 20,
                  alignSelf: 'flex-start',
                  borderWidth: 1,
                  borderColor: 'rgba(255, 255, 255, 0.3)',
                }}>
                  <Text style={{
                    color: isSelected ? '#fff' : '#2E7D32',
                    fontSize: 12,
                    fontWeight: '600',
                    textShadowColor: isSelected ? 'rgba(0, 0, 0, 0.3)' : 'transparent',
                    textShadowOffset: { width: 0, height: 1 },
                    textShadowRadius: 2,
                  }}>
                    ✨ Active
                  </Text>
                </View>
              )}
            </View>
            {/* Delete button */}
            <TouchableOpacity
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.2)' : 'rgba(46, 125, 50, 0.15)',
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1,
                borderColor: isSelected ? 'rgba(255, 255, 255, 0.3)' : 'rgba(46, 125, 50, 0.3)',
              }}
              onPress={(e) => {
                e.stopPropagation();
                handleDeletePeriod(period);
              }}
            >
              <Ionicons name="trash-outline" size={16} color={isSelected ? "#fff" : "#2E7D32"} />
            </TouchableOpacity>
          </View>

          {/* Amount with currency icon */}
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 12,
          }}>
            <View style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.2)' : 'rgba(46, 125, 50, 0.15)',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 12,
              borderWidth: 1,
              borderColor: isSelected ? 'rgba(255, 255, 255, 0.3)' : 'rgba(46, 125, 50, 0.3)',
            }}>
              <Ionicons name="wallet-outline" size={20} color={isSelected ? "#fff" : "#2E7D32"} />
            </View>
            <Text style={{
              fontSize: 24,
              fontWeight: 'bold',
              color: isSelected ? '#fff' : '#2E7D32',
              textShadowColor: isSelected ? 'rgba(0, 0, 0, 0.3)' : 'transparent',
              textShadowOffset: { width: 0, height: 1 },
              textShadowRadius: 3,
            }}>
              {period.total_amount}{getCurrencySymbol(account?.currency || 'EUR')}
            </Text>
          </View>

          {/* Date range with icon */}
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 8,
          }}>
            <Ionicons name="calendar-outline" size={14} color={isSelected ? "rgba(255, 255, 255, 0.8)" : "rgba(46, 125, 50, 0.8)"} style={{ marginRight: 8 }} />
            <Text style={{
              fontSize: 13,
              color: isSelected ? 'rgba(255, 255, 255, 0.9)' : 'rgba(46, 125, 50, 0.9)',
              textShadowColor: isSelected ? 'rgba(0, 0, 0, 0.2)' : 'transparent',
              textShadowOffset: { width: 0, height: 1 },
              textShadowRadius: 2,
            }}>
              {formatDateForHistory(period.start_date)}{endDateString ? ` - ${formatDateForHistory(endDateString)}` : ''}
            </Text>
          </View>

          {/* Duration with icon */}
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
          }}>
            <Ionicons name="time-outline" size={14} color={isSelected ? "rgba(255, 255, 255, 0.8)" : "rgba(46, 125, 50, 0.8)"} style={{ marginRight: 8 }} />
            <Text style={{
              fontSize: 12,
              color: isSelected ? 'rgba(255, 255, 255, 0.8)' : 'rgba(46, 125, 50, 0.8)',
              textShadowColor: isSelected ? 'rgba(0, 0, 0, 0.2)' : 'transparent',
              textShadowOffset: { width: 0, height: 1 },
              textShadowRadius: 2,
            }}>
              {period.period_days} days duration
            </Text>
          </View>

          {/* Selection indicator */}
          {isSelected && (
            <View style={{
              position: 'absolute',
              top: 16,
              left: 16,
              width: 24,
              height: 24,
              borderRadius: 12,
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.25,
              shadowRadius: 4,
              elevation: 5,
            }}>
              <Ionicons name="checkmark" size={14} color="#2E7D32" />
            </View>
          )}
        </LinearGradient>

        {/* Card shadow effect */}
        <View style={{
          position: 'absolute',
          bottom: -4,
          left: 4,
          right: 4,
          height: 8,
          backgroundColor: isSelected ? '#2E7D32' : '#A5D6A7',
          borderRadius: 24,
          opacity: 0.3,
          zIndex: -1,
        }} />
      </TouchableOpacity>
    );
  };

  return (
    <View style={{ flex: 1 }}>

      {/* Header Fixed at Top */}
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
              <Ionicons name="library-outline" size={14} color="#4CAF50" />
            </View>
            
            {/* Title text */}
            <Text style={{
              fontSize: 18,
              fontWeight: '700',
              color: '#2c3e50',
              letterSpacing: 0.3,
            }}>
              Budget 
              <Text style={{
                color: '#4CAF50',
                fontWeight: '800',
              }}> History</Text>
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

      <ScrollView
        style={[styles.container, { paddingTop: 95 }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.historyContent}>
          {/* Period Selection */}
          <View style={styles.section}>
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 20,
              paddingHorizontal: 4,
            }}>
              {/* Decorative line */}
              <View style={{
                width: 4,
                height: 28,
                borderRadius: 2,
                marginRight: 12,
              }}>
                <LinearGradient
                  colors={['#4CAF50', '#2E7D32']}
                  style={{
                    flex: 1,
                    borderRadius: 2,
                  }}
                />
              </View>
              
              {/* Title with icon */}
              <View style={{
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
              }}>
                <View style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: 'rgba(76, 175, 80, 0.1)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 10,
                }}>
                  <Ionicons name="albums-outline" size={18} color="#4CAF50" />
                </View>
                
                <Text style={{
                  fontSize: 22,
                  fontWeight: '700',
                  color: '#2c3e50',
                  letterSpacing: 0.5,
                }}>
                  Budget 
                  <Text style={{
                    color: '#4CAF50',
                    fontWeight: '800',
                  }}> Periods</Text>
                </Text>
              </View>
              
              {/* Counter badge */}
              {settingsHistory.length > 0 && (
                <View style={{
                  backgroundColor: '#4CAF50',
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 15,
                  shadowColor: '#4CAF50',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.3,
                  shadowRadius: 4,
                  elevation: 3,
                }}>
                  <Text style={{
                    color: '#fff',
                    fontSize: 12,
                    fontWeight: '600',
                  }}>
                    {settingsHistory.length}
                  </Text>
                </View>
              )}
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.periodsContainer}>
                {settingsHistory.map((period, index) => renderPeriodCard(period, index))}
              </View>
            </ScrollView>
          </View>

          {/* Selected Period Details */}
          {selectedPeriod && (
            <View style={styles.section}>
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 20,
                paddingHorizontal: 4,
              }}>
                {/* Decorative line */}
                <View style={{
                  width: 4,
                  height: 28,
                  borderRadius: 2,
                  marginRight: 12,
                }}>
                  <LinearGradient
                    colors={['#4CAF50', '#2E7D32']}
                    style={{
                      flex: 1,
                      borderRadius: 2,
                    }}
                  />
                </View>
                
                {/* Title with icon */}
                <View style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                }}>
                  <View style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: 'rgba(76, 175, 80, 0.1)',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 10,
                  }}>
                    <Ionicons name="analytics-outline" size={18} color="#4CAF50" />
                  </View>
                  
                  <Text style={{
                    fontSize: 22,
                    fontWeight: '700',
                    color: '#2c3e50',
                    letterSpacing: 0.5,
                  }}>
                    Period 
                    <Text style={{
                      color: '#4CAF50',
                      fontWeight: '800',
                    }}> Details</Text>
                  </Text>
                </View>
              </View>
              
              {/* Summary Card */}
              {periodSummary && (
                  <View style={{
                    backgroundColor: '#fff',
                    borderRadius: 20,
                    padding: 20,
                    marginBottom: 20,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.1,
                    shadowRadius: 8,
                    elevation: 5,
                    borderWidth: 1,
                    borderColor: 'rgba(76, 175, 80, 0.1)',
                    overflow: 'hidden',
                    position: 'relative',
                  }}>
                  {/* Budget Row */}
                  <View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: 'rgba(76, 175, 80, 0.1)',
                  }}>
                    <View style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                    }}>
                      <View style={{
                        width: 32,
                        height: 32,
                        borderRadius: 16,
                        backgroundColor: 'rgba(76, 175, 80, 0.1)',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: 12,
                      }}>
                        <Ionicons name="wallet-outline" size={16} color="#4CAF50" />
                      </View>
                      <Text style={{
                        fontSize: 16,
                        fontWeight: '600',
                        color: '#2c3e50',
                      }}>Budget</Text>
                    </View>
                    <Text style={{
                      fontSize: 18,
                      fontWeight: 'bold',
                      color: '#4CAF50',
                    }}>
                      {selectedPeriod.total_amount}{getCurrencySymbol(account?.currency || 'EUR')}
                    </Text>
                  </View>
                  {/* Spent Row */}
                  <View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: 'rgba(76, 175, 80, 0.1)',
                  }}>
                    <View style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                    }}>
                      <View style={{
                        width: 32,
                        height: 32,
                        borderRadius: 16,
                        backgroundColor: 'rgba(244, 67, 54, 0.1)',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: 12,
                      }}>
                        <Ionicons name="trending-down-outline" size={16} color="#f44336" />
                      </View>
                      <Text style={{
                        fontSize: 16,
                        fontWeight: '600',
                        color: '#2c3e50',
                      }}>Spent</Text>
                    </View>
                    <Text style={{
                      fontSize: 18,
                      fontWeight: 'bold',
                      color: '#f44336',
                    }}>
                      {Math.abs(periodSummary.expenses || 0)}{getCurrencySymbol(account?.currency || 'EUR')}
                    </Text>
                  </View>
                  {/* Remaining Row */}
                  <View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingTop: 12,
                  }}>
                    <View style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                    }}>
                      <View style={{
                        width: 32,
                        height: 32,
                        borderRadius: 16,
                        backgroundColor: (selectedPeriod.total_amount - Math.abs(periodSummary.expenses || 0) >= 0) ? 'rgba(76, 175, 80, 0.1)' : 'rgba(255, 152, 0, 0.1)',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: 12,
                      }}>
                        <Ionicons 
                          name={(selectedPeriod.total_amount - Math.abs(periodSummary.expenses || 0) >= 0) ? "trending-up-outline" : "warning-outline"} 
                          size={16} 
                          color={(selectedPeriod.total_amount - Math.abs(periodSummary.expenses || 0) >= 0) ? "#4CAF50" : "#ff9800"} 
                        />
                      </View>
                      <Text style={{
                        fontSize: 16,
                        fontWeight: '600',
                        color: '#2c3e50',
                      }}>Remaining</Text>
                    </View>
                    <Text style={{
                      fontSize: 18,
                      fontWeight: 'bold',
                      color: (selectedPeriod.total_amount - Math.abs(periodSummary.expenses || 0) >= 0) ? '#4CAF50' : '#ff9800',
                    }}>
                      {selectedPeriod.total_amount - Math.abs(periodSummary.expenses || 0) >= 0 
                        ? `${selectedPeriod.total_amount - Math.abs(periodSummary.expenses || 0)}${getCurrencySymbol(account?.currency || 'EUR')}`
                        : `-${Math.abs(periodSummary.expenses || 0) - selectedPeriod.total_amount}${getCurrencySymbol(account?.currency || 'EUR')}`
                      }
                    </Text>
                  </View>
                  
                  {/* Progress indicator */}
                  <View style={{
                    marginTop: 16,
                    paddingTop: 16,
                    borderTopWidth: 1,
                    borderTopColor: 'rgba(76, 175, 80, 0.1)',
                  }}>
                    <Text style={{
                      fontSize: 12,
                      color: '#757575',
                      marginBottom: 8,
                      textAlign: 'center',
                    }}>
                      Budget Usage: {Math.min(100, Math.abs((periodSummary.expenses || 0) / selectedPeriod.total_amount) * 100).toFixed(1)}%
                    </Text>
                    <View style={{
                      height: 6,
                      backgroundColor: 'rgba(76, 175, 80, 0.2)',
                      borderRadius: 3,
                      overflow: 'hidden',
                    }}>
                      <View style={{
                        height: 6,
                        width: `${Math.min(100, Math.abs((periodSummary.expenses || 0) / selectedPeriod.total_amount) * 100)}%`,
                        borderRadius: 3,
                      }}>
                        <LinearGradient
                          colors={
                            Math.abs(periodSummary.expenses || 0) / selectedPeriod.total_amount > 1 
                              ? ['#ff5722', '#f44336'] 
                              : ['#4CAF50', '#2E7D32']
                          }
                          style={{
                            flex: 1,
                            borderRadius: 3,
                          }}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 0 }}
                        />
                      </View>
                    </View>
                  </View>
                </View>
              )}
            </View>
          )}
        </View>
        {/* Imagen decorativa al fondo */}
        <View style={{ alignItems: 'center', marginTop: -34, marginBottom: 24 }}>
          <Image
            source={require('../../assets/images/bird_running.png')}
            style={{ width: 190, height: 100, resizeMode: 'contain', opacity: 1 }}
          />
        </View>
      </ScrollView>
    </View>
  );
}
