export interface University {
  id: string;
  name: string;
  city: string;
}

export interface Filiere {
  id: string;
  name: string;
  universityId: string;
}

export interface UE {
  id: string;
  code: string;
  name: string;
  filiereId: string;
  level: string;
  semester: number;
  credits: number;
}

export interface Subject {
  id: string;
  ueId: string;
  year: string;
  session: string;
  sujetUrl: string;
  corrigeUrl: string;
  isPremium: boolean;
}

export const universities: University[] = [
  { id: "u1", name: "Universite Cheikh Anta Diop", city: "Dakar" },
  { id: "u2", name: "Universite Gaston Berger", city: "Saint-Louis" },
  { id: "u3", name: "Universite Assane Seck", city: "Ziguinchor" },
  { id: "u4", name: "Universite de Thies", city: "Thies" },
];

export const filieres: Filiere[] = [
  { id: "f1", name: "Informatique", universityId: "u1" },
  { id: "f2", name: "Mathematiques", universityId: "u1" },
  { id: "f3", name: "Physique-Chimie", universityId: "u1" },
  { id: "f4", name: "Droit", universityId: "u1" },
  { id: "f5", name: "Sciences Economiques", universityId: "u1" },
  { id: "f6", name: "Informatique", universityId: "u2" },
  { id: "f7", name: "Mathematiques Appliquees", universityId: "u2" },
  { id: "f8", name: "Economie", universityId: "u2" },
  { id: "f9", name: "Informatique", universityId: "u3" },
  { id: "f10", name: "Biologie", universityId: "u3" },
  { id: "f11", name: "Informatique", universityId: "u4" },
  { id: "f12", name: "Genie Civil", universityId: "u4" },
];

export const ues: UE[] = [
  { id: "ue1", code: "INF101", name: "Algorithmique I", filiereId: "f1", level: "L1", semester: 1, credits: 6 },
  { id: "ue2", code: "INF102", name: "Architecture des Ordinateurs", filiereId: "f1", level: "L1", semester: 1, credits: 4 },
  { id: "ue3", code: "INF103", name: "Programmation C", filiereId: "f1", level: "L1", semester: 2, credits: 6 },
  { id: "ue4", code: "INF104", name: "Bases de Donnees", filiereId: "f1", level: "L1", semester: 2, credits: 4 },
  { id: "ue5", code: "INF201", name: "Structures de Donnees", filiereId: "f1", level: "L2", semester: 1, credits: 6 },
  { id: "ue6", code: "INF202", name: "Reseaux Informatiques", filiereId: "f1", level: "L2", semester: 1, credits: 4 },
  { id: "ue7", code: "INF203", name: "Programmation Orientee Objet", filiereId: "f1", level: "L2", semester: 2, credits: 6 },
  { id: "ue8", code: "INF204", name: "Systemes d'Exploitation", filiereId: "f1", level: "L2", semester: 2, credits: 4 },
  { id: "ue9", code: "MAT101", name: "Analyse Mathematique I", filiereId: "f2", level: "L1", semester: 1, credits: 6 },
  { id: "ue10", code: "MAT102", name: "Algebre Lineaire", filiereId: "f2", level: "L1", semester: 1, credits: 6 },
  { id: "ue11", code: "MAT201", name: "Analyse Mathematique II", filiereId: "f2", level: "L2", semester: 1, credits: 6 },
  { id: "ue12", code: "MAT202", name: "Probabilites et Statistiques", filiereId: "f2", level: "L2", semester: 1, credits: 6 },
  { id: "ue13", code: "PHY101", name: "Mecanique du Point", filiereId: "f3", level: "L1", semester: 1, credits: 6 },
  { id: "ue14", code: "PHY102", name: "Thermodynamique", filiereId: "f3", level: "L1", semester: 2, credits: 6 },
  { id: "ue15", code: "DRT101", name: "Introduction au Droit", filiereId: "f4", level: "L1", semester: 1, credits: 6 },
  { id: "ue16", code: "DRT102", name: "Droit Constitutionnel", filiereId: "f4", level: "L1", semester: 2, credits: 6 },
  { id: "ue17", code: "ECO101", name: "Microeconomie I", filiereId: "f5", level: "L1", semester: 1, credits: 6 },
  { id: "ue18", code: "ECO102", name: "Macroeconomie I", filiereId: "f5", level: "L1", semester: 2, credits: 6 },
  { id: "ue19", code: "INF101", name: "Algorithmique I", filiereId: "f6", level: "L1", semester: 1, credits: 6 },
  { id: "ue20", code: "INF201", name: "Programmation Web", filiereId: "f6", level: "L2", semester: 1, credits: 6 },
];

const samplePdfUrl = "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";

export const subjects: Subject[] = [];

for (const ue of ues) {
  const years = ["2021-2022", "2022-2023", "2023-2024", "2024-2025"];
  const sessions = ["Session Normale", "Session de Rattrapage"];
  for (const year of years) {
    for (const session of sessions) {
      subjects.push({
        id: `sub_${ue.id}_${year}_${session.replace(/\s/g, "_")}`,
        ueId: ue.id,
        year,
        session,
        sujetUrl: samplePdfUrl,
        corrigeUrl: samplePdfUrl,
        isPremium: true,
      });
    }
  }
}
