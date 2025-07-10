// styles/settings.style.js
import { StyleSheet } from "react-native";
import { COLORS } from "../../constants/colors";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f7fa",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
    backgroundColor: COLORS.background,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 10,
    elevation: 6,
  },
  backButton: {
    padding: 6,
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.text,
  },
  headerSpacer: {
    width: 30,
  },
  divider: {
    height: 1,
    backgroundColor: "#ddd",
    marginHorizontal: 20,
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },
  sectionContainer: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: COLORS.primary,
    marginBottom: 9,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 14,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  settingItemLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  settingItemIcon: {
    padding: 10,
    borderRadius: 10,
    marginRight: 14,
    justifyContent: "center",
    alignItems: "center",
    width: 38,
    height: 38,
  },
  settingItemText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
  },
  comingSoonText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#999",
    fontStyle: "italic",
  },
  valueText: {
    fontSize: 14,
    fontWeight: "500",
    color: COLORS.textSecondary,
  },
  footerContainer: {
    alignItems: "center",
  },
  copyrightText: {
    fontSize: 12,
    color: "#888",
    fontWeight: "500",
    textAlign: "center",
  },
  versionText: {
    fontSize: 10,
    color: "#aaa",
    marginTop: 4,
    textAlign: "center",
    letterSpacing: 0.5,
  },
});
