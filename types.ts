
export enum ProficiencyLevel {
  B1 = 'B1',
  B2 = 'B2',
  C1 = 'C1',
  C2 = 'C2',
}

export enum Stance {
  POUR = 'Pour',
  CONTRE = 'Contre',
}

export interface Argument {
  fr: string;
  cn: string;
}

export interface StudySection {
  title: string;
  thesis: Argument;
  points: Argument[];
}

export interface StudyResponse {
  sections: StudySection[];
}

export interface WordEntry {
  id: string;
  lemma: string; // The root form
  original: string; // The text selected
  pos: string; // Part of speech
  definition_cn: string;
  examples: Argument[]; // Reusing Argument interface for FR/CN pair
  synonyms: string[];
  dateAdded: number;
}

export interface ExpressionEntry {
  id: string;
  fr: string;
  cn: string;
  dateAdded: number;
}

export interface SearchResult {
  explanation: string;
  pos: string;
  examples: Argument[];
  synonyms: string[];
  collocations: Argument[];
}

export interface StoryResult {
  title_fr: string;
  title_cn: string;
  content_fr: string;
  content_cn: string;
  highlighted_words: string[];
}
