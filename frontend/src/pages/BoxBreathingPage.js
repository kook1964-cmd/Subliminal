import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Slider } from '../components/ui/slider';
import { MainLayout } from '../components/MainLayout';
import { Play, Pause, RotateCcw } from 'lucide-react';

const PHASE_DURATION = 4; // 4 seconds per phase
const PHASES = [
  { key: 'inhale', labelEn: 'Inhale', labelAr: 'شهيق' },
  { key: 'hold1', labelEn: 'Hold', labelAr: 'احتفظ' },
  { key: 'exhale', labelEn: 'Exhale', labelAr: 'زفير' },
  { key: 'hold2', labelEn: 'Wait', labelAr: 'انتظر' },
];

export default function BoxBreathingPage() {
  const { t, language } = useLanguage();
  
  const [isActive, setIsActive] = useState(false);
  const [currentPhase, setCurrentPhase] = useState(0);
  const [secondsInPhase, setSecondsInPhase] = useState(0);
  const [cycles, setCycles] = useState(4);
  const [completedCycles, setCompletedCycles] = useState(0);
  const [useCustomDuration, setUseCustomDuration] = useState(false);
  const [customDuration, setCustomDuration] = useState(5); // minutes
  const [elapsedTime, setElapsedTime] = useState(0);
  
  const timerRef = useRef(null);

  useEffect(() => {
    if (!isActive) return;

    timerRef.current = setInterval(() => {
      setSecondsInPhase(prev => {
        const next = prev + 1;
        if (next >= PHASE_DURATION) {
          // Move to next phase
          setCurrentPhase(phase => {
            const nextPhase = (phase + 1) % 4;
            if (nextPhase === 0) {
              // Completed a full cycle
              setCompletedCycles(c => {
                const newCount = c + 1;
                if (!useCustomDuration && newCount >= cycles) {
                  setIsActive(false);
                }
                return newCount;
              });
            }
            return nextPhase;
          });
          return 0;
        }
        return next;
      });
      
      setElapsedTime(prev => {
        const next = prev + 1;
        if (useCustomDuration && next >= customDuration * 60) {
          setIsActive(false);
        }
        return next;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, cycles, useCustomDuration, customDuration]);

  const startBreathing = () => {
    setIsActive(true);
    setCurrentPhase(0);
    setSecondsInPhase(0);
    setCompletedCycles(0);
    setElapsedTime(0);
  };

  const stopBreathing = () => {
    setIsActive(false);
  };

  const resetBreathing = () => {
    setIsActive(false);
    setCurrentPhase(0);
    setSecondsInPhase(0);
    setCompletedCycles(0);
    setElapsedTime(0);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getPhaseLabel = () => {
    const phase = PHASES[currentPhase];
    return language === 'ar' ? phase.labelAr : phase.labelEn;
  };

  // Calculate progress for each side of the box (0-100)
  const getProgress = () => {
    const progressInPhase = ((secondsInPhase + 1) / PHASE_DURATION) * 100;
    return {
      top: currentPhase === 0 ? progressInPhase : currentPhase > 0 ? 100 : 0,
      right: currentPhase === 1 ? progressInPhase : currentPhase > 1 ? 100 : 0,
      bottom: currentPhase === 2 ? progressInPhase : currentPhase > 2 ? 100 : 0,
      left: currentPhase === 3 ? progressInPhase : 0,
    };
  };

  const progress = getProgress();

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
          {/* The Box Container */}
          <div className="absolute inset-0">
            {/* Background Box */}
            <div className="absolute inset-4 border-2 border-[#24221F] rounded-lg" />
            
            {/* Progress Lines */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
              {/* Top line - Inhale */}
              <line
                x1="10" y1="10" x2="90" y2="10"
                stroke="#24221F"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <motion.line
                x1="10" y1="10" 
                x2={10 + (80 * progress.top / 100)} 
                y2="10"
                stroke={currentPhase === 0 ? "#C4A77D" : "#4A4743"}
                strokeWidth="3"
                strokeLinecap="round"
                initial={false}
              />
              
              {/* Right line - Hold */}
              <line
                x1="90" y1="10" x2="90" y2="90"
                stroke="#24221F"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <motion.line
                x1="90" y1="10" 
                x2="90" 
                y2={10 + (80 * progress.right / 100)}
                stroke={currentPhase === 1 ? "#C4A77D" : "#4A4743"}
                strokeWidth="3"
                strokeLinecap="round"
                initial={false}
              />
              
              {/* Bottom line - Exhale (right to left) */}
              <line
                x1="90" y1="90" x2="10" y2="90"
                stroke="#24221F"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <motion.line
                x1="90" y1="90" 
                x2={90 - (80 * progress.bottom / 100)} 
                y2="90"
                stroke={currentPhase === 2 ? "#C4A77D" : "#4A4743"}
                strokeWidth="3"
                strokeLinecap="round"
                initial={false}
              />
              
              {/* Left line - Wait (bottom to top) */}
              <line
                x1="10" y1="90" x2="10" y2="10"
                stroke="#24221F"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <motion.line
                x1="10" y1="90" 
                x2="10" 
                y2={90 - (80 * progress.left / 100)}
                stroke={currentPhase === 3 ? "#C4A77D" : "#4A4743"}
                strokeWidth="3"
                strokeLinecap="round"
                initial={false}
              />

              {/* Corner dots */}
              <circle cx="10" cy="10" r="3" fill={currentPhase >= 0 ? "#C4A77D" : "#24221F"} />
              <circle cx="90" cy="10" r="3" fill={currentPhase >= 1 ? "#C4A77D" : "#24221F"} />
              <circle cx="90" cy="90" r="3" fill={currentPhase >= 2 ? "#C4A77D" : "#24221F"} />
              <circle cx="10" cy="90" r="3" fill={currentPhase >= 3 ? "#C4A77D" : "#24221F"} />
            </svg>

            {/* Phase Labels on each side */}
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-sm text-[#8A857A]">
              {language === 'ar' ? 'شهيق' : 'Inhale'}
            </div>
            <div className="absolute top-1/2 -right-16 -translate-y-1/2 text-sm text-[#8A857A]">
              {language === 'ar' ? 'احتفظ' : 'Hold'}
            </div>
            <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-sm text-[#8A857A]">
              {language === 'ar' ? 'زفير' : 'Exhale'}
            </div>
            <div className="absolute top-1/2 -left-14 -translate-y-1/2 text-sm text-[#8A857A]">
              {language === 'ar' ? 'انتظر' : 'Wait'}
            </div>

            {/* Center Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              {isActive ? (
                <>
                  {/* Current Count */}
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={secondsInPhase}
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      transition={{ duration: 0.2 }}
                      className="text-7xl sm:text-8xl font-light text-[#C4A77D]"
                    >
                      {secondsInPhase + 1}
                    </motion.span>
                  </AnimatePresence>
                  
                  {/* Phase Label */}
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={currentPhase}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="text-xl text-[#F5F0E6] mt-2"
                    >
                      {getPhaseLabel()}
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
              <p className="text-2xl text-[#C4A77D]">{completedCycles}</p>
              <p className="text-sm text-[#8A857A]">{t('cycles')}</p>
            </div>
            <div className="text-center">
              <p className="text-2xl text-[#C4A77D] font-mono">{formatTime(elapsedTime)}</p>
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
                className={`flex-1 py-3 rounded-lg transition-all ${
                  !useCustomDuration ? 'bg-[#C4A77D]/20 text-[#C4A77D]' : 'text-[#8A857A]'
                }`}
              >
                {t('cycles')}
              </button>
              <button
                onClick={() => setUseCustomDuration(true)}
                className={`flex-1 py-3 rounded-lg transition-all ${
                  useCustomDuration ? 'bg-[#C4A77D]/20 text-[#C4A77D]' : 'text-[#8A857A]'
                }`}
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
                    <span className="text-lg text-[#C4A77D]">{cycles}</span>
                  </div>
                  <Slider
                    value={[cycles]}
                    min={1}
                    max={20}
                    step={1}
                    onValueChange={(value) => setCycles(value[0])}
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
              <p className="text-center text-sm text-[#8A857A]">
                {language === 'ar' 
                  ? '4 ثوانٍ شهيق → 4 ثوانٍ احتفظ → 4 ثوانٍ زفير → 4 ثوانٍ انتظر'
                  : '4s Inhale → 4s Hold → 4s Exhale → 4s Wait'}
              </p>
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
