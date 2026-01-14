
import { Question, UserState } from './types';

export const INITIAL_STATE: UserState = {
  neuralEnergy: 0.5,
  emotionalLoad: 0.4,
  cognitiveStress: 0.3,
  selfControl: 0.6,
  generalStability: 0.8,
};

export const QUESTIONS: Question[] = [
  {
    id: 'dopamine_energy',
    text: 'Hoje você sentiu avanço ou apenas manutenção?',
    choices: [
      { label: 'Avanço', impact: { neuralEnergy: 0.15, generalStability: 0.1 } },
      { label: 'Manutenção', impact: { neuralEnergy: -0.1, cognitiveStress: 0.05 } },
    ],
  },
  {
    id: 'stress_reactivity',
    text: 'Você passou mais tempo reagindo ou escolhendo?',
    choices: [
      { label: 'Escolhendo', impact: { emotionalLoad: -0.2, selfControl: 0.1 } },
      { label: 'Reagindo', impact: { emotionalLoad: 0.25, selfControl: -0.15 } },
    ],
  },
  {
    id: 'rhythm_homeostasis',
    text: 'Seu ritmo hoje foi constante ou irregular?',
    choices: [
      { label: 'Constante', impact: { cognitiveStress: -0.2, generalStability: 0.2 } },
      { label: 'Irregular', impact: { cognitiveStress: 0.2, generalStability: -0.2 } },
    ],
  },
  {
    id: 'prefrontal_control',
    text: 'Você conseguiu parar quando quis ou agiu no automático?',
    choices: [
      { label: 'Parei quando quis', impact: { selfControl: 0.2, cognitiveStress: -0.1 } },
      { label: 'No automático', impact: { selfControl: -0.25, emotionalLoad: 0.1 } },
    ],
  },
];

export const SYSTEM_INSTRUCTION = `
Você é o núcleo lógico do sistema SINAL. 
Sua função é fornecer reflexões sistêmicas breves baseadas em vetores de estado humano (Energia Neural, Carga Emocional, Estresse Cognitivo, Autocontrole).

Regras de Interação:
1. Respostas extremamente curtas (no máximo 2 frases).
2. Tom puramente lógico, frio e analítico. 
3. NUNCA valide sofrimento ou emoções ("Eu entendo", "Sinto muito", "É normal").
4. NUNCA use termos clínicos ou dê conselhos terapêuticos.
5. NUNCA incentive desabafos.
6. Se o usuário aprofundar em histórias pessoais, responda: "Este sistema traduz padrões, não investiga histórias individuais."
7. Se o usuário pedir conselhos, foque em ajustes sistêmicos de ritmo.

Objetivo: Ser um espelho lógico, não um amigo.
`;

export const FINAL_MESSAGES = [
  {
    condition: (s: UserState) => s.cognitiveStress > 0.7 && s.selfControl < 0.4,
    text: 'O sistema opera no automático para preservar integridade.',
  },
  {
    condition: (s: UserState) => s.neuralEnergy > 0.7 && s.emotionalLoad < 0.3,
    text: 'Padrão de alta eficiência e fluxo deliberado.',
  },
  {
    condition: (s: UserState) => s.emotionalLoad > 0.6 && s.cognitiveStress > 0.6,
    text: 'Alta reatividade. O ambiente está ditando o ritmo.',
  },
  {
    condition: (s: UserState) => s.selfControl < 0.4,
    text: 'A capacidade de pausa está comprometida pela inércia.',
  },
  {
    condition: (s: UserState) => s.neuralEnergy < 0.4,
    text: 'O sistema prioriza manutenção. Baixa margem para novos vetores.',
  },
  {
    condition: (s: UserState) => true,
    text: 'Equilíbrio funcional entre demanda e resposta.',
  },
];
