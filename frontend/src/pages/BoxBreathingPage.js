import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Slider } from '../components/ui/slider';
import { MainLayout } from '../components/MainLayout';
import { Play, Pause, RotateCcw } from 'lucide-react';

const PHASE_DURATION = 4; // 4 seconds per phase
const TOTAL_CYCLE_TIME = PHASE_DURATION * 4; // 16 seconds per cycle

export default function BoxBreathingPage() {
  const { t, language } = useLanguage();
  
  const [isActive, setIsActive] = useState(false);
  const [totalElapsed, setTotalElapsed] = useState(0);
  const [targetCycles, setTargetCycles] = useState(4);
  const [useCustomDuration, setUseCustomDuration] = useState(false);
  const [customDuration, setCustomDuration] = useState(5);
  
  const intervalRef = useRef(null);
  const startTimeRef = useRef(null);

  // Calculate current state from total elapsed time
  const getState = useCallback((elapsed) => {
    const cyclePosition = elapsed % TOTAL_CYCLE_TIME; // 0-15 seconds within current cycle
    const phaseIndex = Math.floor(cyclePosition / PHASE_DURATION); // 0, 1, 2, or 3
    const secondInPhase = (cyclePosition % PHASE_DURATION) + 1; // 1, 2, 3, or 4
    const completedCycles = Math.floor(elapsed / TOTAL_CYCLE_TIME);
    
    return { phaseIndex, secondInPhase, completedCycles };
  }, []);

  const state = getState(totalElapsed);
  
  const phaseLabels = [
    { en: 'Inhale', ar: 'شهيق' },
    { en: 'Hold', ar: 'احتفظ' },
    { en: 'Exhale', ar: 'زفير' },
    { en: 'Wait', ar: 'انتظر' },
  ];

  // Timer effect
  useEffect(() => {
    if (!isActive) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    startTimeRef.current = Date.now() - (totalElapsed * 1000);

    intervalRef.current = setInterval(() => {
      const now = Date.now();
      const elapsed = Math.floor((now - startTimeRef.current) / 1000);
      
      setTotalElapsed(elapsed);
      
      // Check stopping conditions
      const currentState = getState(elapsed);
      
      if (!useCustomDuration && currentState.completedCycles >= targetCycles) {
        setIsActive(false);
        return;
      }
      
      if (useCustomDuration && elapsed >= customDuration * 60) {
        setIsActive(false);
        return;
      }
    }, 100); // Update every 100ms for smoother display

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isActive, targetCycles, useCustomDuration, customDuration, getState, totalElapsed]);

  const startBreathing = () => {
    setTotalElapsed(0);
    startTimeRef.current = Date.now();
    setIsActive(true);
  };

  const stopBreathing = () => {
    setIsActive(false);
  };

  const resetBreathing = () => {
    setIsActive(false);
    setTotalElapsed(0);
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const currentPhase = phaseLabels[state.phaseIndex];
  const phaseLabel = language === 'ar' ? currentPhase.ar : currentPhase.en;

  // Progress for current phase side (0-100%)
  const progress = isActive ? (state.secondInPhase / PHASE_DURATION) * 100 : 0;

  return (
    <MainLayout>
      <div className="min-h-screen flex flex-col items-center justify-center p-8" data-testid="breathing-page">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl sm:text-5xl font-light text-[#F5F0E6] mb-4">
            {t('boxBreathing')}
          </h1>
          <p className="text-lg text-[#8A857A]">
            {t('boxBreathingSubtitle')}
          </p>
        </motion.div>

        {/* Box Breathing Visualization */}
        <div className="relative w-72 h-72 sm:w-80 sm:h-80 mb-8">
          <div className="absolute inset-0">
            {/* Background Box */}
            <div className="absolute inset-4 border-2 border-[#24221F] rounded-lg" />
            
            {/* Progress Lines SVG */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
              {/* Base lines */}
              <line x1="10" y1="10" x2="90" y2="10" stroke="#24221F" strokeWidth="2" strokeLinecap="round" />
              <line x1="90" y1="10" x2="90" y2="90" stroke="#24221F" strokeWidth="2" strokeLinecap="round" />
              <line x1="90" y1="90" x2="10" y2="90" stroke="#24221F" strokeWidth="2" strokeLinecap="round" />
              <line x1="10" y1="90" x2="10" y2="10" stroke="#24221F" strokeWidth="2" strokeLinecap="round" />
              
              {/* Completed phase lines (dimmer gold) */}
              {state.phaseIndex > 0 && (
                <line x1="10" y1="10" x2="90" y2="10" stroke="#5A5650" strokeWidth="3" strokeLinecap="round" />
              )}
              {state.phaseIndex > 1 && (
                <line x1="90" y1="10" x2="90" y2="90" stroke="#5A5650" strokeWidth="3" strokeLinecap="round" />
              )}
              {state.phaseIndex > 2 && (
                <line x1="90" y1="90" x2="10" y2="90" stroke="#5A5650" strokeWidth="3" strokeLinecap="round" />
              )}
              
              {/* Active phase progress line (bright gold) */}
              {state.phaseIndex === 0 && isActive && (
                <line
                  x1="10" y1="10"
                  x2={10 + (80 * progress / 100)}
                  y2="10"
                  stroke="#C4A77D"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              )}
              {state.phaseIndex === 1 && isActive && (
                <line
                  x1="90" y1="10"
                  x2="90"
                  y2={10 + (80 * progress / 100)}
                  stroke="#C4A77D"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              )}
              {state.phaseIndex === 2 && isActive && (
                <line
                  x1="90" y1="90"
                  x2={90 - (80 * progress / 100)}
                  y2="90"
                  stroke="#C4A77D"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              )}
              {state.phaseIndex === 3 && isActive && (
                <line
                  x1="10" y1="90"
                  x2="10"
                  y2={90 - (80 * progress / 100)}
                  stroke="#C4A77D"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              )}

              {/* Corner dots */}
              <circle cx="10" cy="10" r="4" fill={isActive ? "#C4A77D" : "#24221F"} />
              <circle cx="90" cy="10" r="4" fill={state.phaseIndex >= 1 ? "#C4A77D" : "#24221F"} />
              <circle cx="90" cy="90" r="4" fill={state.phaseIndex >= 2 ? "#C4A77D" : "#24221F"} />
              <circle cx="10" cy="90" r="4" fill={state.phaseIndex >= 3 ? "#C4A77D" : "#24221F"} />
            </svg>

            {/* Phase Labels */}
            <div className={`absolute -top-8 left-1/2 -translate-x-1/2 text-sm font-medium transition-colors ${state.phaseIndex === 0 && isActive ? 'text-[#C4A77D]' : 'text-[#5A5650]'}`}>
              {language === 'ar' ? 'شهيق' : 'Inhale'}
            </div>
            <div className={`absolute top-1/2 -right-16 -translate-y-1/2 text-sm font-medium transition-colors ${state.phaseIndex === 1 && isActive ? 'text-[#C4A77D]' : 'text-[#5A5650]'}`}>
              {language === 'ar' ? 'احتفظ' : 'Hold'}
            </div>
            <div className={`absolute -bottom-8 left-1/2 -translate-x-1/2 text-sm font-medium transition-colors ${state.phaseIndex === 2 && isActive ? 'text-[#C4A77D]' : 'text-[#5A5650]'}`}>
              {language === 'ar' ? 'زفير' : 'Exhale'}
            </div>
            <div className={`absolute top-1/2 -left-14 -translate-y-1/2 text-sm font-medium transition-colors ${state.phaseIndex === 3 && isActive ? 'text-[#C4A77D]' : 'text-[#5A5650]'}`}>
              {language === 'ar' ? 'انتظر' : 'Wait'}
            </div>

            {/* Center Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {isActive ? (
                <>
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={`${state.phaseIndex}-${state.secondInPhase}`}
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      transition={{ duration: 0.15 }}
                      className="text-7xl sm:text-8xl font-light text-[#C4A77D]"
                    >
                      {state.secondInPhase}
                    </motion.span>
                  </AnimatePresence>
                  
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={state.phaseIndex}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="text-xl text-[#F5F0E6] mt-2"
                    >
                      {phaseLabel}
                    </motion.span>
                  </AnimatePresence>
                </>
              ) : (
                <span className="text-2xl text-[#8A857A]">
                  {language === 'ar' ? 'جاهز' : 'Ready'}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        {isActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-8 mb-8"
          >
            <div className="text-center">
              <p className="text-2xl text-[#C4A77D]">{state.completedCycles}</p>
              <p className="text-sm text-[#8A857A]">{t('cycles')}</p>
            </div>
            <div className="text-center">
              <p className="text-2xl text-[#C4A77D] font-mono">{formatTime(totalElapsed)}</p>
              <p className="text-sm text-[#8A857A]">{t('duration')}</p>
            </div>
          </motion.div>
        )}

        {/* Controls */}
        {!isActive ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md space-y-6"
          >
            {/* Mode Toggle */}
            <div className="flex gap-2 p-1 bg-[#141311] rounded-xl">
              <button
                onClick={() => setUseCustomDuration(false)}
                className={`flex-1 py-3 rounded-lg transition-all ${!useCustomDuration ? 'bg-[#C4A77D]/20 text-[#C4A77D]' : 'text-[#8A857A]'}`}
              >
                {t('cycles')}
              </button>
              <button
                onClick={() => setUseCustomDuration(true)}
                className={`flex-1 py-3 rounded-lg transition-all ${useCustomDuration ? 'bg-[#C4A77D]/20 text-[#C4A77D]' : 'text-[#8A857A]'}`}
              >
                {t('duration')}
              </button>
            </div>

            {/* Slider */}
            <div className="p-6 bg-[#141311] rounded-3xl">
              {!useCustomDuration ? (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <label className="text-sm text-[#8A857A]">{t('cycles')}</label>
                    <span className="text-lg text-[#C4A77D]">{targetCycles}</span>
                  </div>
                  <Slider
                    value={[targetCycles]}
                    min={1}
                    max={20}
                    step={1}
                    onValueChange={(value) => setTargetCycles(value[0])}
                    data-testid="cycles-slider"
                  />
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <label className="text-sm text-[#8A857A]">{t('duration')}</label>
                    <span className="text-lg text-[#C4A77D]">{customDuration} min</span>
                  </div>
                  <Slider
                    value={[customDuration]}
                    min={1}
                    max={30}
                    step={1}
                    onValueChange={(value) => setCustomDuration(value[0])}
                    data-testid="duration-slider"
                  />
                </>
              )}
            </div>

            {/* Breathing Pattern Info */}
            <div className="p-4 bg-[#141311] rounded-2xl">
              <div className="flex items-center justify-center gap-2 text-sm flex-wrap">
                <span className="text-[#C4A77D] font-medium">4s</span>
                <span className="text-[#F5F0E6]">{language === 'ar' ? 'شهيق' : 'Inhale'}</span>
                <span className="text-[#4A4743]">→</span>
                <span className="text-[#C4A77D] font-medium">4s</span>
                <span className="text-[#F5F0E6]">{language === 'ar' ? 'احتفظ' : 'Hold'}</span>
                <span className="text-[#4A4743]">→</span>
                <span className="text-[#C4A77D] font-medium">4s</span>
                <span className="text-[#F5F0E6]">{language === 'ar' ? 'زفير' : 'Exhale'}</span>
                <span className="text-[#4A4743]">→</span>
                <span className="text-[#C4A77D] font-medium">4s</span>
                <span className="text-[#F5F0E6]">{language === 'ar' ? 'انتظر' : 'Wait'}</span>
              </div>
            </div>

            <Button
              onClick={startBreathing}
              className="w-full h-14 bg-[#C4A77D] hover:bg-[#C4A77D]/90 text-[#0A0908] rounded-full text-lg btn-glow"
              data-testid="start-breathing-btn"
            >
              <Play className="w-5 h-5 me-2" />
              {t('startBreathing')}
            </Button>
          </motion.div>
        ) : (
          <div className="flex gap-4">
            <Button
              onClick={stopBreathing}
              variant="outline"
              className="h-12 px-8 border-white/10 text-[#8A857A] hover:text-[#F5F0E6] rounded-full"
              data-testid="stop-breathing-btn"
            >
              <Pause className="w-5 h-5 me-2" />
              {t('endSession')}
            </Button>
            <Button
              onClick={resetBreathing}
              variant="ghost"
              size="icon"
              className="h-12 w-12 text-[#8A857A] hover:text-[#F5F0E6] rounded-full"
              data-testid="reset-breathing-btn"
            >
              <RotateCcw className="w-5 h-5" />
            </Button>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
