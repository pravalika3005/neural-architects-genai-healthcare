
export enum RiskLevel {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High'
}

export enum UrgencyLevel {
  NONE = 'None',
  MONITOR = 'Monitor at Home',
  VISIT_SOON = 'Visit Doctor Soon',
  IMMEDIATE = 'Seek Immediate Medical Attention'
}

export interface SymptomAnalysis {
  possibleConditions: string;
  riskLevel: RiskLevel;
  severityExplanation: string;
  recommendedActions: string;
  urgencyLevel: UrgencyLevel;
  preventiveAdvice: string;
  voiceFriendlySummary: string;
  emergencyWarningSigns: string;
  confidenceLevel: 'Low' | 'Moderate' | 'High';
  medicalDisclaimer: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  analysis?: SymptomAnalysis;
}
