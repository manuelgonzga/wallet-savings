import { StyleSheet } from "react-native";
import { COLORS } from "../../constants/colors";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background || "#fff",
    padding: 24,
    justifyContent: "center",
  },

  illustration: {
    width: 280,
    height: 280,
    alignSelf: "center",
    marginBottom: 10,
    // sombra sutil para imagen
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    marginBottom: -10,
    marginTop: -30,
  },

  title: {
    fontSize: 30,
    fontWeight: "700",
    color: COLORS.primary,
    textAlign: "center",
    marginBottom: 24,
  },

  errorBox: {
    backgroundColor: COLORS.expense + "20", // rojo muy transparente
    padding: 12,
    marginBottom: 20,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  errorText: {
    color: COLORS.expense,
    fontWeight: "600",
    flex: 1,
  },

  input: {
    borderWidth: 1,
    borderColor: COLORS.border || "#ccc",
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 14,
    fontSize: 16,
    marginBottom: 20,
    color: COLORS.textDark || "#000",
    backgroundColor: COLORS.inputBackground || "#f9f9f9",
  },

  errorInput: {
    borderColor: COLORS.expense,
  },

  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 14,
    shadowColor: COLORS.primaryDark || "#0057b7",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    marginBottom: 16,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 18,
    textAlign: "center",
  },

  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 12,
    marginBottom: 8,
    shadowColor: "#aaa",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },

  googleIcon: {
    width: 22,
    height: 22,
    marginRight: 12,
  },

  googleButtonText: {
    color: "#000",
    fontWeight: "600",
    fontSize: 16,
  },

  dividerText: {
    color: COLORS.textLight,
    textAlign: "center",
    fontWeight: "600",
    marginVertical: 12,
    fontSize: 14,
  },

  footerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },

  footerText: {
    color: COLORS.textDark || "#444",
    fontSize: 14,
  },

  linkText: {
    color: COLORS.primary,
    fontWeight: "600",
    fontSize: 14,
  },

  verificationContainer: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
    backgroundColor: COLORS.background || "#fff",
    minHeight: "100%",
  },

  verificationTitle: {
    fontSize: 32,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 16,
    color: COLORS.primary,
    letterSpacing: -0.5,
  },

  verificationSubtitle: {
    fontSize: 16,
    color: COLORS.textLight,
    textAlign: "center",
    marginBottom: 40,
    lineHeight: 24,
    paddingHorizontal: 20,
  },

  verificationInput: {
    borderWidth: 2,
    borderColor: COLORS.primary + "30",
    borderRadius: 20,
    paddingHorizontal: 24,
    paddingVertical: 20,
    fontSize: 24,
    marginBottom: 32,
    color: COLORS.textDark || "#000",
    backgroundColor: "#fff",
    textAlign: "center",
    letterSpacing: 12,
    fontWeight: "700",
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
    // Gradient border effect
    borderStyle: "solid",
  },

  verificationInputFocused: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + "05",
    shadowOpacity: 0.25,
  },

  verificationCodeContainer: {
    alignItems: "center",
    marginBottom: 32,
  },

  verificationCodeLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.textLight,
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 1,
  },

  verificationHelpText: {
    fontSize: 14,
    color: COLORS.textLight,
    textAlign: "center",
    lineHeight: 20,
    marginTop: 16,
    paddingHorizontal: 20,
  },

  // Keyboard aware scroll view styles
  keyboardScrollContainer: {
    flex: 1,
  },
  keyboardScrollContent: {
    flexGrow: 1,
  },

  // Back button styles
  backButton: {
    marginBottom: 20,
  },

  // Success text styles
  successText: {
    color: COLORS.income,
    marginBottom: 15,
  },

  // Resend code button styles
  resendCodeButton: {
    marginTop: 20,
    alignSelf: "center",
    backgroundColor: COLORS.primary + "10",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: COLORS.primary + "30",
  },
  resendCodeText: {
    color: COLORS.primary,
    fontWeight: "700",
    fontSize: 16,
    letterSpacing: 0.5,
  },

  // Timer text styles
  timerText: {
    marginTop: 20,
    color: COLORS.textLight,
    textAlign: "center",
    fontSize: 14,
    fontWeight: "500",
    backgroundColor: "#f8f9fa",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: "center",
  },

  // Back button for verification
  verificationBackButton: {
    position: "absolute",
    top: 60,
    left: 24,
    padding: 12,
    borderRadius: 16,
    backgroundColor: "#f8f9fa",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },

  // Email display
  verificationEmailText: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.primary,
    textAlign: "center",
    backgroundColor: COLORS.primary + "10",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 24,
    letterSpacing: 0.5,
  },

  // Forgot Password Specific Styles
  forgotPasswordContainer: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
    backgroundColor: COLORS.background || "#fff",
  },

  forgotPasswordTitle: {
    fontSize: 32,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 16,
    color: COLORS.primary,
    letterSpacing: -0.5,
  },

  forgotPasswordSubtitle: {
    fontSize: 16,
    color: COLORS.textLight,
    textAlign: "center",
    marginBottom: 32,
    lineHeight: 24,
    paddingHorizontal: 16,
  },

  forgotPasswordIconContainer: {
    alignSelf: "center",
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary + "15",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },

  resetPasswordTitle: {
    fontSize: 32,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 16,
    color: COLORS.primary,
    letterSpacing: -0.5,
  },

  resetPasswordSubtitle: {
    fontSize: 16,
    color: COLORS.textLight,
    textAlign: "center",
    marginBottom: 32,
    lineHeight: 24,
    paddingHorizontal: 16,
  },

  resetPasswordIconContainer: {
    alignSelf: "center",
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.income + "15",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
    shadowColor: COLORS.income,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },

  forgotPasswordEmailInput: {
    borderWidth: 1.5,
    borderColor: COLORS.border || "#e1e5e9",
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 18,
    fontSize: 16,
    marginBottom: 24,
    color: COLORS.textDark || "#000",
    backgroundColor: COLORS.inputBackground || "#f8f9fa",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },

  forgotPasswordCodeInput: {
    borderWidth: 1.5,
    borderColor: COLORS.border || "#e1e5e9",
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 18,
    fontSize: 18,
    marginBottom: 20,
    color: COLORS.textDark || "#000",
    backgroundColor: COLORS.inputBackground || "#f8f9fa",
    textAlign: "center",
    letterSpacing: 4,
    fontWeight: "600",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },

  passwordStrengthContainer: {
    marginBottom: 20,
  },

  passwordStrengthBar: {
    height: 4,
    backgroundColor: "#e1e5e9",
    borderRadius: 2,
    marginTop: 8,
    overflow: "hidden",
  },

  passwordStrengthFill: {
    height: "100%",
    borderRadius: 2,
  },

  passwordStrengthText: {
    fontSize: 12,
    marginTop: 4,
    fontWeight: "500",
  },

  stepIndicator: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 32,
  },

  stepDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#e1e5e9",
    marginHorizontal: 4,
  },

  stepDotActive: {
    backgroundColor: COLORS.primary,
    width: 16,
    height: 16,
    borderRadius: 8,
  },

  stepLine: {
    width: 24,
    height: 2,
    backgroundColor: "#e1e5e9",
    marginHorizontal: 4,
  },

  stepLineActive: {
    backgroundColor: COLORS.primary,
  },

  // Terms and Privacy styles
  termsContainer: {
    marginVertical: 16,
    paddingHorizontal: 4,
    marginTop: 0,
  },

  checkboxContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },

  secondCheckbox: {
    marginTop: 12,
  },

  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 2,
    borderColor: COLORS.border || "#ccc",
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
    marginTop: 1,
  },

  checkboxChecked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  termsTextContainer: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
  },

  termsText: {
    fontSize: 14,
    color: COLORS.textSecondary || "#666",
    lineHeight: 20,
  },

  termsLink: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: "600",
    textDecorationLine: "underline",
    lineHeight: 20,
  },

  // Google terms disclaimer styles
  googleTermsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    paddingHorizontal: 16,
  },

  googleTermsText: {
    fontSize: 11,
    color: COLORS.textSecondary || "#666",
    lineHeight: 18,
    textAlign: "center",
  },
});
