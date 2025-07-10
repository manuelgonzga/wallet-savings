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
    <Animated.View style={{ opacity: fadeAnim }}>
      <TouchableOpacity onPress={onResendCode}>
        <Text style={{ color: COLORS.primary, fontWeight: "700", fontSize: 16 }}>
          Resend code
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ flexGrow: 1 }}
      enableOnAndroid
      enableAutomaticScroll
      extraScrollHeight={100}
    >
      <View style={styles.container}>
        {!pendingReset ? (
          <>
            <TouchableOpacity onPress={() => router.back()} style={{ marginBottom: 20 }}>
              <Ionicons name="arrow-back" size={28} color={COLORS.textDark} />
            </TouchableOpacity>

            <Text style={styles.title}>Forgot Password</Text>

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={20} color={COLORS.expense} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {success ? <Text style={{ color: COLORS.income, marginBottom: 15 }}>{success}</Text> : null}

            <TextInput
              style={styles.input}
              value={emailAddress}
              autoCapitalize="none"
              placeholder="Enter your email"
              placeholderTextColor="#AAAAAA"
              keyboardType="email-address"
              onChangeText={setEmailAddress}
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
              style={{ marginBottom: 20 }}
            >
              <Ionicons name="arrow-back" size={28} color={COLORS.textDark} />
            </TouchableOpacity>

            <Text style={styles.title}>Reset Password</Text>

            {error ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={20} color={COLORS.expense} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {success ? <Text style={{ color: COLORS.income, marginBottom: 15 }}>{success}</Text> : null}

            <TextInput
              style={styles.input}
              value={code}
              placeholder="Enter verification code"
              placeholderTextColor="#AAAAAA"
              onChangeText={setCode}
              keyboardType="number-pad"
            />

            <TextInput
              style={styles.input}
              value={newPassword}
              placeholder="Enter new password"
              placeholderTextColor="#AAAAAA"
              secureTextEntry
              onChangeText={setNewPassword}
            />

            <TextInput
              style={styles.input}
              value={confirmPassword}
              placeholder="Confirm new password"
              placeholderTextColor="#AAAAAA"
              secureTextEntry
              onChangeText={setConfirmPassword}
            />

            <TouchableOpacity style={styles.button} onPress={onResetPassword}>
              <Text style={styles.buttonText}>Reset Password</Text>
            </TouchableOpacity>

            {canResend ? (
              <Animated.View style={{ opacity: fadeAnim }}>
                <TouchableOpacity onPress={onResendCode}>
                  <Text style={{ color: COLORS.primary, fontWeight: "700", fontSize: 16 }}>
                    Resend code
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            ) : (
              <Text style={{ textAlign: "center", color: COLORS.textLight, fontStyle: "italic" }}>
                You can resend the code in {timer}s
              </Text>
            )}
          </>
        )}
      </View>
    </KeyboardAwareScrollView>
  );
}
