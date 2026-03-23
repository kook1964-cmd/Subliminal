import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Particles, { initParticlesEngine } from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { MainLayout } from '../components/MainLayout';
import { Play, Sparkles, RotateCcw } from 'lucide-react';

const TOTAL_DURATION = 68; // seconds
const IGNITION_THRESHOLD = 17; // seconds

export default function ManifestationPage() {
  const { t, language } = useLanguage();
  
  const [init, setInit] = useState(false);
  const [phase, setPhase] = useState('prepare'); // prepare, active, complete
  const [desire, setDesire] = useState('');
  const [elapsedTime, setElapsedTime] = useState(0);
  
  const timerRef = useRef(null);

  // Initialize particles
  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => {
      setInit(true);
    });
  }, []);

  // Timer
  useEffect(() => {
    if (phase !== 'active') return;

    timerRef.current = setInterval(() => {
      setElapsedTime(prev => {
        const next = prev + 1;
        if (next >= TOTAL_DURATION) {
          setPhase('complete');
          clearInterval(timerRef.current);
        }
        return next;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase]);

  const startManifestation = () => {
    setPhase('active');
    setElapsedTime(0);
  };

  const resetManifestation = () => {
    setPhase('prepare');
    setElapsedTime(0);
  };

  const particlesLoaded = useCallback(async (container) => {
    // Particles loaded
  }, []);

  const particlesOptions = {
    fullScreen: false,
    background: {
      color: {
        value: 'transparent',
      },
    },
    fpsLimit: 60,
    particles: {
      color: {
        value: ['#C4A77D', '#F5F0E6', '#8A857A'],
      },
      move: {
        direction: 'top',
        enable: true,
        outModes: {
          default: 'out',
        },
        random: true,
        speed: 0.5,
        straight: false,
      },
      number: {
        density: {
          enable: true,
          area: 800,
        },
        value: 40,
      },
      opacity: {
        value: { min: 0.1, max: 0.5 },
        animation: {
          enable: true,
          speed: 0.5,
          minimumValue: 0.1,
        },
      },
      shape: {
        type: 'circle',
      },
      size: {
        value: { min: 1, max: 3 },
      },
    },
    detectRetina: true,
  };

  const getProgress = () => (elapsedTime / TOTAL_DURATION) * 100;
  const isIgnition = elapsedTime < IGNITION_THRESHOLD;

  // Active Session
  if (phase === 'active') {
    return (
      <div className="min-h-screen bg-[#0A0908] flex items-center justify-center relative overflow-hidden" data-testid="manifestation-active">
        {/* Particles Background */}
        {init && (
          <Particles
            id="tsparticles"
            particlesLoaded={particlesLoaded}
            options={particlesOptions}
            className="absolute inset-0"
          />
        )}

        <div className="relative z-10 text-center max-w-2xl px-8">
          {/* Timer Ring */}
          <div className="relative w-48 h-48 sm:w-64 sm:h-64 mx-auto mb-12">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              {/* Background circle */}
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="#24221F"
                strokeWidth="2"
              />
              {/* Progress circle */}
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke={isIgnition ? '#8A857A' : '#C4A77D'}
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={`${getProgress() * 2.83} 283`}
                className="transition-all duration-1000"
              />
            </svg>
            
            {/* Center content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-5xl sm:text-6xl font-light text-[#F5F0E6] font-mono">
                {TOTAL_DURATION - elapsedTime}
              </span>
              <span className="text-sm text-[#8A857A] mt-2">
                {isIgnition ? t('ignition') : t('manifestation')}
              </span>
            </div>
          </div>

          {/* Desire text */}
          <AnimatePresence>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-2xl sm:text-3xl font-light text-[#F5F0E6] leading-relaxed mb-8"
            >
              {desire || t('feelTheJoy')}
            </motion.p>
          </AnimatePresence>

          {/* Phase indicator */}
          <div className="flex justify-center gap-2 mb-8">
            <div className={`w-2 h-2 rounded-full transition-all ${isIgnition ? 'bg-[#C4A77D] scale-125' : 'bg-[#24221F]'}`} />
            <div className={`w-2 h-2 rounded-full transition-all ${!isIgnition ? 'bg-[#C4A77D] scale-125' : 'bg-[#24221F]'}`} />
          </div>

          <Button
            onClick={resetManifestation}
            variant="ghost"
            className="text-[#8A857A] hover:text-[#F5F0E6]"
            data-testid="exit-manifestation-btn"
          >
            {t('endSession')}
          </Button>
        </div>
      </div>
    );
  }

  // Complete Screen
  if (phase === 'complete') {
    return (
      <div className="min-h-screen bg-[#0A0908] flex items-center justify-center relative overflow-hidden" data-testid="manifestation-complete">
        {init && (
          <Particles
            id="tsparticles"
            particlesLoaded={particlesLoaded}
            options={particlesOptions}
            className="absolute inset-0"
          />
        )}

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 text-center max-w-lg px-8"
        >
          <div className="w-24 h-24 rounded-full bg-[#C4A77D]/20 flex items-center justify-center mx-auto mb-8">
            <Sparkles className="w-10 h-10 text-[#C4A77D]" />
          </div>
          
          <h1 className="text-4xl font-light text-[#F5F0E6] mb-4">
            {t('done')}
          </h1>
          
          <p className="text-xl text-[#8A857A] mb-12 leading-relaxed">
            {t('feelTheJoy')}
          </p>

          <div className="flex gap-4 justify-center">
            <Button
              onClick={() => {
                setPhase('active');
                setElapsedTime(0);
              }}
              className="h-12 px-8 bg-[#C4A77D] hover:bg-[#C4A77D]/90 text-[#0A0908] rounded-full"
              data-testid="repeat-manifestation-btn"
            >
              <RotateCcw className="w-4 h-4 me-2" />
              {language === 'ar' ? 'كرر' : 'Repeat'}
            </Button>
            <Button
              onClick={resetManifestation}
              variant="outline"
              className="h-12 px-8 border-white/10 text-[#8A857A] hover:text-[#F5F0E6] rounded-full"
              data-testid="done-manifestation-btn"
            >
              {t('done')}
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  // Preparation Screen
  return (
    <MainLayout>
      <div className="min-h-screen flex flex-col items-center justify-center p-8" data-testid="manifestation-page">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12 max-w-xl"
        >
          <h1 className="text-4xl sm:text-5xl font-light text-[#F5F0E6] mb-4">
            {t('manifestation68')}
          </h1>
          <p className="text-lg text-[#8A857A]">
            {t('manifestationSubtitle')}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="w-full max-w-lg space-y-8"
        >
          {/* Instructions */}
          <div className="p-6 bg-[#141311] rounded-3xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-[#C4A77D]/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs text-[#C4A77D]">1</span>
              </div>
              <p className="text-[#F5F0E6]">{t('chooseDesire')}</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-[#C4A77D]/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs text-[#C4A77D]">2</span>
              </div>
              <p className="text-[#F5F0E6]">{t('releaseDoubt')}</p>
            </div>
          </div>

          {/* Desire Input */}
          <div>
            <Textarea
              placeholder={language === 'ar' ? 'اكتب رغبتك هنا...' : 'Write your desire here...'}
              value={desire}
              onChange={(e) => setDesire(e.target.value)}
              className="bg-[#141311] border-white/10 text-[#F5F0E6] rounded-2xl min-h-[120px] placeholder:text-[#8A857A]/50"
              data-testid="desire-input"
            />
            <p className="text-sm text-[#8A857A] mt-2 text-center">
              {language === 'ar' ? 'اختياري - يمكنك التركيز ذهنيًا' : 'Optional - you can focus mentally'}
            </p>
          </div>

          {/* Start Button */}
          <Button
            onClick={startManifestation}
            className="w-full h-14 bg-[#C4A77D] hover:bg-[#C4A77D]/90 text-[#0A0908] rounded-full text-lg btn-glow"
            data-testid="start-manifestation-btn"
          >
            <Play className="w-5 h-5 me-2" />
            {t('startManifestation')}
          </Button>

          {/* Info */}
          <p className="text-center text-sm text-[#8A857A]">
            {language === 'ar' 
              ? '17 ثانية للإشعال • 68 ثانية للتجلي الكامل'
              : '17 seconds for ignition • 68 seconds for full manifestation'}
          </p>
        </motion.div>
      </div>
    </MainLayout>
  );
}
