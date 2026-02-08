import { createContext, useContext, useState, useMemo, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AcademicSelection, University, Filiere } from "./types";

interface AcademicContextValue {
  selection: AcademicSelection;
  setUniversity: (u: University | null) => void;
  setFiliere: (f: Filiere | null) => void;
  setLevel: (l: string | null) => void;
  isComplete: boolean;
  reset: () => void;
}

const AcademicContext = createContext<AcademicContextValue | null>(null);
const SELECTION_KEY = "@examprep_selection";

export function AcademicProvider({ children }: { children: ReactNode }) {
  const [selection, setSelection] = useState<AcademicSelection>({
    university: null,
    filiere: null,
    level: null,
  });

  useEffect(() => {
    loadSelection();
  }, []);

  async function loadSelection() {
    try {
      const stored = await AsyncStorage.getItem(SELECTION_KEY);
      if (stored) {
        setSelection(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load selection", e);
    }
  }

  async function saveSelection(sel: AcademicSelection) {
    await AsyncStorage.setItem(SELECTION_KEY, JSON.stringify(sel));
  }

  function setUniversity(u: University | null) {
    const next = { university: u, filiere: null, level: null };
    setSelection(next);
    saveSelection(next);
  }

  function setFiliere(f: Filiere | null) {
    const next = { ...selection, filiere: f, level: null };
    setSelection(next);
    saveSelection(next);
  }

  function setLevel(l: string | null) {
    const next = { ...selection, level: l };
    setSelection(next);
    saveSelection(next);
  }

  function reset() {
    const next = { university: null, filiere: null, level: null };
    setSelection(next);
    saveSelection(next);
  }

  const isComplete = !!(selection.university && selection.filiere && selection.level);

  const value = useMemo(
    () => ({ selection, setUniversity, setFiliere, setLevel, isComplete, reset }),
    [selection, isComplete],
  );

  return <AcademicContext.Provider value={value}>{children}</AcademicContext.Provider>;
}

export function useAcademic() {
  const context = useContext(AcademicContext);
  if (!context) {
    throw new Error("useAcademic must be used within an AcademicProvider");
  }
  return context;
}
