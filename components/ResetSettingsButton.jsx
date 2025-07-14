import { Alert, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { styles } from '../assets/styles/home.styles';
import { useRouter } from 'expo-router';

export const ResetSettingsButton = () => {
  const router = useRouter();

  const handleNewPeriod = () => {
    Alert.alert(
      'New Budget Period',
      'Ready to start fresh? We’ll save your current budget, but you won’t be able to open or change it again.',      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Create New Period',
          style: 'default',
          onPress: handleConfirmedNewPeriod,
        },
      ],
      { cancelable: true }
    );
  };

  const handleConfirmedNewPeriod = () => {
    // Navigate directly to start page to enter new budget data
    router.push('/start');
  };

  return (
    <TouchableOpacity style={styles.logoutButton} onPress={handleNewPeriod}>
      <Ionicons name="add-circle-outline" size={22} color={COLORS.text} />
    </TouchableOpacity>
  );
};
