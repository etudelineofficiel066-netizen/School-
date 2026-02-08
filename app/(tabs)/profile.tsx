import { StyleSheet, Text, View, Pressable, Alert, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useAuth } from "@/lib/auth-context";
import { useAcademic } from "@/lib/academic-context";
import Colors from "@/constants/colors";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, isPremium, logout } = useAuth();
  const { selection, isComplete, reset } = useAcademic();
  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;
  const topPadding = insets.top + webTopInset;

  function handleLogout() {
    if (Platform.OS === "web") {
      logout();
      return;
    }
    Alert.alert("Deconnexion", "Voulez-vous vraiment vous deconnecter ?", [
      { text: "Annuler", style: "cancel" },
      { text: "Deconnecter", style: "destructive", onPress: () => logout() },
    ]);
  }

  function handleReset() {
    if (Platform.OS === "web") {
      reset();
      return;
    }
    Alert.alert("Reinitialiser", "Voulez-vous reinitialiser votre parcours ?", [
      { text: "Annuler", style: "cancel" },
      { text: "Reinitialiser", style: "destructive", onPress: () => reset() },
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: topPadding + 16 }]}>
        <Text style={styles.headerTitle}>Profil</Text>
      </View>

      <View style={styles.content}>
        {user ? (
          <View style={styles.userCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user.email.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user.email.split("@")[0]}</Text>
              <Text style={styles.userEmail}>{user.email}</Text>
            </View>
            {isPremium && (
              <View style={styles.proBadge}>
                <Ionicons name="star" size={12} color={Colors.premiumDark} />
                <Text style={styles.proBadgeText}>PRO</Text>
              </View>
            )}
          </View>
        ) : (
          <Pressable
            style={({ pressed }) => [styles.loginPrompt, pressed && styles.pressed]}
            onPress={() => router.push("/(auth)/login")}
          >
            <View style={styles.loginIcon}>
              <Ionicons name="person-add" size={24} color={Colors.accent} />
            </View>
            <View style={styles.loginContent}>
              <Text style={styles.loginTitle}>Connectez-vous</Text>
              <Text style={styles.loginSubtitle}>
                Pour acceder a toutes les fonctionnalites
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
          </Pressable>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mon Parcours</Text>
          {isComplete ? (
            <View style={styles.selectionInfo}>
              <ProfileRow
                icon="business"
                label="Universite"
                value={selection.university?.name ?? ""}
              />
              <ProfileRow
                icon="git-branch"
                label="Filiere"
                value={selection.filiere?.name ?? ""}
              />
              <ProfileRow
                icon="layers"
                label="Niveau"
                value={selection.level ?? ""}
              />
            </View>
          ) : (
            <Text style={styles.noSelection}>Aucun parcours selectionne</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Abonnement</Text>
          <Pressable
            style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}
            onPress={() => {
              if (!user) {
                router.push("/(auth)/login");
              } else {
                router.push("/premium");
              }
            }}
          >
            <Ionicons
              name={isPremium ? "checkmark-circle" : "diamond"}
              size={22}
              color={isPremium ? Colors.success : Colors.premium}
            />
            <Text style={styles.menuItemText}>
              {isPremium ? "Premium actif" : "Devenir Premium"}
            </Text>
            <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
          </Pressable>
        </View>

        <View style={[styles.section, { paddingBottom: 100 + webBottomInset }]}>
          <Text style={styles.sectionTitle}>Actions</Text>
          {isComplete && (
            <Pressable
              style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}
              onPress={handleReset}
            >
              <Ionicons name="refresh" size={22} color={Colors.accentDark} />
              <Text style={styles.menuItemText}>Reinitialiser le parcours</Text>
              <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
            </Pressable>
          )}
          {user && (
            <Pressable
              style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}
              onPress={handleLogout}
            >
              <Ionicons name="log-out" size={22} color={Colors.error} />
              <Text style={[styles.menuItemText, { color: Colors.error }]}>
                Deconnexion
              </Text>
              <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

function ProfileRow({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <View style={styles.profileRow}>
      <Ionicons name={icon} size={18} color={Colors.textSecondary} />
      <Text style={styles.profileLabel}>{label}</Text>
      <Text style={styles.profileValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 20,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: Colors.text,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 16,
    gap: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: Colors.white,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.text,
  },
  userEmail: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  proBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255,183,3,0.15)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  proBadgeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 11,
    color: Colors.premiumDark,
  },
  loginPrompt: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 16,
    gap: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  loginIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.surfaceAlt,
    justifyContent: "center",
    alignItems: "center",
  },
  loginContent: {
    flex: 1,
  },
  loginTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.text,
  },
  loginSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  section: {
    marginTop: 28,
  },
  sectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: Colors.textSecondary,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  selectionInfo: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  noSelection: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textTertiary,
    paddingHorizontal: 4,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  profileLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.textSecondary,
    width: 80,
  },
  profileValue: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.text,
    flex: 1,
    textAlign: "right" as const,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 8,
  },
  menuItemText: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    color: Colors.text,
    flex: 1,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
