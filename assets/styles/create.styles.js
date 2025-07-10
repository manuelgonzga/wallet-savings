// styles/create.styles.js
import { StyleSheet } from "react-native";
import { COLORS } from "../../constants/colors";

export const styles = StyleSheet.create({
  // KeyboardAvoidingView and ScrollView styles
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollViewContent: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: 20,
    backgroundColor: COLORS.background,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border + '30',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.text,
    letterSpacing: 0.3,
  },
  
  backButton: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  
  saveButtonContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: COLORS.primary + '15',
  },
  
  saveButtonDisabled: {
    opacity: 0.5,
  },
  
  saveButton: {
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  
  card: {
    backgroundColor: COLORS.card,
    marginHorizontal: 16,
    marginTop: 24,
    borderRadius: 20,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 0.5,
    borderColor: COLORS.border + '20',
  },
  typeSelector: {
    flexDirection: "row",
    marginBottom: 24,
    gap: 12,
  },
  
  typeButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: COLORS.border + '40',
    backgroundColor: COLORS.white + 'F8',
  },
  
  typeButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  
  typeIcon: {
    marginRight: 8,
  },
  
  typeButtonText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  
  typeButtonTextActive: {
    color: COLORS.white,
    fontWeight: "700",
  },
  
  amountContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border + '30',
    paddingBottom: 20,
    marginBottom: 28,
    backgroundColor: COLORS.background + 'F5',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  
  currencySymbol: {
    fontSize: 36,
    fontWeight: "800",
    color: COLORS.primary,
    marginRight: 12,
    textShadowColor: COLORS.primary + '20',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  
  amountInput: {
    flex: 1,
    fontSize: 38,
    fontWeight: "700",
    color: COLORS.text,
    letterSpacing: 0.5,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: COLORS.border + '40',
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: 4,
    marginBottom: 24,
    backgroundColor: COLORS.white + 'FA',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  
  inputIcon: {
    marginHorizontal: 12,
    opacity: 0.7,
  },
  
  input: {
    flex: 1,
    padding: 14,
    fontSize: 16,
    color: COLORS.text,
    fontWeight: "500",
    letterSpacing: 0.3,
  },
  
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 12, // Menos espacio después del título
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    letterSpacing: 0.3,
  },
  
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 8,
  },
  
  categoryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border + '40',
    backgroundColor: COLORS.white + 'F8',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    width: "48%", // Esto hace que haya 2 botones por fila con espacio entre ellos
    minHeight: 42, // Altura mínima más pequeña
  },
  
  categoryButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
    transform: [{ scale: 1.02 }],
  },
  
  categoryIcon: {
    marginRight: 8,
    minWidth: 18, // Iconos más pequeños
  },
  
  categoryButtonText: {
    color: COLORS.text,
    fontSize: 13, // Texto más pequeño
    fontWeight: "600",
    letterSpacing: 0.2,
    flex: 1, // Permite que el texto use el espacio disponible
    textAlign: "left",
  },
  
  categoryButtonTextActive: {
    color: COLORS.white,
    fontWeight: "700",
  },
  
  loadingContainer: {
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.background + 'E0',
    borderRadius: 16,
    marginHorizontal: 16,
    marginTop: 16,
  },
});