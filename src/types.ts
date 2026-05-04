export type LearningStyle = 'visual' | 'auditory' | 'kinesthetic';

export interface VARKScores {
  visual: number;
  auditory: number;
  kinesthetic: number;
}

export interface UserProfile {
  name: string;
  varkScores: VARKScores;
  dominantStyle: LearningStyle;
}

export interface Course {
  id: string;
  name: string;
  subject: string;
  progress: number;
  icon: string;
  sinifId?: number;
  urlKod?: string;
}

export interface Kazanim {
  id: number;
  metin: string;
}

export interface Unite {
  id: number;
  baslik: string;
  kazanimlar: Kazanim[];
}

export interface CurriculumCourseDetail {
  id: number;
  baslik: string;
  kod: string;
  urlKod: string;
  ikon?: string;
  sinifId: number;
  uniteler: Unite[];
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: { label: string; value: LearningStyle }[];
}
