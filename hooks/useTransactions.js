import { API_URL } from "../constants/api";
import { useCallback, useState } from "react"
import { Alert } from "react-native";

export const useTransactions = (userId) => {
    const [transactions, setTransactions] = useState([]);
    const [summary, setSummary] = useState({
        balance: 0,
        income: 0,
        expenses: 0,
    });
    const [isLoading, setIsLoading] = useState(true);
    const [transactionHistory, setTransactionHistory] = useState([]);

    const fetchTransactions = useCallback(async () => {
        try {
            const response = await fetch(`${API_URL}/transactions/${userId}`);
            if (response.ok) {
                const data = await response.json();
                setTransactions(Array.isArray(data) ? data : []);
            } else {
                console.warn("Failed to fetch transactions");
                setTransactions([]);
            }
        } catch (error) {
            console.error("Error fetching transactions:", error);
            setTransactions([]);
        }
    }, [userId] );

    const fetchTransactionsByTag = useCallback(async (settingsTag) => {
        if (!userId || !settingsTag) return [];
        
        try {
            const response = await fetch(`${API_URL}/transactions/tag/${settingsTag}`);
            if (response.ok) {
                const data = await response.json();
                return Array.isArray(data) ? data : [];
            } else {
                console.warn("Failed to fetch transactions by tag");
                return [];
            }
        } catch (error) {
            console.error("Error fetching transactions by tag:", error);
            Alert.alert("Error", error.message);
            return [];
        }
    }, [userId]);

    const fetchSummary = useCallback(async () => {
        try {
            const response = await fetch(`${API_URL}/transactions/summary/${userId}`);
            const data = await response.json();
            setSummary(data);
        } catch (error) {
            console.error("Error fetching summary:", error);
        }
    }, [userId] );

    const fetchSummaryByTag = useCallback(async (settingsTag) => {
        if (!userId || !settingsTag) return null;
        
        try {
            const response = await fetch(`${API_URL}/transactions/summary/tag/${settingsTag}`);
            if (response.ok) {
                const data = await response.json();
                return data;
            } else {
                console.warn("Failed to fetch summary by tag");
                return null;
            }
        } catch (error) {
            console.error("Error fetching summary by tag:", error);
            Alert.alert("Error", error.message);
            return null;
        }
    }, [userId]);

    const loadData = useCallback(async () => {
        if(!userId) return 
        
        setIsLoading(true);
        try {
            await Promise.all([fetchTransactions(), fetchSummary()]);
        } catch (error) {
            console.error("Error loading data:", error);
        } finally {
            setIsLoading(false);
        }
    }, [fetchTransactions, fetchSummary, userId] );

    const deleteTransaction = async (id) => {
        try {
            const response = await fetch(`${API_URL}/transactions/${id}`, { method: "DELETE" });
            if(!response.ok) throw new Error("Failed to delete transaction");

            await loadData();
            Alert.alert("Success", "Transaction deleted successfully");
        } catch (error) {
            console.error("Error deleting transaction:", error);
            Alert.alert("Error", error.message);
        }
    };

    
    const deleteAllTransactions = async () => {
        try {
            const response = await fetch(`${API_URL}/transactions/user/${userId}`, {
                method: "DELETE",
            });
            if (!response.ok) throw new Error("Failed to delete all transactions");

            await loadData();
        } catch (error) {
            console.error("Error deleting all transactions:", error);
            Alert.alert("Error", error.message);
        }
    };

    return { 
        transactions, 
        summary, 
        isLoading, 
        loadData, 
        deleteTransaction, 
        deleteAllTransactions,
        fetchTransactionsByTag,
        fetchSummaryByTag,
        transactionHistory
    };
};
