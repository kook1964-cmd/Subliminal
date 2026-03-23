import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Slider } from '../components/ui/slider';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../components/ui/alert-dialog';
import { MainLayout } from '../components/MainLayout';
import { Play, Pause, X, AlertTriangle, Clock, Zap } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Take5Page() {
  const { boardId } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const { t, language } = useLanguage();

  const [boards, setBoards] = useState([]);
  const [selectedBoard, setSelectedBoard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showWarning, setShowWarning] = useState(false);
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [duration, setDuration] = useState(5); // minutes
  const [elapsedTime, setElapsedTime] = useState(0);
  const [flashCount, setFlashCount] = useState(0);
  const [currentContent, setCurrentContent] = useState(null);
  const [showContent, setShowContent] = useState(false);
  const [affirmations, setAffirmations] = useState([]);
  
  const timerRef = useRef(null);
  const flashRef = useRef(null);

  // Fetch boards
  const fetchBoards = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/boards`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBoards(response.data);
      
      if (boardId) {
        const board = response.data.find(b => b.id === boardId);
        if (board) setSelectedBoard(board);
      }
    } catch (error) {
      console.error('Failed to fetch boards:', error);
    } finally {
      setLoading(false);
    }
  }, [token, boardId]);

  // Fetch affirmations
  const fetchAffirmations = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/affirmations?language=${language}`);
      setAffirmations(response.data.affirmations || []);
    } catch (error) {
      console.error('Failed to fetch affirmations:', error);
    }
  }, [language]);

  useEffect(() => {
    fetchBoards();
    fetchAffirmations();
  }, [fetchBoards, fetchAffirmations]);

  // Session timer
  useEffect(() => {
    if (!sessionActive) return;

    timerRef.current = setInterval(() => {
      setElapsedTime(prev => {
        const next = prev + 1;
        if (next >= duration * 60) {
          endSession();
        }
        return next;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [sessionActive, duration]);

  // Flash content
  useEffect(() => {
    if (!sessionActive || !selectedBoard) return;

    const content = [];
    
    // Add images from board
    selectedBoard.elements?.forEach(el => {
      if (el.type === 'image') {
        content.push({ type: 'image', src: el.src });
      }
      if (el.type === 'text') {
        content.push({ type: 'text', content: el.content });
      }
    });

    // Add affirmations
    affirmations.forEach(aff => {
      content.push({ type: 'text', content: aff });
    });

    if (content.length === 0) return;

    const flashInterval = 80; // milliseconds between flashes
    const displayDuration = 60; // milliseconds content is shown

    flashRef.current = setInterval(() => {
      const randomContent = content[Math.floor(Math.random() * content.length)];
      setCurrentContent(randomContent);
      setShowContent(true);
      setFlashCount(prev => prev + 1);

      setTimeout(() => {
        setShowContent(false);
      }, displayDuration);
    }, flashInterval);

    return () => {
      if (flashRef.current) clearInterval(flashRef.current);
    };
  }, [sessionActive, selectedBoard, affirmations]);

  const startSession = () => {
    setShowWarning(true);
  };

  const confirmStartSession = () => {
    setShowWarning(false);
    setSessionActive(true);
    setSessionComplete(false);
    setElapsedTime(0);
    setFlashCount(0);
  };

  const endSession = async () => {
    setSessionActive(false);
    setSessionComplete(true);
    
    if (timerRef.current) clearInterval(timerRef.current);
    if (flashRef.current) clearInterval(flashRef.current);

    // Save session stats
    try {
      await axios.post(
        `${API}/sessions/take5?board_id=${selectedBoard?.id}&duration_seconds=${elapsedTime}&flash_count=${flashCount}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (error) {
      console.error('Failed to save session:', error);
    }
  };

  const exitSession = () => {
    setSessionActive(false);
    setSessionComplete(false);
    if (timerRef.current) clearInterval(timerRef.current);
    if (flashRef.current) clearInterval(flashRef.current);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Session Screen
  if (sessionActive) {
    return (
      <div className="take5-container" data-testid="take5-session">
        {/* Exit button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={exitSession}
          className="absolute top-4 end-4 text-white/30 hover:text-white/60 z-10"
          data-testid="exit-session-btn"
        >
          <X className="w-6 h-6" />
        </Button>

        {/* Timer */}
        <div className="absolute top-4 start-4 text-white/30 font-mono text-sm z-10">
          {formatTime(elapsedTime)} / {duration}:00
        </div>

        {/* Flash content */}
        <AnimatePresence>
          {showContent && currentContent && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.03 }}
              className="take5-flash flex items-center justify-center p-8"
              style={{ opacity: showContent ? 1 : 0 }}
            >
              {currentContent.type === 'image' ? (
                <img
                  src={currentContent.src}
                  alt=""
                  className="max-w-full max-h-full object-contain"
                />
              ) : (
                <p className="text-3xl md:text-5xl text-white text-center font-light max-w-3xl">
                  {currentContent.content}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Session Complete Screen
  if (sessionComplete) {
    return (
      <div className="min-h-screen bg-[#0A0908] flex items-center justify-center p-8" data-testid="take5-complete">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md"
        >
          <div className="w-24 h-24 rounded-full bg-[#C4A77D]/20 flex items-center justify-center mx-auto mb-8">
            <Zap className="w-10 h-10 text-[#C4A77D]" />
          </div>
          
          <h1 className="text-4xl font-light text-[#F5F0E6] mb-4">
            {t('sessionComplete')}
          </h1>
          
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="p-4 bg-[#141311] rounded-2xl">
              <p className="text-3xl text-[#C4A77D] font-light mb-1">{flashCount}</p>
              <p className="text-sm text-[#8A857A]">{t('flashesCompleted')}</p>
            </div>
            <div className="p-4 bg-[#141311] rounded-2xl">
              <p className="text-3xl text-[#C4A77D] font-light mb-1">{formatTime(elapsedTime)}</p>
              <p className="text-sm text-[#8A857A]">{t('timeSpent')}</p>
            </div>
          </div>

          <div className="flex gap-4">
            <Button
              onClick={() => {
                setSessionComplete(false);
                startSession();
              }}
              className="flex-1 h-12 bg-[#C4A77D] hover:bg-[#C4A77D]/90 text-[#0A0908] rounded-full"
              data-testid="continue-session-btn"
            >
              {t('continueSession')}
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/dashboard')}
              className="flex-1 h-12 border-white/10 text-[#8A857A] hover:text-[#F5F0E6] rounded-full"
              data-testid="end-session-btn"
            >
              {t('endSession')}
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  // Selection Screen
  return (
    <MainLayout>
      <div className="p-4 sm:p-8 max-w-2xl mx-auto" data-testid="take5-page">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl sm:text-5xl font-light text-[#F5F0E6] mb-4">
            {t('take5')}
          </h1>
          <p className="text-lg text-[#8A857A]">
            {t('take5Subtitle')}
          </p>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="spinner" />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Board Selection */}
            <div>
              <label className="text-sm text-[#8A857A] mb-4 block">Select Vision Board</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {boards.map(board => (
                  <button
                    key={board.id}
                    onClick={() => setSelectedBoard(board)}
                    className={`aspect-video rounded-2xl overflow-hidden border-2 transition-all ${
                      selectedBoard?.id === board.id
                        ? 'border-[#C4A77D] scale-105'
                        : 'border-white/5 hover:border-white/20'
                    }`}
                    style={{
                      backgroundColor: board.background_type === 'color' ? board.background_value : '#141311'
                    }}
                    data-testid={`select-board-${board.id}`}
                  >
                    {board.background_type === 'image' && (
                      <img
                        src={board.background_value}
                        alt={board.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80">
                      <p className="text-xs text-[#F5F0E6] truncate">{board.title}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Duration Slider */}
            <div className="p-6 bg-[#141311] rounded-3xl">
              <div className="flex items-center justify-between mb-4">
                <label className="text-sm text-[#8A857A]">{t('sessionLength')}</label>
                <span className="text-lg text-[#C4A77D]">{duration} {t('minutes')}</span>
              </div>
              <Slider
                value={[duration]}
                min={1}
                max={30}
                step={1}
                onValueChange={(value) => setDuration(value[0])}
                data-testid="duration-slider"
              />
            </div>

            {/* Start Button */}
            <Button
              onClick={startSession}
              disabled={!selectedBoard}
              className="w-full h-14 bg-[#C4A77D] hover:bg-[#C4A77D]/90 text-[#0A0908] rounded-full text-lg btn-glow"
              data-testid="start-session-btn"
            >
              <Play className="w-5 h-5 me-2" />
              {t('startSession')}
            </Button>
          </div>
        )}

        {/* Warning Dialog */}
        <AlertDialog open={showWarning} onOpenChange={setShowWarning}>
          <AlertDialogContent className="bg-[#141311] border-white/10 max-w-md">
            <AlertDialogHeader>
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 rounded-full bg-yellow-500/20 flex items-center justify-center">
                  <AlertTriangle className="w-8 h-8 text-yellow-500" />
                </div>
              </div>
              <AlertDialogTitle className="text-[#F5F0E6] text-center">
                {language === 'ar' ? 'تحذير' : 'Warning'}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-[#8A857A] text-center space-y-3">
                <p>{t('flashWarning')}</p>
                <p className="text-yellow-500/80">{t('epilepsyWarning')}</p>
                <p>{t('drivingWarning')}</p>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="flex-col sm:flex-row gap-2">
              <AlertDialogCancel className="flex-1 border-white/10 text-[#8A857A] hover:text-[#F5F0E6] rounded-full">
                {t('cancel')}
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={confirmStartSession}
                className="flex-1 bg-[#C4A77D] hover:bg-[#C4A77D]/90 text-[#0A0908] rounded-full"
                data-testid="confirm-warning-btn"
              >
                {t('iUnderstand')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
}
