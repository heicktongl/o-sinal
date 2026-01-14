
export interface UserState {
  neuralEnergy: number;      // Advancement vs Maintenance
  emotionalLoad: number;     // Reactive vs Choosing
  cognitiveStress: number;   // Rhythm Constant vs Irregular
  selfControl: number;       // Stop vs Automatic
  generalStability: number;  
}

export interface UIConfig {
  bgColor: string;
  textColor: string;
  accentColor: string;
  spacing: string;
  fontWeight: string;
  letterSpacing: string;
  opacity: string;
  contrast: string;
  blur: string;
  transitionSpeed: string;
  easing: string;
  borderRadius: string;
  breathingSpeed: string; // in seconds
}

export interface Question {
  id: string;
  text: string;
  choices: {
    label: string;
    impact: Partial<UserState>;
  }[];
}
