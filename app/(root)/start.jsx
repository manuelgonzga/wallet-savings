import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Alert,
    KeyboardAvoidingView,
    ScrollView,
    TouchableWithoutFeedback,
    Keyboard,
    Platform,
    ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useUser } from "@clerk/clerk-expo";
import { useTransactions } from "../../hooks/useTransactions";
import { useUserSettings } from "../../hooks/useUserSettings";
import { styles } from "../../assets/styles/create.styles"; // Usamos estilos de create para parecido
import { COLORS } from "../../constants/colors";
import { Ionicons } from "@expo/vector-icons";

export default function StartPage() {
    const router = useRouter();
    const { user } = useUser();
    const { deleteAllTransactions } = useTransactions(user.id);
    const { settings, saveSettings } = useUserSettings(user.id);

    const [totalAmount, setTotalAmount] = useState("");
    const [periodDays, setPeriodDays] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        setTotalAmount(settings.total_amount?.toString() || "");
        setPeriodDays(settings.period_days?.toString() || "");
    }, [settings]);

    const performReset = async (total, days) => {
        setIsLoading(true);
        try {
            await deleteAllTransactions();

            const today = new Date().toISOString().split("T")[0];
            await saveSettings(total, days, today);

            router.push("/");
        } catch (error) {
            Alert.alert("Error", "An error occurred while updating settings.");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleStart = () => {
        // Normalizamos totalAmount reemplazando ',' por '.'
        const normalizedTotalAmount = totalAmount.replace(",", ".");

        const total = parseFloat(normalizedTotalAmount);
        const days = parseInt(periodDays);

        if (isNaN(total) || total <= 0) {
            Alert.alert("Error", "Please enter a valid total amount greater than 0.");
            return;
        }

        if (total >= 1000000) {
            Alert.alert("Error", "Total amount cannot be more than 999,999.99.");
            return;
        }

        if (isNaN(days) || days <= 0) {
            Alert.alert("Error", "Please enter a valid number of days greater than 0.");
            return;
        }

        if (days >= 1000000) {
            Alert.alert("Error", "Number of days cannot be more than 999,999.");
            return;
        }

        Alert.alert(
            "Confirm",
            "This will delete all your transactions and reset your settings. Continue?",
            [
                { text: "Cancel", style: "cancel" },
                { text: "OK", onPress: () => performReset(total, days) },
            ],
            { cancelable: true }
        );
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1, backgroundColor: COLORS.background }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
                    <View style={styles.container}>
                        {/* HEADER */}
                        <View style={styles.header}>
                            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                                <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                            </TouchableOpacity>
                            <Text style={styles.headerTitle}>Set Spending Limit</Text>
                            <TouchableOpacity
                                style={[styles.saveButtonContainer, isLoading && styles.saveButtonDisabled]}
                                onPress={handleStart}
                                disabled={isLoading}
                            >
                                <Text style={styles.saveButton}>{isLoading ? "Starting..." : "Start"}</Text>
                            </TouchableOpacity>
                        </View>

                        {/* FORM */}
                        <View style={styles.card}>
                            {/* TOTAL AMOUNT */}
                            <Text style={styles.sectionTitle}>Total Amount</Text>
                            <View style={styles.inputContainer}>
                                <Ionicons
                                    name="cash-outline"
                                    size={22}
                                    color={COLORS.textLight}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter total amount"
                                    placeholderTextColor={COLORS.textLight}
                                    keyboardType="decimal-pad"
                                    onChangeText={setTotalAmount}
                                />
                            </View>

                            {/* PERIOD DAYS */}
                            <Text style={styles.sectionTitle}>Number of Days</Text>
                            <View style={styles.inputContainer}>
                                <Ionicons
                                    name="calendar-outline"
                                    size={22}
                                    color={COLORS.textLight}
                                    style={styles.inputIcon}
                                />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter number of days"
                                    placeholderTextColor={COLORS.textLight}
                                    keyboardType="numeric"
                                    onChangeText={setPeriodDays}
                                />
                            </View>
                        </View>

                        {isLoading && (
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator size="large" color={COLORS.primary} />
                            </View>
                        )}
                    </View>
                </ScrollView>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
    );
}
