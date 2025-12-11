
export type UserMode = 'high-school' | 'college' | null;

export interface UserProfile {
  name: string;
  mode: UserMode;
  gradeOrYear: string;
  favoriteSubjects: string[];
  hobbies: string[];
}

export interface Question {
  id: number;
  text: string;
  type: 'interest' | 'personality' | 'cognitive';
  options?: string[]; // For multiple choice
  category?: string; // e.g., 'Realistic', 'Openness', 'Logic'
}

export interface AssessmentResult {
  interestScores: Record<string, number>;
  personalityScores: Record<string, number>;
  cognitiveScores: Record<string, number>;
  rawAnswers: Record<number, string | number>;
}

export interface CareerRecommendation {
  title: string;
  description: string;
  fitReason: string;
  matchScore: number; // 0-100
  skillsGap?: string[];
  roadmap: string[];
}

export interface GroundingChunk {
  web?: { uri: string; title: string };
  maps?: { uri: string; title: string; placeAnswerSources?: any };
}

export interface RadarDataPoint {
  subject: string;
  score: number;
  fullMark: number;
}

export interface AIAnalysisResult {
  recommendations: CareerRecommendation[];
  summary: string;
  strengths: string[];
  weaknesses: string[];
  radarData: RadarDataPoint[];
  timestamp?: string; // For history
  searchGrounding?: GroundingChunk[];
  mapsGrounding?: GroundingChunk[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}
