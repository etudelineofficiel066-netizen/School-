import { StyleSheet, Text, View, Pressable, ScrollView, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useAcademic } from "@/lib/academic-context";
import { useAuth } from "@/lib/auth-context";
import Colors from "@/constants/colors";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { selection, isComplete } = useAcademic();
  const { user, isPremium } = useAuth();

  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const topPadding = insets.top + webTopInset;

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 100 }]}
      >
        <LinearGradient
          colors={[Colors.primary, Colors.primaryLight, Colors.accentDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.header, { paddingTop: topPadding + 20 }]}
        >
          <View style={styles.headerTop}>
            <View style={styles.headerTitleRow}>
              <Ionicons name="school" size={28} color={Colors.white} />
              <Text style={styles.appTitle}>ExamPrep</Text>
            </View>
            {isPremium && (
              <View style={styles.premiumBadge}>
                <Ionicons name="star" size={14} color={Colors.premiumDark} />
                <Text style={styles.premiumBadgeText}>PRO</Text>
              </View>
            )}
          </View>

          <Text style={styles.welcomeText}>
            {user ? `Bienvenue, ${user.email.split("@")[0]}` : "Bienvenue"}
          </Text>
          <Text style={styles.subtitleText}>
            Accedez aux sujets d'examens et corrigez de vos UE
          </Text>

          {isComplete && (
            <View style={styles.selectionChip}>
              <Ionicons name="location" size={14} color={Colors.accent} />
              <Text style={styles.selectionChipText} numberOfLines={1}>
                {selection.university?.name} - {selection.filiere?.name} - {selection.level}
              </Text>
            </View>
          )}
        </LinearGradient>

        <View style={styles.body}>
          {!isComplete ? (
            <View style={styles.setupSection}>
              <Text style={styles.sectionTitle}>Configurez votre parcours</Text>
              <Text style={styles.sectionSubtitle}>
                Selectionnez votre universite, filiere et niveau pour acceder aux sujets
              </Text>

              <StepCard
                step={1}
                title="Universite"
                value={selection.university?.name}
                icon="business"
                onPress={() => router.push("/ue-list?step=university")}
              />
              <StepCard
                step={2}
                title="Filiere"
                value={selection.filiere?.name}
                icon="git-branch"
                disabled={!selection.university}
                onPress={() => router.push("/ue-list?step=filiere")}
              />
              <StepCard
                step={3}
                title="Niveau"
                value={selection.level ?? undefined}
                icon="layers"
                disabled={!selection.filiere}
                onPress={() => router.push("/ue-list?step=level")}
              />
            </View>
          ) : (
            <View style={styles.quickActions}>
              <Text style={styles.sectionTitle}>Acces rapide</Text>

              <Pressable
                style={({ pressed }) => [styles.actionCard, styles.primaryAction, pressed && styles.pressed]}
                onPress={() => router.push("/ue-list")}
              >
                <View style={styles.actionIconContainer}>
                  <Ionicons name="document-text" size={28} color={Colors.white} />
                </View>
                <View style={styles.actionContent}>
                  <Text style={styles.actionTitle}>Mes UE</Text>
                  <Text style={styles.actionSubtitle}>
                    Parcourez vos unites d'enseignement
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={Colors.white} />
              </Pressable>

              <View style={styles.actionRow}>
                <Pressable
                  style={({ pressed }) => [styles.actionCard, styles.smallAction, pressed && styles.pressed]}
                  onPress={() => {
                    if (!user) {
                      router.push("/(auth)/login");
                    } else if (!isPremium) {
                      router.push("/premium");
                    }
                  }}
                >
                  <Ionicons
                    name={isPremium ? "checkmark-circle" : "lock-closed"}
                    size={24}
                    color={isPremium ? Colors.success : Colors.premium}
                  />
                  <Text style={styles.smallActionTitle}>
                    {isPremium ? "Premium actif" : "Passer Premium"}
                  </Text>
                  <Text style={styles.smallActionSubtitle}>
                    {isPremium ? "Acces illimite" : "Debloquer les corriges"}
                  </Text>
                </Pressable>

                <Pressable
                  style={({ pressed }) => [styles.actionCard, styles.smallAction, pressed && styles.pressed]}
                  onPress={() => router.push("/ue-list?step=university")}
                >
                  <Ionicons name="settings" size={24} color={Colors.accentDark} />
                  <Text style={styles.smallActionTitle}>Modifier</Text>
                  <Text style={styles.smallActionSubtitle}>Changer de parcours</Text>
                </Pressable>
              </View>
            </View>
          )}

          <View style={styles.statsSection}>
            <Text style={styles.sectionTitle}>Statistiques</Text>
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <MaterialCommunityIcons name="file-document-outline" size={24} color={Colors.accent} />
                <Text style={styles.statNumber}>160+</Text>
                <Text style={styles.statLabel}>Sujets</Text>
              </View>
              <View style={styles.statCard}>
                <MaterialCommunityIcons name="check-decagram" size={24} color={Colors.success} />
                <Text style={styles.statNumber}>160+</Text>
                <Text style={styles.statLabel}>Corriges</Text>
              </View>
              <View style={styles.statCard}>
                <MaterialCommunityIcons name="school" size={24} color={Colors.premiumDark} />
                <Text style={styles.statNumber}>4</Text>
                <Text style={styles.statLabel}>Universites</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function StepCard({
  step,
  title,
  value,
  icon,
  disabled,
  onPress,
}: {
  step: number;
  title: string;
  value?: string;
  icon: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.stepCard,
        disabled && styles.stepCardDisabled,
        pressed && !disabled && styles.pressed,
      ]}
      onPress={onPress}
      disabled={disabled}
    >
      <View style={[styles.stepNumber, value ? styles.stepDone : {}]}>
        {value ? (
          <Ionicons name="checkmark" size={16} color={Colors.white} />
        ) : (
          <Text style={styles.stepNumberText}>{step}</Text>
        )}
      </View>
      <View style={styles.stepContent}>
        <Text style={[styles.stepTitle, disabled && styles.textDisabled]}>{title}</Text>
        {value ? (
          <Text style={styles.stepValue}>{value}</Text>
        ) : (
          <Text style={[styles.stepHint, disabled && styles.textDisabled]}>
            Appuyez pour selectionner
          </Text>
        )}
      </View>
      <Ionicons
        name={icon}
        size={20}
        color={disabled ? Colors.textTertiary : Colors.textSecondary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingBottom: 32,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  appTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: Colors.white,
  },
  premiumBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(255,183,3,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,183,3,0.4)",
  },
  premiumBadgeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    color: Colors.premium,
  },
  welcomeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    color: Colors.white,
    marginBottom: 6,
  },
  subtitleText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.75)",
    lineHeight: 20,
  },
  selectionChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 16,
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  selectionChipText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: Colors.white,
    maxWidth: 260,
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  setupSection: {
    gap: 12,
    marginBottom: 32,
  },
  sectionTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: Colors.text,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 8,
    lineHeight: 20,
  },
  stepCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 14,
    gap: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  stepCardDisabled: {
    opacity: 0.5,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceAlt,
    justifyContent: "center",
    alignItems: "center",
  },
  stepDone: {
    backgroundColor: Colors.success,
  },
  stepNumberText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.textSecondary,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: Colors.text,
  },
  stepValue: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.accent,
    marginTop: 2,
  },
  stepHint: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textTertiary,
    marginTop: 2,
  },
  textDisabled: {
    color: Colors.textTertiary,
  },
  quickActions: {
    gap: 12,
    marginBottom: 32,
  },
  actionCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  primaryAction: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  actionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.white,
  },
  actionSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.7)",
    marginTop: 2,
  },
  actionRow: {
    flexDirection: "row",
    gap: 12,
  },
  smallAction: {
    flex: 1,
    gap: 8,
  },
  smallActionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.text,
  },
  smallActionSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textSecondary,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  statsSection: {
    marginBottom: 32,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statNumber: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: Colors.text,
  },
  statLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textSecondary,
  },
});
