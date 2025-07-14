import { useSignIn, useOAuth } from "@clerk/clerk-expo";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
} from "react-native";
import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { Ionicons } from "@expo/vector-icons";
import * as WebBrowser from "expo-web-browser";
import TermsModal from "../../components/TermsModal";
import PrivacyModal from "../../components/PrivacyModal";

import { styles } from "../../assets/styles/auth.styles";
import { COLORS } from "../../constants/colors";

WebBrowser.maybeCompleteAuthSession();

export default function SignInScreen() {
  const { signIn, setActive, isLoaded } = useSignIn();
  const { startOAuthFlow } = useOAuth({ strategy: "oauth_google" });
  const router = useRouter();

  const [emailAddress, setEmailAddress] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [termsModalVisible, setTermsModalVisible] = useState(false);
  const [privacyModalVisible, setPrivacyModalVisible] = useState(false);

  const signInWithGoogle = async () => {
    try {
      const { createdSessionId } = await startOAuthFlow();
      if (createdSessionId) {
        await setActive({ session: createdSessionId });
        router.replace("/");
      }
    } catch (err) {
      console.error("OAuth error", JSON.stringify(err, null, 2));
      setError("Google sign-in failed. Please try again.");
    }
  };

  const onSignInPress = async () => {
    if (!isLoaded) return;

    try {
      const signInAttempt = await signIn.create({
        identifier: emailAddress,
        password,
      });

      if (signInAttempt.status === "complete") {
        await setActive({ session: signInAttempt.createdSessionId });
        router.replace("/");
      } else {
        console.error(JSON.stringify(signInAttempt, null, 2));
      }
    } catch (err) {
      if (err.errors?.[0]?.code === "form_password_incorrect") {
        setError("Password is incorrect. Please try again.");
      } else {
        setError("An error occurred. Please try again.");
      }
    }
  };

  return (
    <KeyboardAwareScrollView
      style={styles.keyboardScrollContainer}
      contentContainerStyle={styles.keyboardScrollContent}
      enableOnAndroid
      enableAutomaticScroll
      extraScrollHeight={100}
    >
      <View style={styles.container}>
        <Image
          source={require("../../assets/images/login.png")}
          style={styles.illustration}
        />

        <View style={{ alignItems: 'center', marginBottom: 16 }}>
          <View style={{ alignItems: 'center', width: '100%' }}>
            <Text
              style={[ 
                styles.title,
                {
                  color: '#256029',
                  fontSize: 34,
                  fontWeight: 'bold',
                  textAlign: 'center',
                  letterSpacing: 1,
                  fontFamily: 'sans-serif',
                  textShadowColor: 'rgba(0,0,0,0.08)',
                  textShadowOffset: { width: 0, height: 3 },
                  textShadowRadius: 8,
                  marginBottom: 0,
                },
              ]}
            >
              Back to the Nest
            </Text>
            <MaskedView
              style={{ height: 5, width: 170, marginTop: 8, borderRadius: 3, alignSelf: 'center' }}
              maskElement={
                <View style={{ backgroundColor: 'black', height: 5, width: 170, borderRadius: 3 }} />
              }
            >
              <LinearGradient
                colors={['#256029', '#43cea2', '#a8e063']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{ height: 5, width: 170, borderRadius: 3 }}
              />
            </MaskedView>
            <Text style={{ color: '#256029', fontSize: 15, textAlign: 'center', marginTop: 6, opacity: 0.7, fontStyle: 'italic', fontWeight: '500' }}>
              Nestled in financial comfort
            </Text>
          </View>
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={20} color={COLORS.expense} />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={() => setError("")}>
              <Ionicons name="close" size={20} color={COLORS.textLight} />
            </TouchableOpacity>
          </View>
        ) : null}

        <TextInput
          style={[styles.input, error && styles.errorInput]}
          autoCapitalize="none"
          value={emailAddress}
          placeholderTextColor="#AAAAAA"
          placeholder="Enter email"
          onChangeText={(email) => setEmailAddress(email)}
        />

        <TextInput
          style={[styles.input, error && styles.errorInput]}
          value={password}
          placeholderTextColor="#AAAAAA"
          placeholder="Enter password"
          secureTextEntry
          onChangeText={(password) => setPassword(password)}
        />

        <LinearGradient
          colors={['#256029', '#43cea2', '#a8e063']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.button, { padding: 0 }]}
        >
          <TouchableOpacity
            style={{
              width: '100%',
              alignItems: 'center',
              // fallback a 12 si styles.googleButton no tiene paddingVertical
            }}
            onPress={onSignInPress}
            activeOpacity={0.85}
          >
            <Text style={[styles.buttonText, { color: '#fff', fontWeight: 'bold', letterSpacing: 1 }]}>Sign In</Text>
          </TouchableOpacity>
        </LinearGradient>

        {/* OR Divider */}
        <Text style={styles.dividerText} marginTop={-2}>OR</Text>

        {/* Botón Google estilo clásico */}
        <TouchableOpacity
          style={styles.googleButton}
          onPress={signInWithGoogle}
          activeOpacity={0.8}
        >
          <Image
            source={require("../../assets/images/icono_google.png")}
            style={styles.googleIcon}
          />
          <Text style={styles.googleButtonText}>Sign in with Google</Text>
        </TouchableOpacity>

        {/* Terms disclaimer for Google signin */}
        <View style={styles.googleTermsContainer}>
          <Text style={styles.googleTermsText}>By continuing, you agree to our </Text>
          <TouchableOpacity onPress={() => setTermsModalVisible(true)}>
            <Text style={styles.termsLink}>Terms</Text>
          </TouchableOpacity>
          <Text style={styles.googleTermsText}> and </Text>
          <TouchableOpacity onPress={() => setPrivacyModalVisible(true)}>
            <Text style={styles.termsLink}>Privacy Policy</Text>
          </TouchableOpacity>
          <Text style={styles.googleTermsText}>.</Text>
        </View>


        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>Don&apos;t have an account?</Text>
          <Link href="/auth/sign-up" asChild>
            <TouchableOpacity>
              <Text style={styles.linkText}>Sign Up</Text>
            </TouchableOpacity>
          </Link>
        </View>

        <View style={styles.footerContainer} marginTop={10}>
          <Text style={styles.footerText}>Forgot your password?</Text>
          <Link href="/auth/forgot-password" asChild>
            <TouchableOpacity>
              <Text style={styles.linkText}>Reset Password</Text>
            </TouchableOpacity>
          </Link>
        </View>

      </View>

      {/* Terms and Privacy Modals */}
      <TermsModal
        visible={termsModalVisible}
        onClose={() => setTermsModalVisible(false)}
      />

      <PrivacyModal
        visible={privacyModalVisible}
        onClose={() => setPrivacyModalVisible(false)}
      />
    </KeyboardAwareScrollView>
  );
}