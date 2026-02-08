import { StyleSheet, Text, View, Pressable, FlatList, ActivityIndicator, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { getApiUrl } from "@/lib/query-client";
import { useAcademic } from "@/lib/academic-context";
import { useAuth } from "@/lib/auth-context";
import Colors from "@/constants/colors";
import type { UE } from "@/lib/types";
import { fetch } from "expo/fetch";

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const { selection, isComplete } = useAcademic();
  const { isPremium } = useAuth();
  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const topPadding = insets.top + webTopInset;

  const { data: ues, isLoading } = useQuery<UE[]>({
    queryKey: ["ues", selection.filiere?.id, selection.level],
    queryFn: async () => {
      if (!selection.filiere || !selection.level) return [];
      const baseUrl = getApiUrl();
      const url = new URL("/api/ues", baseUrl);
      url.searchParams.set("filiereId", selection.filiere.id);
      url.searchParams.set("level", selection.level);
      const res = await fetch(url.toString());
      return res.json();
    },
    enabled: isComplete,
  });

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: topPadding + 16 }]}>
        <Text style={styles.headerTitle}>Explorer</Text>
        <Text style={styles.headerSubtitle}>
          {isComplete
            ? `${selection.filiere?.name} - ${selection.level}`
            : "Configurez votre parcours d'abord"}
        </Text>
      </View>

      {!isComplete ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="compass-outline" size={56} color={Colors.textTertiary} />
          <Text style={styles.emptyTitle}>Aucun parcours selectionne</Text>
          <Text style={styles.emptyText}>
            Rendez-vous sur l'accueil pour configurer votre universite, filiere et niveau.
          </Text>
          <Pressable
            style={({ pressed }) => [styles.emptyButton, pressed && styles.pressed]}
            onPress={() => router.push("/(tabs)")}
          >
            <Text style={styles.emptyButtonText}>Configurer</Text>
          </Pressable>
        </View>
      ) : isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.accent} />
        </View>
      ) : !ues || ues.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="book-outline" size={56} color={Colors.textTertiary} />
          <Text style={styles.emptyTitle}>Aucune UE trouvee</Text>
          <Text style={styles.emptyText}>
            Aucune unite d'enseignement n'est disponible pour ce parcours.
          </Text>
        </View>
      ) : (
        <FlatList
          data={ues}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [styles.ueCard, pressed && styles.pressed]}
              onPress={() =>
                router.push({
                  pathname: "/subjects",
                  params: { ueId: item.id, ueName: item.name, ueCode: item.code },
                })
              }
            >
              <View style={styles.ueLeft}>
                <View style={styles.ueCodeBadge}>
                  <Text style={styles.ueCodeText}>{item.code}</Text>
                </View>
                <View style={styles.ueInfo}>
                  <Text style={styles.ueName}>{item.name}</Text>
                  <Text style={styles.ueMeta}>
                    S{item.semester} - {item.credits} credits
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
            </Pressable>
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
  headerSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 18,
    color: Colors.text,
    textAlign: "center",
  },
  emptyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
  emptyButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  emptyButtonText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.white,
  },
  listContent: {
    padding: 20,
    paddingBottom: 100,
    gap: 10,
  },
  ueCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  ueLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    flex: 1,
  },
  ueCodeBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    minWidth: 64,
    alignItems: "center",
  },
  ueCodeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 11,
    color: Colors.white,
  },
  ueInfo: {
    flex: 1,
  },
  ueName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: Colors.text,
  },
  ueMeta: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
