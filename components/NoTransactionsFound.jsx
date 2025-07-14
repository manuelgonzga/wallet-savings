import { Ionicons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View, Alert } from "react-native"
import { styles } from "../assets/styles/home.styles";
import { COLORS } from "../constants/colors";
import { useRouter } from "expo-router";
import { Image } from "react-native";

const NoTransactionsFound = ({ budgetExpired = false }) => {
    const router = useRouter();

    const handleAddTransaction = () => {
        if (budgetExpired) {
            Alert.alert(
                'Budget Period Expired',
                'Your current budget period has ended. Would you like to set up a new budget period?',
                [
                    { text: 'Not Now', style: 'cancel' },
                    {
                        text: 'New Budget',
                        style: 'default',
                        onPress: () => router.push('/start'),
                    },
                ]
            );
            return;
        }
        
        router.push("/create");
    };

    return(
        <View style={styles.emptyState}>
            {budgetExpired ? (
                <Ionicons
                    name="time-outline"
                    size={60}
                    color={COLORS.textLight}
                    style={styles.emptyStateIcon}
                />
            ) : (
                <>
                    {/* Cambia el icono por una imagen personalizada */}
                    <Image
                        source={require('../assets/images/bird_running.png')}
                        style={[styles.emptyStateIcon, { width: 400, height: 120, resizeMode: 'contain', marginBottom: -15, marginTop: -24 }]}
                    />
                </>
            )}
            <Text style={styles.emptyStateTitle}>
                {budgetExpired ? "Budget period has ended" : "No transactions yet"}
            </Text>
            <Text style={styles.emptyStateText}>
                {budgetExpired 
                    ? "Your current budget period has expired. Set up a new budget to continue tracking your expenses."
                    : "Start tracking your finances by adding your first transaction. Every journey begins with a single step!"
                }
            </Text>
            <TouchableOpacity 
                style={[
                    styles.emptyStateButton,
                    budgetExpired && { backgroundColor: '#888' }
                ]} 
                onPress={handleAddTransaction}
                disabled={budgetExpired}
            >
                <Ionicons 
                    name={budgetExpired ? "time-outline" : "add-circle"} 
                    size={18} 
                    color={COLORS.white}
                />
                <Text style={styles.emptyStateButtonText}>
                    {budgetExpired ? "New Budget" : "Add Transaction"}
                </Text>
            </TouchableOpacity>
        </View>
    )
}

export default NoTransactionsFound