import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Slider } from '../components/ui/slider';
import { MainLayout } from '../components/MainLayout';
import { Play, Pause, RotateCcw } from 'lucide-react';

const PHASES = ['inhale', 'hold1', 'exhale', 'hold2'];
const PHASE_DURATION = 4000; // 4 seconds per phase

export default function BoxBreathingPage() {
  const { t } = useLanguage();
  
  const [isActive, setIsActive] = useState(false);
  const [currentPhase, setCurrentPhase] = useState(0);
  const [cycles, setCycles] = useState(4);
  const [completedCycles, setCompletedCycles] = useState(0);
  const [useCustomDuration, setUseCustomDuration] = useState(false);
  const [customDuration, setCustomDuration] = useState(5); // minutes
  const [elapsedTime, setElapsedTime] = useState(0);
  
  const phaseTimerRef = useRef(null);
  const elapsedTimerRef = useRef(null);

  useEffect(() => {
    if (!isActive) return;

    // Phase timer
    phaseTimerRef.current = setInterval(() => {
      setCurrentPhase(prev => {
        const next = (prev + 1) % 4;
        if (next === 0) {
          setCompletedCycles(c => {
            const newCount = c + 1;
            if (!useCustomDuration && newCount >= cycles) {
              setIsActive(false);
            }
            return newCount;
          });
        }
        return next;
      });
    }, PHASE_DURATION);

    // Elapsed time timer
    elapsedTimerRef.current = setInterval(() => {
      setElapsedTime(prev => {
        const next = prev + 1;
        if (useCustomDuration && next >= customDuration * 60) {
          setIsActive(false);
        }
        return next;
      });
    }, 1000);

    return () => {
      if (phaseTimerRef.current) clearInterval(phaseTimerRef.current);
      if (elapsedTimerRef.current) clearInterval(elapsedTimerRef.current);
    };
  }, [isActive, cycles, useCustomDuration, customDuration]);

  const startBreathing = () => {
    setIsActive(true);
    setCurrentPhase(0);
    setCompletedCycles(0);
    setElapsedTime(0);
  };

  const stopBreathing = () => {
    setIsActive(false);
  };

  const resetBreathing = () => {
    setIsActive(false);
    setCurrentPhase(0);
    setCompletedCycles(0);
    setElapsedTime(0);
  };

  const getPhaseText = () => {
    const phase = PHASES[currentPhase];
    switch (phase) {
      case 'inhale': return t('inhale');
      case 'exhale': return t('exhale');
      case 'hold1':
      case 'hold2': return t('hold');
      default: return '';
    }
  };

  const getBreathingScale = () => {
    const phase = PHASES[currentPhase];
    switch (phase) {
      case 'inhale': return 1.5;
      case 'exhale': return 0.8;
      case 'hold1': return 1.5;
      case 'hold2': return 0.8;
      default: return 1;
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <MainLayout>
      <div className="min-h-screen flex flex-col items-center justify-center p-8" data-testid="breathing-page">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl sm:text-5xl font-light text-[#F5F0E6] mb-4">
            {t('boxBreathing')}
          </h1>
          <p className="text-lg text-[#8A857A]">
            {t('boxBreathingSubtitle')}
          </p>
        </motion.div>

        {/* Breathing Circle */}
        <div className="relative w-64 h-64 sm:w-80 sm:h-80 mb-12">
          {/* Outer glow */}
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(196,167,125,0.1) 0%, transparent 70%)',
            }}
            animate={{ scale: isActive ? getBreathingScale() : 1 }}
            transition={{ duration: PHASE_DURATION / 1000, ease: 'easeInOut' }}
          />
          
          {/* Main circle */}
          <motion.div
            className="absolute inset-4 rounded-full border-2 border-[#C4A77D]/30 flex items-center justify-center"
            animate={{ scale: isActive ? getBreathingScale() : 1 }}
            transition={{ duration: PHASE_DURATION / 1000, ease: 'easeInOut' }}
          >
            <motion.div
              className="w-3/4 h-3/4 rounded-full bg-[#C4A77D]/10 flex items-center justify-center"
              animate={{ scale: isActive ? getBreathingScale() : 1 }}
              transition={{ duration: PHASE_DURATION / 1000, ease: 'easeInOut' }}
            >
              <motion.div
                className="w-3/4 h-3/4 rounded-full bg-[#C4A77D]/20 flex items-center justify-center"
                animate={{ scale: isActive ? getBreathingScale() : 1 }}
                transition={{ duration: PHASE_DURATION / 1000, ease: 'easeInOut' }}
              >
                <AnimatePresence mode="wait">
                  <motion.span
                    key={currentPhase}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="text-2xl sm:text-3xl font-light text-[#C4A77D]"
                  >
                    {isActive ? getPhaseText() : ''}
                  </motion.span>
                </AnimatePresence>
              </motion.div>
            </motion.div>
          </motion.div>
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
