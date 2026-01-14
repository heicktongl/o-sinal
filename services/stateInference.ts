
import { UserState, UIConfig } from '../types';
import { FINAL_MESSAGES } from '../constants';

export const inferUIConfig = (state: UserState): UIConfig => {
  // Baseline: Minimalist Dark & Rounded
  let bgColor = 'bg-neutral-950';
  let textColor = 'text-neutral-300';
  let accentColor = 'border-neutral-800';
  let spacing = 'p-10';
  let fontWeight = 'font-light';
  let letterSpacing = 'tracking-normal';
  let opacity = 'opacity-100';
  let contrast = 'contrast-100';
  let blur = 'blur-0';
  let transitionSpeed = '1.5s';
  let easing = 'cubic-bezier(0.4, 0, 0.2, 1)';
  let borderRadius = 'rounded-[48px]'; // Very rounded as requested
  let breathingSpeed = '8s'; // Calm baseline

  // 1. COGNITIVE STRESS (Rhythm) -> Breathing Speed and Density
  if (state.cognitiveStress > 0.6) {
    breathingSpeed = '4s'; // Faster, more anxious breath
    spacing = 'p-8';
    fontWeight = 'font-medium';
    letterSpacing = 'tracking-tight';
  } else if (state.cognitiveStress < 0.3) {
    breathingSpeed = '12s'; // Deep, slow breath
    spacing = 'p-16';
    fontWeight = 'font-extralight';
    letterSpacing = 'tracking-[0.1em]';
  }

  // 2. EMOTIONAL LOAD (Reactivity) -> Contrast and Color
  if (state.emotionalLoad > 0.6) {
    bgColor = 'bg-black';
    contrast = 'contrast-80'; 
    textColor = 'text-zinc-500';
    accentColor = 'border-zinc-900';
  } else if (state.emotionalLoad < 0.3) {
    bgColor = 'bg-slate-950';
    contrast = 'contrast-110';
    textColor = 'text-slate-200';
  }

  // 3. NEURAL ENERGY (Advancement) -> Luminosity
  if (state.neuralEnergy < 0.4) {
    opacity = 'opacity-60';
    blur = 'blur-[0.5px]';
  } else if (state.neuralEnergy > 0.7) {
    opacity = 'opacity-100';
    textColor = 'text-white';
    transitionSpeed = '0.8s';
  }

  // 4. SELF CONTROL (Pause) -> Border Radius and Sharpness
  if (state.selfControl < 0.4) {
    borderRadius = 'rounded-[32px]'; // Less "perfect" curves when automatic
  } else if (state.selfControl > 0.7) {
    borderRadius = 'rounded-[64px]'; // Peak fluidity
  }

  return {
    bgColor,
    textColor,
    accentColor,
    spacing,
    fontWeight,
    letterSpacing,
    opacity,
    contrast,
    blur,
    transitionSpeed,
    easing,
    borderRadius,
    breathingSpeed
  };
};

export const getFinalMessage = (state: UserState): string => {
  const messageObj = FINAL_MESSAGES.find(m => m.condition(state));
  return messageObj ? messageObj.text : 'Estado em calibração.';
};
