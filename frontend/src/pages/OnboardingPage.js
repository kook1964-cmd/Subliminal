import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';

const breathingSteps = [
  { key: 'inhale', duration: 4000 },
  { key: 'hold', duration: 4000 },
  { key: 'exhale', duration: 4000 },
  { key: 'hold', duration: 4000 },
];

export default function OnboardingPage() {
  const [phase, setPhase] = useState('intro'); // intro, breathing, messages, complete
  const [messageIndex, setMessageIndex] = useState(0);
  const [breathingIndex, setBreathingIndex] = useState(0);
  const [breathingCycle, setBreathingCycle] = useState(0);

  const { completeOnboarding } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const messages = [
    t('letGo'),
    t('bePresent'),
    t('openYourMind'),
  ];

  // Breathing cycle
  useEffect(() => {
    if (phase !== 'breathing') return;

    const timer = setTimeout(() => {
      const nextIndex = (breathingIndex + 1) % 4;
      setBreathingIndex(nextIndex);
      
      if (nextIndex === 0) {
        const nextCycle = breathingCycle + 1;
        if (nextCycle >= 2) {
          setPhase('messages');
        } else {
          setBreathingCycle(nextCycle);
        }
      }
    }, breathingSteps[breathingIndex].duration);

    return () => clearTimeout(timer);
  }, [phase, breathingIndex, breathingCycle]);

  // Messages auto-advance
  useEffect(() => {
    if (phase !== 'messages') return;

    const timer = setTimeout(() => {
      if (messageIndex < messages.length - 1) {
        setMessageIndex(messageIndex + 1);
      } else {
        setPhase('complete');
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [phase, messageIndex, messages.length]);

  const handleSkip = () => {
    setPhase('complete');
  };

  const handleComplete = async () => {
    await completeOnboarding();
    navigate('/wheel-of-life');
  };

  const handleTap = () => {
    if (phase === 'intro') {
      setPhase('breathing');
    }
  };

  const getBreathingText = () => {
    const step = breathingSteps[breathingIndex];
    switch (step.key) {
      case 'inhale': return t('breatheIn');
      case 'exhale': return t('breatheOut');
      case 'hold': return t('hold');
      default: return '';
    }
  };

  const getBreathingScale = () => {
    const step = breathingSteps[breathingIndex];
    if (step.key === 'inhale') return 1.5;
    if (step.key === 'exhale') return 0.8;
    return breathingIndex === 1 ? 1.5 : 0.8;
  };

  return (
    <div 
      className="min-h-screen bg-[#0A0908] flex items-center justify-center p-8 cursor-pointer"
      onClick={handleTap}
      data-testid="onboarding-container"
    >
      <div className="noise-overlay" />
      
      <AnimatePresence mode="wait">
        {/* Intro Phase */}
        {phase === 'intro' && (
          <motion.div
            key="intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="text-center max-w-xl"
          >
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-light text-[#F5F0E6] mb-6"
            >
              {t('innerVoiceTitle')}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="text-lg text-[#8A857A] mb-12 leading-relaxed"
            >
              {t('innerVoiceSubtitle')}
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ delay: 1.5, duration: 2, repeat: Infinity }}
              className="text-sm text-[#C4A77D]"
            >
              {t('tapToContinue')}
            </motion.p>
          </motion.div>
        )}

        {/* Breathing Phase */}
        {phase === 'breathing' && (
          <motion.div
            key="breathing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center"
          >
            <motion.div
              className="w-48 h-48 sm:w-64 sm:h-64 rounded-full border-2 border-[#C4A77D]/30 flex items-center justify-center mx-auto mb-12"
              animate={{ scale: getBreathingScale() }}
              transition={{ duration: 4, ease: 'easeInOut' }}
            >
              <motion.div
                className="w-3/4 h-3/4 rounded-full bg-[#C4A77D]/10 flex items-center justify-center"
                animate={{ scale: getBreathingScale() }}
                transition={{ duration: 4, ease: 'easeInOut' }}
              >
                <motion.div
                  className="w-3/4 h-3/4 rounded-full bg-[#C4A77D]/20"
                  animate={{ scale: getBreathingScale() }}
                  transition={{ duration: 4, ease: 'easeInOut' }}
                />
              </motion.div>
            </motion.div>
            
            <motion.p
              key={breathingIndex}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-2xl sm:text-3xl font-light text-[#F5F0E6]"
            >
              {getBreathingText()}
            </motion.p>

            <button
              onClick={(e) => { e.stopPropagation(); handleSkip(); }}
              className="mt-12 text-sm text-[#8A857A] hover:text-[#C4A77D] transition-colors"
              data-testid="skip-breathing-btn"
            >
              {t('skip')}
            </button>
          </motion.div>
        )}

        {/* Messages Phase */}
        {phase === 'messages' && (
          <motion.div
            key="messages"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center"
          >
            <AnimatePresence mode="wait">
              <motion.h2
                key={messageIndex}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.6 }}
                className="text-3xl sm:text-4xl lg:text-5xl font-light text-[#F5F0E6] max-w-lg mx-auto"
              >
                {messages[messageIndex]}
              </motion.h2>
            </AnimatePresence>
          </motion.div>
        )}

        {/* Complete Phase */}
        {phase === 'complete' && (
          <motion.div
            key="complete"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="w-20 h-20 rounded-full bg-[#C4A77D]/20 flex items-center justify-center mx-auto mb-8">
                <div className="w-12 h-12 rounded-full bg-[#C4A77D]/40" />
              </div>
              
              <h2 className="text-3xl sm:text-4xl font-light text-[#F5F0E6] mb-4">
                {t('done')}
              </h2>
              <p className="text-[#8A857A] mb-12 max-w-md mx-auto">
                {t('bePresent')}
              </p>

              <Button
                onClick={handleComplete}
                className="h-12 px-8 bg-[#C4A77D] hover:bg-[#C4A77D]/90 text-[#0A0908] rounded-full font-medium btn-glow transition-all duration-300 hover:-translate-y-0.5"
                data-testid="continue-btn"
              >
                {t('next')}
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
