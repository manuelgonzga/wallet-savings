import { useUser } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import { Image, Text, View } from 'react-native';
import { BalanceCard } from './BalanceCard';
import { styles } from '../assets/styles/home.styles';
import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function PageClean({ summary, settings, transactions, username: propUsername, currency = "USD" }) {
  const { user } = useUser();
  const router = useRouter();

  // Use the username passed as prop, fallback to email-based username, or 'User'
  const username = propUsername || 
    (user?.emailAddresses?.[0]?.emailAddress
      ? String(user.emailAddresses[0].emailAddress.split('@')[0].split('.')[0].replace(/\d+$/, ''))
      : 'User');

  console.log("PageClean - Username resolution:", {
    propUsername,
    finalUsername: username,
    userEmail: user?.emailAddresses?.[0]?.emailAddress
  });

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* HEADER */}
        <View style={[styles.header, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 20 }]}>
          
          {/* LEFT */}
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Image
              source={require('../assets/images/icon.png')}
              style={[styles.headerLogo, { width: 40, height: 40, marginRight: 12 }]}
              resizeMode="contain"
            />
            <View>
              <Text style={[styles.welcomeText, { fontSize: 14, color: '#888' }]}>Welcome Back 👋</Text>
              <Text style={[styles.usernameText, { fontSize: 18, fontWeight: 'bold' }]}>{username}</Text>
            </View>
          </View>

          {/* RIGHT */}
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity
              style={{ marginHorizontal: 8 }}
              onPress={() => router.push('/settings')}
            >
              <Ionicons name="settings-outline" size={24} color="#333" />
            </TouchableOpacity>
          </View>

        </View>

        {/* BALANCE CARD */}
        <BalanceCard summary={summary} settings={settings} transactions={transactions} currency={currency} />

        {/* Aquí NO se muestran transacciones ni ResetSettingsButton */}
      </View>
    </View>
  );
}
