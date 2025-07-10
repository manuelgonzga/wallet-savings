import { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSignIn } from "@clerk/clerk-expo";
import { useRouter } from "expo-router";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

import { styles } from "../../assets/styles/auth.styles";
import { COLORS } from "../../constants/colors";

export default function ForgotPasswordScreen() {
  const { signIn, setActive, isLoaded } = useSignIn();
  const router = useRouter();

  const [emailAddress, setEmailAddress] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pendingReset, setPendingReset] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    if (pendingReset && timer > 0) {
      const interval = setInterval(() => {
        setTimer((t) => t - 1);
      }, 1000);
      return () => clearInterval(interval);
    } else if (timer === 0) {
      setCanResend(true);
    }
  }, [pendingReset, timer]);

  useEffect(() => {
    if (canResend) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(fadeAnim, {
            toValue: 0.5,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [canResend, fadeAnim]);

  // Enviar el primer código o reenviar
  const sendResetCode = async () => {
    if (!isLoaded) return;

    try {
      await signIn.create({
        strategy: "reset_password_email_code",
        identifier: emailAddress,
      });
      setPendingReset(true);
      setError("");
      setSuccess("A verification code has been sent to your email.");
      setTimer(60);
      setCanResend(false);
    } catch (err) {
      console.error("Send reset code error:", JSON.stringify(err, null, 2));
      setError("Could not send reset code. Please check your email.");
    }
  };

  // Reenviar código llama a la misma función para enviar el código
  const onResendCode = async () => {
    await sendResetCode();
  };

  const onResetPassword = async () => {
    if (!isLoaded) return;

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const result = await signIn.attemptFirstFactor({
        strategy: "reset_password_email_code",
        code,
        password: newPassword,
      });

      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        setSuccess("Password changed! You are now signed in.");
        router.replace("/");
      } else {
        console.error("Reset incomplete:", JSON.stringify(result, null, 2));
        setError("Could not reset password. Please check the code.");
      }
    } catch (err) {
      console.error("Reset password error:", JSON.stringify(err, null, 2));
      setError("Invalid code or password too weak. Please try again.");
    }
  };

  const resendButton = (
    <Animated.View style={[styles.animatedResendContainer, { opacity: fadeAnim }]}>
      <TouchableOpacity onPress={onResendCode}>
        <Text style={styles.resendCodeText}>
          Resend code
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <KeyboardAwareScrollView
      style={styles.keyboardScrollContainer}
      contentContainerStyle={styles.keyboardScrollContent}
      enableOnAndroid
      enableAutomaticScroll
      extraScrollHeight={100}
    >
      <View style={styles.forgotPasswordContainer}>
        {!pendingReset ? (
          <>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={28} color={COLORS.textDark} />
            </TouchableOpacity>

            {/* Step Indicator */}
            <View style={styles.stepIndicator}>
              <View style={[styles.stepDot, styles.stepDotActive]} />
              <View style={styles.stepLine} />
              <View style={styles.stepDot} />
            </View>

            {/* Icon Container */}
            <View style={styles.forgotPasswordIconContainer}>
              <Ionicons name="mail-outline" size={32} color={COLORS.primary} />
            </View>

            <Text style={styles.forgotPasswordTitle}>Forgot Password?</Text>
            
            <Text style={styles.forgotPasswordSubtitle}>
              No worries! Enter your email address and we'll send you a verification code to reset your password.
            </Text>

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={20} color={COLORS.expense} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {success ? <Text style={styles.successText}>{success}</Text> : null}

            <TextInput
              style={styles.forgotPasswordEmailInput}
              value={emailAddress}
              autoCapitalize="none"
              placeholder="Enter your email address"
              placeholderTextColor="#AAAAAA"
              keyboardType="email-address"
              onChangeText={setEmailAddress}
              autoComplete="email"
              textContentType="emailAddress"
            />

            <TouchableOpacity style={styles.button} onPress={sendResetCode}>
              <Text style={styles.buttonText}>Send Reset Code</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TouchableOpacity
              onPress={() => {
                setPendingReset(false);
                setError("");
                setSuccess("");
                setCode("");
                setNewPassword("");
                setConfirmPassword("");
              }}
              style={styles.resetBackButton}
            >
              <Ionicons name="arrow-back" size={28} color={COLORS.textDark} />
            </TouchableOpacity>

            {/* Step Indicator */}
            <View style={styles.stepIndicator}>
              <View style={[styles.stepDot, styles.stepDotActive]} />
              <View style={[styles.stepLine, styles.stepLineActive]} />
              <View style={[styles.stepDot, styles.stepDotActive]} />
            </View>

            {/* Icon Container */}
            <View style={styles.resetPasswordIconContainer}>
              <Ionicons name="lock-closed-outline" size={32} color={COLORS.income} />
            </View>

            <Text style={styles.resetPasswordTitle}>Reset Password</Text>
            
            <Text style={styles.resetPasswordSubtitle}>
              Enter the verification code we sent to your email and create a new secure password.
            </Text>

            {/* Show email */}
            <Text style={styles.verificationEmailText}>
              {emailAddress}
            </Text>

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={20} color={COLORS.expense} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {success ? <Text style={styles.successText}>{success}</Text> : null}

            <TextInput
              style={styles.forgotPasswordCodeInput}
              value={code}
              placeholder="000000"
              placeholderTextColor="#AAAAAA"
              onChangeText={setCode}
              keyboardType="number-pad"
              maxLength={6}
              autoComplete="sms-otp"
              textContentType="oneTimeCode"
            />

            <TextInput
              style={styles.input}
              value={newPassword}
              placeholder="Enter new password"
              placeholderTextColor="#AAAAAA"
              secureTextEntry
              onChangeText={setNewPassword}
              autoComplete="new-password"
              textContentType="newPassword"
            />

            <TextInput
              style={styles.input}
              value={confirmPassword}
              placeholder="Confirm new password"
              placeholderTextColor="#AAAAAA"
              secureTextEntry
              onChangeText={setConfirmPassword}
              autoComplete="new-password"
              textContentType="newPassword"
            />

            <TouchableOpacity style={styles.button} onPress={onResetPassword}>
              <Text style={styles.buttonText}>Reset Password</Text>
            </TouchableOpacity>

            {canResend ? (
              <Animated.View style={[styles.animatedResendContainer, { opacity: fadeAnim }]}>
                <TouchableOpacity onPress={onResendCode}>
                  <Text style={styles.resendCodeText}>
                    Resend code
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            ) : (
              <Text style={styles.resendTimerText}>
                You can resend the code in {timer}s
              </Text>
            )}
          </>
        )}
      </View>
    </KeyboardAwareScrollView>
  );
}
