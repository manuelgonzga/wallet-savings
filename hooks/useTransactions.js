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

    const fetchSummary = useCallback(async () => {
        try {
            const response = await fetch(`${API_URL}/transactions/summary/${userId}`);
            const data = await response.json();
            setSummary(data);
        } catch (error) {
            console.error("Error fetching summary:", error);
        }
    }, [userId] );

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
        deleteAllTransactions 
    };
};
