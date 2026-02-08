import { StyleSheet, Text, View, Pressable, FlatList, ActivityIndicator, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { getApiUrl } from "@/lib/query-client";
import { useAcademic } from "@/lib/academic-context";
import { useAuth } from "@/lib/auth-context";
import Colors from "@/constants/colors";
import type { University, Filiere, UE } from "@/lib/types";
import { fetch } from "expo/fetch";

type Step = "university" | "filiere" | "level" | "ues";

export default function UEListScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ step?: string }>();
  const { selection, setUniversity, setFiliere, setLevel, isComplete } = useAcademic();
  const { isPremium } = useAuth();
  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const topPadding = insets.top + webTopInset;

  const rawStep = params.step as Step | undefined;
  const step: Step = rawStep || (isComplete ? "ues" : "university");

  const { data: universities, isLoading: loadingUnis } = useQuery<University[]>({
    queryKey: ["/api/universities"],
    enabled: step === "university",
  });

  const { data: filieres, isLoading: loadingFilieres } = useQuery<Filiere[]>({
    queryKey: ["filieres", selection.university?.id],
    queryFn: async () => {
      const baseUrl = getApiUrl();
      const url = new URL("/api/filieres", baseUrl);
      url.searchParams.set("universityId", selection.university!.id);
      const res = await fetch(url.toString());
      return res.json();
    },
    enabled: step === "filiere" && !!selection.university,
  });

  const levels = ["L1", "L2", "L3"];

  const { data: ues, isLoading: loadingUes } = useQuery<UE[]>({
    queryKey: ["ues", selection.filiere?.id, selection.level],
    queryFn: async () => {
      const baseUrl = getApiUrl();
      const url = new URL("/api/ues", baseUrl);
      url.searchParams.set("filiereId", selection.filiere!.id);
      url.searchParams.set("level", selection.level!);
      const res = await fetch(url.toString());
      return res.json();
    },
    enabled: step === "ues" && !!selection.filiere && !!selection.level,
  });

  function getTitle() {
    switch (step) {
      case "university": return "Choisir une universite";
      case "filiere": return "Choisir une filiere";
      case "level": return "Choisir un niveau";
      case "ues": return "Unite d'enseignement";
    }
  }

  function getSubtitle() {
    switch (step) {
      case "university": return "Selectionnez votre universite";
      case "filiere": return selection.university?.name ?? "";
      case "level": return `${selection.university?.name} - ${selection.filiere?.name}`;
      case "ues": return `${selection.filiere?.name} - ${selection.level}`;
    }
  }

  const isLoading = step === "university" ? loadingUnis : step === "filiere" ? loadingFilieres : step === "ues" ? loadingUes : false;

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: topPadding + 12 }]}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </Pressable>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>{getTitle()}</Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {getSubtitle()}
          </Text>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.accent} />
        </View>
      ) : step === "university" ? (
        <FlatList
          data={universities}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [styles.listItem, pressed && styles.pressed]}
              onPress={() => {
                setUniversity(item);
                router.replace("/ue-list?step=filiere");
              }}
            >
              <View style={styles.listItemIcon}>
                <Ionicons name="business" size={22} color={Colors.primary} />
              </View>
              <View style={styles.listItemContent}>
                <Text style={styles.listItemTitle}>{item.name}</Text>
                <Text style={styles.listItemMeta}>{item.city}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
            </Pressable>
          )}
        />
      ) : step === "filiere" ? (
        <FlatList
          data={filieres}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="folder-open-outline" size={48} color={Colors.textTertiary} />
              <Text style={styles.emptyText}>Aucune filiere disponible</Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [styles.listItem, pressed && styles.pressed]}
              onPress={() => {
                setFiliere(item);
                router.replace("/ue-list?step=level");
              }}
            >
              <View style={styles.listItemIcon}>
                <Ionicons name="git-branch" size={22} color={Colors.accentDark} />
              </View>
              <View style={styles.listItemContent}>
                <Text style={styles.listItemTitle}>{item.name}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
            </Pressable>
          )}
        />
      ) : step === "level" ? (
        <FlatList
          data={levels}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [styles.listItem, pressed && styles.pressed]}
              onPress={() => {
                setLevel(item);
                router.replace("/ue-list?step=ues");
              }}
            >
              <View style={[styles.listItemIcon, { backgroundColor: item === "L1" ? "rgba(0,180,216,0.1)" : item === "L2" ? "rgba(16,185,129,0.1)" : "rgba(251,133,0,0.1)" }]}>
                <Ionicons
                  name="layers"
                  size={22}
                  color={item === "L1" ? Colors.accent : item === "L2" ? Colors.success : Colors.premiumDark}
                />
              </View>
              <View style={styles.listItemContent}>
                <Text style={styles.listItemTitle}>Licence {item.charAt(1)}</Text>
                <Text style={styles.listItemMeta}>
                  {item === "L1" ? "1ere annee" : item === "L2" ? "2eme annee" : "3eme annee"}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
            </Pressable>
          )}
        />
      ) : (
        <FlatList
          data={ues}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="book-outline" size={48} color={Colors.textTertiary} />
              <Text style={styles.emptyText}>Aucune UE disponible pour ce parcours</Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [styles.listItem, pressed && styles.pressed]}
              onPress={() =>
                router.push({
                  pathname: "/subjects",
                  params: { ueId: item.id, ueName: item.name, ueCode: item.code },
                })
              }
            >
              <View style={styles.ueCodeBadge}>
                <Text style={styles.ueCodeText}>{item.code}</Text>
              </View>
              <View style={styles.listItemContent}>
                <Text style={styles.listItemTitle}>{item.name}</Text>
                <Text style={styles.listItemMeta}>
                  Semestre {item.semester} - {item.credits} credits
                </Text>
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
  headerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: Colors.text,
  },
  headerSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    padding: 20,
    gap: 10,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 14,
    gap: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  listItemIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.surfaceAlt,
    justifyContent: "center",
    alignItems: "center",
  },
  listItemContent: {
    flex: 1,
  },
  listItemTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: Colors.text,
  },
  listItemMeta: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  ueCodeBadge: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    minWidth: 64,
    alignItems: "center",
  },
  ueCodeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 11,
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
