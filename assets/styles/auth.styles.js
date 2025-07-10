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
    width: 230,
    height: 280,
    alignSelf: "center",
    marginBottom: 10,
    // sombra sutil para imagen
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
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
    marginBottom: 24,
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
  },

  verificationTitle: {
    fontSize: 28,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 24,
    color: COLORS.primary,
  },

  verificationInput: {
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
});
