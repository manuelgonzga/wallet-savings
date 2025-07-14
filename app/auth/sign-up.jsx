import { useState, useEffect } from 'react';
import { Text, TextInput, TouchableOpacity, View, Image, Alert } from 'react-native';
import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import { useSignUp, useOAuth } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import { styles } from '@/assets/styles/auth.styles.js';
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "../../constants/colors";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import * as WebBrowser from "expo-web-browser";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";
import TermsModal from "../../components/TermsModal";
import PrivacyModal from "../../components/PrivacyModal";

WebBrowser.maybeCompleteAuthSession();

export default function SignUpScreen() {
  const { isLoaded, signUp, setActive } = useSignUp();
  const { startOAuthFlow } = useOAuth({ strategy: "oauth_google" });
  const router = useRouter();

  const [emailAddress, setEmailAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(60); 
  const [canResend, setCanResend] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [termsModalVisible, setTermsModalVisible] = useState(false);
  const [privacyModalVisible, setPrivacyModalVisible] = useState(false);


  useEffect(() => {
    let interval = null;
    if (pendingVerification && timer > 0) {
      interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    } else if (timer === 0) {
      setCanResend(true);
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [pendingVerification, timer]);

  // Google OAuth signup
  const signUpWithGoogle = async () => {
    try {
      const { createdSessionId } = await startOAuthFlow();
      if (createdSessionId) {
        await setActive({ session: createdSessionId });
        router.replace("/");
      }
    } catch (err) {
      console.error("OAuth error", JSON.stringify(err, null, 2));
      setError("Google sign-up failed. Please try again.");
    }
  };

  // Handle submission of sign-up form
  const onSignUpPress = async () => {
    if (!isLoaded) return;

    if (!acceptedTerms || !acceptedPrivacy) {
      let message = "You must accept ";
      if (!acceptedTerms && !acceptedPrivacy) {
        message += "both the Terms & Conditions and the Privacy Policy to continue.";
      } else if (!acceptedTerms) {
        message += "the Terms & Conditions to continue.";
      } else {
        message += "the Privacy Policy to continue.";
      }
      
      Alert.alert("Terms Required", message, [{ text: "OK" }]);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      await signUp.create({
        emailAddress,
        password,
      });

      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });

      setPendingVerification(true);
    } catch (err) {
      const code = 
        err?.errors?.[0]?.code || 
        err?.data?.errors?.[0]?.code || 
        err?.error?.[0]?.code;

      if (code === "form_identifier_exists") {
        setError("That email address is already in use. Please try another.");
      } else if (code === "form_password_pwned") {
        setError("Your password is too common or not secure enough.");
      } else if (code === "form_password_strength") {
        setError("Your password must be stronger. Try adding symbols, numbers or uppercase letters.");
      } else if (code === "form_password_length_too_short") {
        setError("Password must be at least 8 characters long.");
      } else {
        setError("An error occurred. Please try again.");
      }
    }

  };

  // Handle submission of verification form
  const onVerifyPress = async () => {
    if (!isLoaded) return;

    try {
      const signUpAttempt = await signUp.attemptEmailAddressVerification({ code });

      if (signUpAttempt.status === 'complete') {
        await setActive({ session: signUpAttempt.createdSessionId });
        router.replace('/');
      } else {
        console.error(JSON.stringify(signUpAttempt, null, 2));
      }
    } catch (err) {
      console.error(JSON.stringify(err, null, 2));
      setError("Invalid verification code. Please try again.");
    }
  };

  // Reenviar código
  const resendCode = async () => {
    try {
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
      setTimer(60);
      setCanResend(false);
      setError("");
    } catch (err) {
      console.error(JSON.stringify(err, null, 2));
      setError("Could not resend code. Please try again.");
    }
  };

  if (pendingVerification) {
    return (
      <KeyboardAvoidingView
        style={styles.keyboardScrollContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 50 : 20}
        enabled={true}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            contentContainerStyle={styles.verificationContainer}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            bounces={false}
            overScrollMode="never"
            keyboardDismissMode="interactive"
          >
            {/* Flecha atrás mejorada */}
            <TouchableOpacity
              style={styles.verificationBackButton}
              onPress={() => {
                setPendingVerification(false);
                setError("");
                setCode("");
              }}
            >
              <Ionicons name="arrow-back" size={24} color={COLORS.text} />
            </TouchableOpacity>

            <Text style={styles.verificationTitle}>Verify your email</Text>
            
            <Text style={styles.verificationSubtitle}>
              We've sent a 6-digit verification code to your email address. Please enter it below to continue.
            </Text>

            {/* Mostrar email */}
            <Text style={styles.verificationEmailText}>
              {emailAddress}
            </Text>

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={20} color={COLORS.expense} />
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity onPress={() => setError("")}>
                  <Ionicons name="close" size={20} color={COLORS.textLight} />
                </TouchableOpacity>
              </View>
            ) : null}

            <View style={styles.verificationCodeContainer}>
              <Text style={styles.verificationCodeLabel}>Verification Code</Text>
              <TextInput
                style={[styles.verificationInput, error && styles.errorInput]}
                value={code}
                placeholder="000000"
                placeholderTextColor="#CCCCCC"
                onChangeText={(code) => setCode(code)}
                keyboardType="number-pad"
                maxLength={6}              
                returnKeyType="done"
                autoFocus={false}
                blurOnSubmit={true}
                enablesReturnKeyAutomatically={true}
                keyboardAppearance="light"
                autoCorrect={false}
                autoComplete="sms-otp"
                textContentType="oneTimeCode"
              />
              <Text style={styles.verificationHelpText}>
                Enter the 6-digit code sent to your email
              </Text>
            </View>

            <TouchableOpacity onPress={onVerifyPress} style={styles.button}>
              <Text style={styles.buttonText}>Verify</Text>
            </TouchableOpacity>

            {canResend ? (
              <TouchableOpacity onPress={resendCode} style={styles.resendCodeButton}>
                <Text style={styles.resendCodeText}>Resend code</Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.timerText}>
                You can resend code in {timer}s
              </Text>
            )}
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAwareScrollView
      style={styles.keyboardScrollContainer}
      contentContainerStyle={styles.keyboardScrollContent}
      enableOnAndroid={true}
      enableAutomaticScroll={true}
      extraScrollHeight={100}
    >
      <View style={styles.container}>
        <Image
          source={require("../../assets/images/createaccount.png")}
          style={styles.illustration}
        />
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
            Ready to Fly?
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
          <Text style={{ color: '#256029', fontSize: 15, textAlign: 'center', opacity: 0.7, fontStyle: 'italic', fontWeight: '500' , marginBottom: '14', marginTop: '6'}}>
            Take off with your budget
          </Text>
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
          secureTextEntry={true}
          onChangeText={(password) => setPassword(password)}
        />
        <TextInput
          style={[styles.input, error && styles.errorInput]}
          value={confirmPassword}
          placeholderTextColor="#AAAAAA"
          placeholder="Confirm password"
          secureTextEntry={true}
          onChangeText={(confirmPassword) => setConfirmPassword(confirmPassword)}
        />

        {/* Terms and Privacy Checkboxes */}
        <View style={styles.termsContainer}>
          {/* Terms & Conditions Checkbox */}
          <TouchableOpacity 
            style={styles.checkboxContainer} 
            onPress={() => setAcceptedTerms(!acceptedTerms)}
            activeOpacity={0.7}
          >
            <View style={[styles.checkbox, acceptedTerms && styles.checkboxChecked]}>
              {acceptedTerms && (
                <Ionicons name="checkmark" size={16} color="#FFFFFF" />
              )}
            </View>
            <View style={styles.termsTextContainer}>
              <Text style={styles.termsText}>I accept the </Text>
              <TouchableOpacity onPress={() => setTermsModalVisible(true)}>
                <Text style={styles.termsLink}>Terms & Conditions</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>

          {/* Privacy Policy Checkbox */}
          <TouchableOpacity 
            style={[styles.checkboxContainer, styles.secondCheckbox]} 
            onPress={() => setAcceptedPrivacy(!acceptedPrivacy)}
            activeOpacity={0.7}
          >
            <View style={[styles.checkbox, acceptedPrivacy && styles.checkboxChecked]}>
              {acceptedPrivacy && (
                <Ionicons name="checkmark" size={16} color="#FFFFFF" />
              )}
            </View>
            <View style={styles.termsTextContainer}>
              <Text style={styles.termsText}>I have read and accept the </Text>
              <TouchableOpacity onPress={() => setPrivacyModalVisible(true)}>
                <Text style={styles.termsLink}>Privacy Policy</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </View>

        <LinearGradient
          colors={['#256029', '#43cea2', '#a8e063']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.button, { padding: 0 }]}
        >
          <TouchableOpacity
            style={{ width: '100%', alignItems: 'center' }}
            onPress={onSignUpPress}
            activeOpacity={0.85}
          >
            <Text style={[styles.buttonText, { color: '#fff', fontWeight: 'bold', letterSpacing: 1 }]}>Sign Up</Text>
          </TouchableOpacity>
        </LinearGradient>

        <Text style={[styles.dividerText, { marginTop: -2 }]}>OR</Text>

        <TouchableOpacity
          style={styles.googleButton}
          onPress={signUpWithGoogle}
          activeOpacity={0.8}
        >
          <Image
            source={require("../../assets/images/icono_google.png")}
            style={styles.googleIcon}
          />
          <Text style={styles.googleButtonText}>Sign up with Google</Text>
        </TouchableOpacity>

        {/* Terms disclaimer for Google signup */}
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
          <Text style={styles.footerText}>Already have an account?</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.linkText}>Sign In</Text>
          </TouchableOpacity>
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