export type Language = 'english' | 'spanish' | 'french' | 'arabic';

export interface InstructionStep {
  id: string;
  english: string;
  translations: Record<Exclude<Language, 'english'>, string>;
}

export interface AppState {
  currentLanguage: Language;
  currentStepIndex: number;
}
