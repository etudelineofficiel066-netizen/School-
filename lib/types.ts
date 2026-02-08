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

export interface UserProfile {
  id: string;
  email: string;
  isPremium: boolean;
}

export interface AcademicSelection {
  university: University | null;
  filiere: Filiere | null;
  level: string | null;
}
