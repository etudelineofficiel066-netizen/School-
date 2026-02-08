import { StyleSheet, Text, View, Pressable, Platform, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useAuth } from "@/lib/auth-context";
import Colors from "@/constants/colors";
import * as Haptics from "expo-haptics";

export default function PremiumScreen() {
  const insets = useSafeAreaInsets();
  const { user, isPremium, setPremium } = useAuth();
  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;
  const topPadding = insets.top + webTopInset;

  async function handleSubscribe() {
    if (!user) {
      router.push("/(auth)/login");
      return;
    }
    await setPremium(true);
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    Alert.alert(
      "Bienvenue Premium !",
      "Vous avez maintenant acces a tous les corriges.",
      [{ text: "Super !", onPress: () => router.back() }],
    );
  }

  async function handleCancel() {
    Alert.alert(
      "Annuler l'abonnement",
      "Voulez-vous vraiment annuler votre abonnement Premium ?",
      [
        { text: "Non", style: "cancel" },
        {
          text: "Oui, annuler",
          style: "destructive",
          onPress: async () => {
            await setPremium(false);
          },
        },
      ],
    );
  }

  const features = [
    { icon: "checkmark-circle" as const, text: "Acces a tous les corriges detailles" },
    { icon: "download" as const, text: "Telechargement hors-ligne" },
    { icon: "notifications" as const, text: "Nouveaux sujets en priorite" },
    { icon: "school" as const, text: "Toutes les universites et filieres" },
    { icon: "infinite" as const, text: "Acces illimite, sans restrictions" },
  ];

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: topPadding + 12 }]}>
        <Pressable style={styles.closeButton} onPress={() => router.back()}>
          <Ionicons name="close" size={24} color={Colors.text} />
        </Pressable>
      </View>

      <View style={styles.content}>
        <LinearGradient
          colors={[Colors.premium, Colors.premiumDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.crownContainer}
        >
          <Ionicons name="star" size={40} color={Colors.white} />
        </LinearGradient>

        <Text style={styles.title}>ExamPrep Premium</Text>
        <Text style={styles.subtitle}>
          Debloquez l'acces complet a tous les corriges detailles
        </Text>

        {isPremium && (
          <View style={styles.activeBadge}>
            <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
            <Text style={styles.activeBadgeText}>Abonnement actif</Text>
          </View>
        )}

        <View style={styles.featuresList}>
          {features.map((feature, index) => (
            <View key={index} style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Ionicons name={feature.icon} size={20} color={Colors.premiumDark} />
              </View>
              <Text style={styles.featureText}>{feature.text}</Text>
            </View>
          ))}
        </View>

        {!isPremium ? (
          <View style={styles.pricingSection}>
            <View style={styles.priceCard}>
              <Text style={styles.priceLabel}>Abonnement mensuel</Text>
              <View style={styles.priceRow}>
                <Text style={styles.priceAmount}>2 990</Text>
                <Text style={styles.priceCurrency}>FCFA/mois</Text>
              </View>
              <Text style={styles.priceNote}>Annulez a tout moment</Text>
            </View>

            <Pressable
              style={({ pressed }) => [styles.subscribeButton, pressed && styles.pressed]}
              onPress={handleSubscribe}
            >
              <LinearGradient
                colors={[Colors.premium, Colors.premiumDark]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.subscribeGradient}
              >
                <Ionicons name="star" size={18} color={Colors.white} />
                <Text style={styles.subscribeText}>S'abonner maintenant</Text>
              </LinearGradient>
            </Pressable>
          </View>
        ) : (
          <Pressable
            style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}
            onPress={handleCancel}
          >
            <Text style={styles.cancelText}>Annuler l'abonnement</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  header: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceAlt,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    alignItems: "center",
  },
  crownContainer: {
    width: 80,
    height: 80,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    color: Colors.text,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 22,
    maxWidth: 300,
  },
  activeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(16,185,129,0.1)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 16,
  },
  activeBadgeText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.success,
  },
  featuresList: {
    width: "100%",
    marginTop: 32,
    gap: 14,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  featureIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "rgba(255,183,3,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  featureText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.text,
    flex: 1,
  },
  pricingSection: {
    width: "100%",
    marginTop: 32,
    gap: 16,
  },
  priceCard: {
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    borderWidth: 2,
    borderColor: Colors.premium,
  },
  priceLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
    marginTop: 6,
  },
  priceAmount: {
    fontFamily: "Inter_700Bold",
    fontSize: 36,
    color: Colors.text,
  },
  priceCurrency: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.textSecondary,
  },
  priceNote: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textTertiary,
    marginTop: 4,
  },
  subscribeButton: {
    borderRadius: 14,
    overflow: "hidden",
  },
  subscribeGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    gap: 8,
  },
  subscribeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: Colors.white,
  },
  cancelButton: {
    marginTop: 32,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  cancelText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.error,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
});
