
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { UserState, UIConfig } from './types';
import { INITIAL_STATE, QUESTIONS, SYSTEM_INSTRUCTION, FINAL_MESSAGES } from './constants';
import { inferUIConfig, getFinalMessage } from './services/stateInference';
import Logo from './components/Logo';

const App: React.FC = () => {
  const [step, setStep] = useState<'intro' | 'assessment' | 'calculating' | 'reflection'>('intro');
  const [state, setState] = useState<UserState>(INITIAL_STATE);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [ui, setUi] = useState<UIConfig>(inferUIConfig(INITIAL_STATE));
  const [inquiryResponse, setInquiryResponse] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [isObserverMode, setIsObserverMode] = useState(false);
  
  const lastActionTime = useRef<number>(Date.now());

  useEffect(() => {
    setUi(inferUIConfig(state));
  }, [state]);

  const handleStart = () => {
    lastActionTime.current = Date.now();
    if (isObserverMode) {
      setStep('reflection');
    } else {
      setStep('assessment');
    }
  };

  const applyStateImpact = (impact: Partial<UserState>) => {
    const now = Date.now();
    const responseTime = now - lastActionTime.current;
    lastActionTime.current = now;

    const speedImpact: Partial<UserState> = {};
    if (responseTime < 1200) speedImpact.cognitiveStress = 0.04;
    if (responseTime > 8000) speedImpact.neuralEnergy = -0.02;

    setState(prev => {
      const newState = { ...prev };
      const combined = { ...impact, ...speedImpact };
      (Object.keys(combined) as (keyof UserState)[]).forEach(key => {
        newState[key] = Math.max(0, Math.min(1, (newState[key] || 0.5) + (combined[key] || 0)));
      });
      return newState;
    });
  };

  const handleAnswer = (impact: Partial<UserState>) => {
    applyStateImpact(impact);
    if (currentQuestionIndex < QUESTIONS.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setStep('calculating');
      setTimeout(() => setStep('reflection'), 2500);
    }
  };

  const handleSytemicInquiry = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!userInput.trim() || isTyping || isObserverMode) return;

    setIsTyping(true);
    const query = userInput;
    setUserInput('');

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: query,
        config: {
          systemInstruction: `${SYSTEM_INSTRUCTION}\nEstado Atual: ${JSON.stringify(state)}`,
          maxOutputTokens: 100,
          temperature: 0.2,
        },
      });

      setInquiryResponse(response.text || "Sem resposta sistêmica.");
      applyStateImpact({ cognitiveStress: 0.02, selfControl: 0.01 });
    } catch (err) {
      setInquiryResponse("Falha na conexão lógica. Tente novamente.");
    } finally {
      setIsTyping(false);
    }
  };

  const dynamicStyles = {
    transitionDuration: ui.transitionSpeed,
    transitionTimingFunction: ui.easing,
    letterSpacing: ui.letterSpacing,
    filter: `${ui.blur} ${ui.contrast}`,
  };

  const breathingStyle = {
    animation: `breath ${ui.breathingSpeed} ease-in-out infinite`,
  };

  const renderIntro = () => (
    <div className={`max-w-md w-full animate-fade-in flex flex-col items-center z-10 transition-opacity duration-1000 ${isObserverMode && step !== 'intro' ? 'opacity-0' : 'opacity-100'}`}>
      <Logo />
      <h1 className={`${ui.fontWeight} text-2xl mb-6 text-center leading-relaxed`} style={dynamicStyles}>
        {isObserverMode ? 'Espelho Silencioso.' : 'Espaço de Calibração.'}
      </h1>
      <p className="opacity-30 text-xs mb-12 text-center max-w-xs font-light tracking-[0.2em] leading-relaxed">
        {isObserverMode 
          ? 'O sistema apenas reflete. Sem perguntas, sem diálogos.' 
          : 'Padrões neurais traduzidos em design. Menos interpretação. Mais clareza.'}
      </p>
      <button
        onClick={handleStart}
        className={`px-12 py-4 border ${ui.accentColor} ${ui.borderRadius} text-[10px] uppercase tracking-[0.4em] hover:bg-white hover:text-black transition-all duration-1000 ease-in-out bg-transparent`}
      >
        Entrar
      </button>
    </div>
  );

  const renderAssessment = () => (
    <div className="max-w-xl w-full flex flex-col items-center animate-fade-in px-6 z-10">
      <Logo active />
      <div className="mb-20 text-center min-h-[120px] flex items-center justify-center">
        <h2 className={`${ui.fontWeight} text-xl md:text-2xl leading-relaxed`} style={dynamicStyles}>
          {QUESTIONS[currentQuestionIndex].text}
        </h2>
      </div>
      <div className="flex flex-col gap-5 w-full max-w-sm">
        {QUESTIONS[currentQuestionIndex].choices.map((choice, idx) => (
          <button
            key={idx}
            onClick={() => handleAnswer(choice.impact)}
            className={`px-8 py-6 border ${ui.accentColor} ${ui.borderRadius} text-xs uppercase tracking-[0.2em] hover:border-white transition-all duration-700 bg-transparent`}
            style={dynamicStyles}
          >
            {choice.label}
          </button>
        ))}
      </div>
      <div className="mt-20 text-[9px] mono opacity-10 uppercase tracking-[0.5em]">
        Padrão {currentQuestionIndex + 1} / {QUESTIONS.length}
      </div>
    </div>
  );

  const renderCalculating = () => (
    <div className="flex flex-col items-center gap-10 z-10">
      <Logo />
      <div className="flex gap-4">
        {[0, 1, 2].map(i => (
          <div key={i} className="w-2 h-2 bg-current rounded-full animate-pulse" style={{ animationDelay: `${i * 0.3}s`, opacity: 0.15 }} />
        ))}
      </div>
      <p className="mono text-[9px] opacity-20 uppercase tracking-[0.6em]">Consolidando Reflexo</p>
    </div>
  );

  const renderReflection = () => (
    <div className="max-w-2xl w-full flex flex-col items-center text-center animate-fade-in px-6 z-10 transition-all duration-1000">
      <Logo active />
      
      {/* Diálogo e Mensagens (Ocultos no Modo Observador) */}
      <div className={`transition-all duration-1000 w-full flex flex-col items-center ${isObserverMode ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'}`}>
        <div className="mb-12 min-h-[160px] flex flex-col items-center justify-center">
          <h2 className={`${ui.fontWeight} text-2xl md:text-4xl leading-tight mb-10`} style={dynamicStyles}>
            “{getFinalMessage(state)}”
          </h2>
          
          <div className="min-h-[60px] max-w-md w-full">
            {isTyping ? (
              <div className="flex justify-center gap-2 opacity-20 animate-pulse">
                <div className="w-1 h-1 bg-current rounded-full" />
                <div className="w-1 h-1 bg-current rounded-full" />
              </div>
            ) : inquiryResponse ? (
              <p className="text-sm opacity-50 font-light leading-relaxed italic animate-fade-in" style={dynamicStyles}>
                {inquiryResponse}
              </p>
            ) : (
              <p className="text-[10px] opacity-20 uppercase tracking-[0.2em]">O sistema aguarda sonda sistêmica.</p>
            )}
          </div>
        </div>

        <form onSubmit={handleSytemicInquiry} className="w-full max-w-md mb-12">
          <div className={`flex items-center border ${ui.accentColor} ${ui.borderRadius} overflow-hidden p-1 focus-within:border-white transition-all`}>
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Sonda lógica..."
              className="flex-1 bg-transparent px-6 py-4 text-sm focus:outline-none placeholder:opacity-20 font-light"
            />
            <button 
              type="submit"
              className="px-6 py-4 text-[10px] uppercase tracking-widest opacity-30 hover:opacity-100 transition-opacity"
            >
              Sondar
            </button>
          </div>
        </form>

        <div className="flex flex-col items-center gap-8 mb-12">
          <div className="text-[10px] opacity-30 uppercase tracking-[0.3em] font-light max-w-xs leading-loose">
            Interface de reflexão assistida. Respostas curtas, lógicas, sem desvios emocionais.
          </div>
          
          <button
            onClick={() => window.location.reload()}
            className="text-[9px] uppercase tracking-[0.5em] opacity-10 hover:opacity-40 transition-all duration-1000"
          >
            Encerrar e aplicar clareza
          </button>
        </div>
      </div>

      {/* Placeholder visual para o Modo Observador quando o conteúdo some */}
      {isObserverMode && (
        <div className="animate-fade-in mt-12">
          <p className="text-[9px] mono opacity-10 uppercase tracking-[0.8em]">Observação Ativa</p>
        </div>
      )}
    </div>
  );

  return (
    <div 
      className={`min-h-screen w-full flex items-center justify-center ${ui.bgColor} ${ui.textColor} ${ui.spacing} ${ui.opacity} transition-all overflow-hidden relative`}
      style={dynamicStyles}
    >
      {/* Background Breathing Animation */}
      <div 
        className="absolute inset-0 pointer-events-none z-0 flex items-center justify-center opacity-10"
        style={breathingStyle}
      >
        <div className={`w-[80vw] h-[80vw] border-2 border-current ${ui.borderRadius} blur-3xl`} />
      </div>

      {step === 'intro' && renderIntro()}
      {step === 'assessment' && renderAssessment()}
      {step === 'calculating' && renderCalculating()}
      {step === 'reflection' && renderReflection()}

      {/* Modo Observador Toggle (Visível em Intro e Reflection) */}
      {(step === 'intro' || step === 'reflection') && (
        <button
          onClick={() => {
            setIsObserverMode(!isObserverMode);
            // Se estiver na intro e ativar, a experiência muda o texto.
            // Se estiver na reflection, os elementos somem.
          }}
          className="fixed bottom-10 right-10 text-[8px] mono uppercase tracking-[0.4em] opacity-20 hover:opacity-100 transition-opacity z-50 p-4 border border-transparent hover:border-current rounded-full"
        >
          {isObserverMode ? 'Ativar Diálogo' : 'Só Observar'}
        </button>
      )}

      <style>{`
        @keyframes breath {
          0% { transform: scale(0.9); opacity: 0.05; }
          50% { transform: scale(1.1); opacity: 0.15; }
          100% { transform: scale(0.9); opacity: 0.05; }
        }
      `}</style>
    </div>
  );
};

export default App;
