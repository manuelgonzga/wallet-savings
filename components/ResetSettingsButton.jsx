import { Alert, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { styles } from '../assets/styles/home.styles';
import { useRouter } from 'expo-router';
import { useUser } from '@clerk/clerk-expo';
import { useUserSettings } from '../hooks/useUserSettings';
import { useTransactions } from '../hooks/useTransactions';

export const ResetSettingsButton = () => {
  const router = useRouter();
  const { user } = useUser();
  const { deleteSettings } = useUserSettings(user.id);
  const { deleteAllTransactions } = useTransactions(user.id);

  const handleReset = () => {
    Alert.alert(
      'Reset Data',
      'Are you sure you want to delete your spending limit AND all transactions?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: handleConfirmedReset,
        },
      ],
      { cancelable: true }
    );
  };

  const handleConfirmedReset = async () => {
    console.log('Reset CONFIRMED!');
    await deleteSettings();
    console.log('Settings deleted!');
    await deleteAllTransactions();
    console.log('All transactions deleted!');

    router.replace('/');
  };

  return (
    <TouchableOpacity style={styles.logoutButton} onPress={handleReset}>
      <Ionicons name="reload-outline" size={22} color={COLORS.text} />
    </TouchableOpacity>
  );
};
