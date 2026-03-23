import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Slider } from '../components/ui/slider';
import { Checkbox } from '../components/ui/checkbox';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const categories = [
  { key: 'health', color: '#4ADE80' },
  { key: 'wealth', color: '#FBBF24' },
  { key: 'love', color: '#F87171' },
  { key: 'career', color: '#60A5FA' },
  { key: 'personalGrowth', color: '#A78BFA' },
  { key: 'funRecreation', color: '#F472B6' },
  { key: 'physicalEnvironment', color: '#34D399' },
  { key: 'familyFriends', color: '#FB923C' },
];

export default function WheelOfLifePage() {
  const [values, setValues] = useState({
    health: 5,
    wealth: 5,
    love: 5,
    career: 5,
    personal_growth: 5,
    fun_recreation: 5,
    physical_environment: 5,
    family_friends: 5,
  });
  const [focusArea, setFocusArea] = useState('');
  const [dontShow, setDontShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const { token, updateUser } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleValueChange = (key, value) => {
    const dbKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
    setValues(prev => ({ ...prev, [dbKey]: value[0] }));
  };

  const handleFocusSelect = (key) => {
    setFocusArea(focusArea === key ? '' : key);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await axios.post(`${API}/wheel-of-life`, {
        ...values,
        focus_area: focusArea
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      updateUser({ wheel_of_life_completed: true });
      navigate('/dashboard');
    } catch (error) {
      toast.error(t('error'));
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    if (dontShow) {
      localStorage.setItem('nc-ritual-skip-wheel', 'true');
    }
    navigate('/dashboard');
  };

  // Calculate wheel points
  const getWheelPath = () => {
    const center = 150;
    const maxRadius = 120;
    const points = categories.map((cat, index) => {
      const dbKey = cat.key.replace(/([A-Z])/g, '_$1').toLowerCase();
      const value = values[dbKey] || 5;
      const angle = (index * 360 / categories.length - 90) * (Math.PI / 180);
      const radius = (value / 10) * maxRadius;
      return {
        x: center + radius * Math.cos(angle),
        y: center + radius * Math.sin(angle),
      };
    });
    
    return points.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(' ') + ' Z';
  };

  return (
    <div className="min-h-screen bg-[#0A0908] p-4 sm:p-8" data-testid="wheel-of-life-page">
      <div className="noise-overlay" />
      
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8 sm:mb-12"
        >
          <h1 className="text-4xl sm:text-5xl font-light text-[#F5F0E6] mb-4">
            {t('wheelOfLife')}
          </h1>
          <p className="text-[#8A857A] text-lg">
            {t('wheelSubtitle')}
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Wheel Visualization */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="flex justify-center items-center"
          >
            <svg viewBox="0 0 300 300" className="w-full max-w-md">
              {/* Grid circles */}
              {[2, 4, 6, 8, 10].map((level) => (
                <circle
                  key={level}
                  cx="150"
                  cy="150"
                  r={(level / 10) * 120}
                  fill="none"
                  stroke="#24221F"
                  strokeWidth="1"
                />
              ))}
              
              {/* Grid lines */}
              {categories.map((_, index) => {
                const angle = (index * 360 / categories.length - 90) * (Math.PI / 180);
                return (
                  <line
                    key={index}
                    x1="150"
                    y1="150"
                    x2={150 + 120 * Math.cos(angle)}
                    y2={150 + 120 * Math.sin(angle)}
                    stroke="#24221F"
                    strokeWidth="1"
                  />
                );
              })}
              
              {/* Values shape */}
              <motion.path
                d={getWheelPath()}
                fill="rgba(196, 167, 125, 0.2)"
                stroke="#C4A77D"
                strokeWidth="2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              />
              
              {/* Category labels */}
              {categories.map((cat, index) => {
                const angle = (index * 360 / categories.length - 90) * (Math.PI / 180);
                const labelRadius = 140;
                const x = 150 + labelRadius * Math.cos(angle);
                const y = 150 + labelRadius * Math.sin(angle);
                
                return (
                  <g key={cat.key}>
                    <circle
                      cx={150 + 120 * Math.cos(angle)}
                      cy={150 + 120 * Math.sin(angle)}
                      r="6"
                      fill={focusArea === cat.key ? cat.color : '#24221F'}
                      stroke={cat.color}
                      strokeWidth="2"
                      className="cursor-pointer transition-all duration-300 hover:scale-125"
                      onClick={() => handleFocusSelect(cat.key)}
                    />
                    <text
                      x={x}
                      y={y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill={focusArea === cat.key ? '#F5F0E6' : '#8A857A'}
                      fontSize="11"
                      className="font-sans cursor-pointer"
                      onClick={() => handleFocusSelect(cat.key)}
                    >
                      {t(cat.key)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </motion.div>

          {/* Sliders */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            {categories.map((cat, index) => {
              const dbKey = cat.key.replace(/([A-Z])/g, '_$1').toLowerCase();
              return (
                <motion.div
                  key={cat.key}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className={`p-4 rounded-2xl bg-[#141311] border transition-all duration-300 ${
                    focusArea === cat.key ? 'border-[#C4A77D]' : 'border-white/5'
                  }`}
                  onClick={() => handleFocusSelect(cat.key)}
                >
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[#F5F0E6] font-medium">{t(cat.key)}</span>
                    <span className="text-[#C4A77D] text-lg font-light">{values[dbKey]}</span>
                  </div>
                  <Slider
                    value={[values[dbKey]]}
                    min={1}
                    max={10}
                    step={1}
                    onValueChange={(value) => handleValueChange(cat.key, value)}
                    className="cursor-pointer"
                    data-testid={`slider-${cat.key}`}
                  />
                </motion.div>
              );
            })}

            {focusArea && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center text-[#C4A77D] py-4"
              >
                {t('selectFocus')}: <span className="font-medium">{t(focusArea)}</span>
              </motion.p>
            )}

            <div className="flex items-center gap-3 pt-4">
              <Checkbox
                id="dontShow"
                checked={dontShow}
                onCheckedChange={setDontShow}
                data-testid="dont-show-checkbox"
              />
              <label htmlFor="dontShow" className="text-[#8A857A] text-sm cursor-pointer">
                {t('dontShowAgain')}
              </label>
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                variant="outline"
                onClick={handleSkip}
                className="flex-1 h-12 border-white/10 text-[#8A857A] hover:text-[#F5F0E6] hover:border-white/20 rounded-full"
                data-testid="skip-wheel-btn"
              >
                {t('skip')}
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 h-12 bg-[#C4A77D] hover:bg-[#C4A77D]/90 text-[#0A0908] rounded-full btn-glow"
                data-testid="create-board-btn"
              >
                {loading ? <div className="spinner w-5 h-5" /> : t('createMyVisionBoard')}
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
