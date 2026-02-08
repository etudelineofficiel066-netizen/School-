import { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  FlatList,
  ActivityIndicator,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { getApiUrl } from "@/lib/query-client";
import { useAuth } from "@/lib/auth-context";
import Colors from "@/constants/colors";
import type { Subject } from "@/lib/types";
import { fetch } from "expo/fetch";
import * as Haptics from "expo-haptics";

export default function SubjectsScreen() {
  const insets = useSafeAreaInsets();
  const { ueId, ueName, ueCode } = useLocalSearchParams<{
    ueId: string;
    ueName: string;
    ueCode: string;
  }>();
  const { user, isPremium } = useAuth();
  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const topPadding = insets.top + webTopInset;

  const { data: subjects, isLoading } = useQuery<Subject[]>({
    queryKey: ["subjects", ueId],
    queryFn: async () => {
      const baseUrl = getApiUrl();
      const url = new URL("/api/subjects", baseUrl);
      url.searchParams.set("ueId", ueId!);
      const res = await fetch(url.toString());
      return res.json();
    },
    enabled: !!ueId,
  });

  const years = subjects
    ? [...new Set(subjects.map((s) => s.year))].sort().reverse()
    : [];

  const filteredSubjects = subjects?.filter(
    (s) => !selectedYear || s.year === selectedYear,
  );

  function handleOpenPdf(type: "sujet" | "corrige", subject: Subject) {
    if (type === "corrige" && subject.isPremium && !isPremium) {
      if (!user) {
        if (Platform.OS !== "web") {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        }
        Alert.alert(
          "Connexion requise",
          "Connectez-vous pour acceder aux contenus premium.",
          [
            { text: "Annuler", style: "cancel" },
            { text: "Se connecter", onPress: () => router.push("/(auth)/login") },
          ],
        );
      } else {
        if (Platform.OS !== "web") {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        }
        Alert.alert(
          "Contenu Premium",
          "Ce corrige est reserve aux abonnes Premium. Abonnez-vous pour y acceder.",
          [
            { text: "Annuler", style: "cancel" },
            { text: "Devenir Premium", onPress: () => router.push("/premium") },
          ],
        );
      }
      return;
    }

    const url = type === "sujet" ? subject.sujetUrl : subject.corrigeUrl;
    const title = `${ueCode} - ${type === "sujet" ? "Sujet" : "Corrige"} ${subject.year}`;
    router.push({
      pathname: "/pdf-viewer",
      params: { url, title },
    });
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: topPadding + 12 }]}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </Pressable>
        <View style={styles.headerContent}>
          <View style={styles.headerTitleRow}>
            <View style={styles.codeBadge}>
              <Text style={styles.codeText}>{ueCode}</Text>
            </View>
            <Text style={styles.headerTitle} numberOfLines={1}>{ueName}</Text>
          </View>
        </View>
      </View>

      <View style={styles.yearFilter}>
        <Pressable
          style={[styles.yearChip, !selectedYear && styles.yearChipActive]}
          onPress={() => setSelectedYear(null)}
        >
          <Text style={[styles.yearChipText, !selectedYear && styles.yearChipTextActive]}>
            Toutes
          </Text>
        </Pressable>
        {years.map((year) => (
          <Pressable
            key={year}
            style={[styles.yearChip, selectedYear === year && styles.yearChipActive]}
            onPress={() => setSelectedYear(year)}
          >
            <Text
              style={[styles.yearChipText, selectedYear === year && styles.yearChipTextActive]}
            >
              {year}
            </Text>
          </Pressable>
        ))}
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.accent} />
        </View>
      ) : (
        <FlatList
          data={filteredSubjects}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="document-outline" size={48} color={Colors.textTertiary} />
              <Text style={styles.emptyText}>Aucun sujet disponible</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.subjectCard}>
              <View style={styles.subjectHeader}>
                <View style={styles.yearBadge}>
                  <Ionicons name="calendar" size={14} color={Colors.accentDark} />
                  <Text style={styles.yearText}>{item.year}</Text>
                </View>
                <Text style={styles.sessionText}>{item.session}</Text>
              </View>

              <View style={styles.subjectActions}>
                <Pressable
                  style={({ pressed }) => [styles.actionButton, styles.sujetButton, pressed && styles.pressed]}
                  onPress={() => handleOpenPdf("sujet", item)}
                >
                  <Ionicons name="document-text" size={18} color={Colors.primary} />
                  <Text style={styles.sujetButtonText}>Sujet</Text>
                  <View style={styles.freeBadge}>
                    <Text style={styles.freeBadgeText}>GRATUIT</Text>
                  </View>
                </Pressable>

                <Pressable
                  style={({ pressed }) => [
                    styles.actionButton,
                    item.isPremium && !isPremium ? styles.lockedButton : styles.corrigeButton,
                    pressed && styles.pressed,
                  ]}
                  onPress={() => handleOpenPdf("corrige", item)}
                >
                  {item.isPremium && !isPremium ? (
                    <>
                      <Ionicons name="lock-closed" size={18} color={Colors.premiumDark} />
                      <Text style={styles.lockedButtonText}>Corrige</Text>
                      <View style={styles.premiumTag}>
                        <Ionicons name="star" size={10} color={Colors.white} />
                        <Text style={styles.premiumTagText}>PRO</Text>
                      </View>
                    </>
                  ) : (
                    <>
                      <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
                      <Text style={styles.corrigeButtonText}>Corrige</Text>
                    </>
                  )}
                </Pressable>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.surfaceAlt,
    justifyContent: "center",
    alignItems: "center",
  },
  headerContent: {
    flex: 1,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  codeBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  codeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 11,
    color: Colors.white,
  },
  headerTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 17,
    color: Colors.text,
    flex: 1,
  },
  yearFilter: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  yearChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  yearChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  yearChipText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: Colors.textSecondary,
  },
  yearChipTextActive: {
    color: Colors.white,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    padding: 20,
    gap: 12,
    paddingBottom: 40,
  },
  subjectCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  subjectHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  yearBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  yearText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.text,
  },
  sessionText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textSecondary,
  },
  subjectActions: {
    flexDirection: "row",
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  sujetButton: {
    backgroundColor: "rgba(10,37,64,0.06)",
  },
  corrigeButton: {
    backgroundColor: "rgba(16,185,129,0.08)",
  },
  lockedButton: {
    backgroundColor: "rgba(255,183,3,0.1)",
  },
  sujetButtonText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: Colors.primary,
  },
  corrigeButtonText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: Colors.success,
  },
  lockedButtonText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: Colors.premiumDark,
  },
  freeBadge: {
    backgroundColor: "rgba(16,185,129,0.15)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  freeBadgeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 8,
    color: Colors.success,
  },
  premiumTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: Colors.premiumDark,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  premiumTagText: {
    fontFamily: "Inter_700Bold",
    fontSize: 8,
    color: Colors.white,
  },
  emptyContainer: {
    paddingVertical: 60,
    alignItems: "center",
    gap: 12,
  },
  emptyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
