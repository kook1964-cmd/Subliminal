import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '../components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Slider } from '../components/ui/slider';
import {
  ArrowLeft,
  Plus,
  Image as ImageIcon,
  Type,
  Sparkles,
  Music,
  Palette,
  Save,
  Trash2,
  Volume2,
  VolumeX,
  Play,
  Search,
  Upload,
  X,
  Square,
} from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Solfeggio frequencies with their healing properties
const solfeggioFrequencies = [
  { frequency: 174, name: 'Pain Relief', name_ar: 'تخفيف الألم' },
  { frequency: 285, name: 'Healing Tissues', name_ar: 'شفاء الأنسجة' },
  { frequency: 396, name: 'Liberation', name_ar: 'التحرر' },
  { frequency: 417, name: 'Change', name_ar: 'التغيير' },
  { frequency: 528, name: 'Transformation', name_ar: 'التحول' },
  { frequency: 639, name: 'Connection', name_ar: 'الاتصال' },
  { frequency: 741, name: 'Awakening', name_ar: 'الصحوة' },
  { frequency: 852, name: 'Intuition', name_ar: 'الحدس' },
  { frequency: 963, name: 'Divine Connection', name_ar: 'الاتصال الإلهي' },
];

// Zen sounds - using Web Audio API to generate ambient sounds
// Since external URLs have CORS issues, we'll generate sounds programmatically
const zenSounds = [
  { id: 'ocean', name: 'Ocean Waves', name_ar: 'أمواج المحيط', type: 'noise', filter: 'lowpass', freq: 200 },
  { id: 'rain', name: 'Rainfall', name_ar: 'صوت المطر', type: 'noise', filter: 'highpass', freq: 1000 },
  { id: 'wind', name: 'Gentle Wind', name_ar: 'نسيم لطيف', type: 'noise', filter: 'bandpass', freq: 400 },
  { id: 'hum', name: 'Deep Hum', name_ar: 'همهمة عميقة', type: 'tone', freq: 60 },
  { id: 'drone', name: 'Meditation Drone', name_ar: 'نغمة التأمل', type: 'tone', freq: 136.1 }, // Om frequency
];

// Background colors
const backgroundColors = [
  '#0A0908', '#141311', '#1a1a2e', '#16213e', '#0f3460',
  '#1b2838', '#2d132c', '#192a51', '#3b1c32', '#1e3d59',
];

// Audio context for Solfeggio frequencies and ambient sounds
let audioContext = null;
let oscillatorNode = null;
let gainNode = null;
let noiseNode = null;
let noiseGain = null;
let filterNode = null;

// Initialize audio context on user interaction
const initAudioContext = () => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  // Resume if suspended (browser autoplay policy)
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  return audioContext;
};

// Create white noise buffer for ambient sounds
const createNoiseBuffer = (ctx) => {
  const bufferSize = ctx.sampleRate * 2; // 2 seconds
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
};

const createSolfeggioTone = (frequency, vol = 0.3) => {
  const ctx = initAudioContext();
  
  // Stop any existing sounds
  stopAllSounds();
  
  oscillatorNode = ctx.createOscillator();
  gainNode = ctx.createGain();
  
  oscillatorNode.type = 'sine';
  oscillatorNode.frequency.setValueAtTime(frequency, ctx.currentTime);
  
  gainNode.gain.setValueAtTime(vol, ctx.currentTime);
  
  oscillatorNode.connect(gainNode);
  gainNode.connect(ctx.destination);
  
  oscillatorNode.start();
  
  return true;
};

const createAmbientSound = (sound, vol = 0.3) => {
  const ctx = initAudioContext();
  
  // Stop any existing sounds
  stopAllSounds();
  
  if (sound.type === 'noise') {
    // Create noise-based ambient sound
    const noiseBuffer = createNoiseBuffer(ctx);
    noiseNode = ctx.createBufferSource();
    noiseNode.buffer = noiseBuffer;
    noiseNode.loop = true;
    
    filterNode = ctx.createBiquadFilter();
    filterNode.type = sound.filter;
    filterNode.frequency.setValueAtTime(sound.freq, ctx.currentTime);
    filterNode.Q.setValueAtTime(1, ctx.currentTime);
    
    noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(vol * 0.5, ctx.currentTime);
    
    noiseNode.connect(filterNode);
    filterNode.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    
    noiseNode.start();
  } else {
    // Create tone-based ambient sound (like Om drone)
    oscillatorNode = ctx.createOscillator();
    gainNode = ctx.createGain();
    
    oscillatorNode.type = 'sine';
    oscillatorNode.frequency.setValueAtTime(sound.freq, ctx.currentTime);
    
    gainNode.gain.setValueAtTime(vol * 0.4, ctx.currentTime);
    
    oscillatorNode.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    oscillatorNode.start();
  }
  
  return true;
};

const stopAllSounds = () => {
  if (oscillatorNode) {
    try {
      oscillatorNode.stop();
      oscillatorNode.disconnect();
    } catch (e) {}
    oscillatorNode = null;
  }
  if (noiseNode) {
    try {
      noiseNode.stop();
      noiseNode.disconnect();
    } catch (e) {}
    noiseNode = null;
  }
  if (gainNode) {
    try {
      gainNode.disconnect();
    } catch (e) {}
    gainNode = null;
  }
  if (noiseGain) {
    try {
      noiseGain.disconnect();
    } catch (e) {}
    noiseGain = null;
  }
  if (filterNode) {
    try {
      filterNode.disconnect();
    } catch (e) {}
    filterNode = null;
  }
};

export default function BoardEditorPage() {
  const { boardId } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const { t, language } = useLanguage();
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [elements, setElements] = useState([]);
  const [selectedElement, setSelectedElement] = useState(null);
  const [backgroundColor, setBackgroundColor] = useState('#0A0908');
  const [backgroundImage, setBackgroundImage] = useState('');
  const [backgroundType, setBackgroundType] = useState('color');
  const [activeSound, setActiveSound] = useState(null); // Currently playing sound id
  const [activeFrequency, setActiveFrequency] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [addDialogType, setAddDialogType] = useState('image');
  const [imageSearchQuery, setImageSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [newText, setNewText] = useState('');
  const [affirmations, setAffirmations] = useState([]);
  const [customAffirmations, setCustomAffirmations] = useState([]);
  const [showCustomAffirmationDialog, setShowCustomAffirmationDialog] = useState(false);
  const [newAffirmationEn, setNewAffirmationEn] = useState('');
  const [newAffirmationAr, setNewAffirmationAr] = useState('');
  const [volume, setVolume] = useState(0.5);

  // Fetch board data
  const fetchBoard = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/boards/${boardId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBoard(response.data);
      setElements(response.data.elements || []);
      setBackgroundType(response.data.background_type || 'color');
      if (response.data.background_type === 'image') {
        setBackgroundImage(response.data.background_value);
      } else {
        setBackgroundColor(response.data.background_value || '#0A0908');
      }
      // Note: sounds are stored but played on demand, not auto-loaded
    } catch (error) {
      toast.error(t('error'));
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [boardId, token, navigate, t]);

  // Fetch affirmations
  const fetchAffirmations = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/affirmations?language=${language}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAffirmations(response.data.affirmations || []);
      setCustomAffirmations(response.data.custom_affirmations_full || []);
    } catch (error) {
      console.error('Failed to fetch affirmations:', error);
    }
  }, [language, token]);

  useEffect(() => {
    fetchBoard();
    fetchAffirmations();
    
    return () => {
      // Cleanup audio on unmount
      stopAllSounds();
    };
  }, [fetchBoard, fetchAffirmations]);

  // Handle volume change - update gain nodes
  useEffect(() => {
    if (gainNode && audioContext) {
      gainNode.gain.setValueAtTime(volume * 0.3, audioContext.currentTime);
    }
    if (noiseGain && audioContext) {
      noiseGain.gain.setValueAtTime(volume * 0.5, audioContext.currentTime);
    }
  }, [volume]);

  // Save board
  const saveBoard = async () => {
    setSaving(true);
    try {
      await axios.put(`${API}/boards/${boardId}`, {
        elements,
        sounds: activeSounds,
        background_type: backgroundType,
        background_value: backgroundType === 'image' ? backgroundImage : backgroundColor,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(t('success'));
    } catch (error) {
      toast.error(t('error'));
    } finally {
      setSaving(false);
    }
  };

  // Play/Stop Solfeggio frequency
  const toggleFrequency = (frequency) => {
    if (activeFrequency === frequency) {
      stopAllSounds();
      setActiveFrequency(null);
      setActiveSound(null);
      setIsPlaying(false);
    } else {
      try {
        createSolfeggioTone(frequency, volume);
        setActiveFrequency(frequency);
        setActiveSound(null);
        setIsPlaying(true);
        toast.success(language === 'ar' ? `تشغيل ${frequency}Hz` : `Playing ${frequency}Hz`);
      } catch (err) {
        console.error('Failed to play frequency:', err);
        toast.error(language === 'ar' ? 'فشل تشغيل الصوت' : 'Failed to play sound');
      }
    }
  };

  // Play/Stop Zen sound
  const toggleZenSound = (sound) => {
    if (activeSound === sound.id) {
      stopAllSounds();
      setActiveSound(null);
      setActiveFrequency(null);
      setIsPlaying(false);
    } else {
      try {
        createAmbientSound(sound, volume);
        setActiveSound(sound.id);
        setActiveFrequency(null);
        setIsPlaying(true);
        toast.success(language === 'ar' ? `تشغيل ${sound.name_ar}` : `Playing ${sound.name}`);
      } catch (err) {
        console.error('Failed to play sound:', err);
        toast.error(language === 'ar' ? 'فشل تشغيل الصوت' : 'Failed to play sound');
      }
    }
  };

  // Stop all audio
  const stopAllAudio = () => {
    stopAllSounds();
    setActiveFrequency(null);
    setActiveSound(null);
    setIsPlaying(false);
  };

  // Search images
  const searchImages = async () => {
    if (!imageSearchQuery.trim()) return;
    setSearching(true);
    try {
      const results = [
        `https://source.unsplash.com/400x300/?${encodeURIComponent(imageSearchQuery)},1`,
        `https://source.unsplash.com/400x300/?${encodeURIComponent(imageSearchQuery)},2`,
        `https://source.unsplash.com/400x300/?${encodeURIComponent(imageSearchQuery)},3`,
        `https://source.unsplash.com/400x300/?${encodeURIComponent(imageSearchQuery)},4`,
        `https://source.unsplash.com/400x300/?${encodeURIComponent(imageSearchQuery)},5`,
        `https://source.unsplash.com/400x300/?${encodeURIComponent(imageSearchQuery)},6`,
      ];
      setSearchResults(results);
    } catch (error) {
      toast.error(t('error'));
    } finally {
      setSearching(false);
    }
  };

  // Add image element
  const addImageElement = (src) => {
    const newElement = {
      id: Date.now().toString(),
      type: 'image',
      src,
      x: 50 + Math.random() * 100,
      y: 50 + Math.random() * 100,
      width: 200,
      height: 150,
      rotation: 0,
      zIndex: elements.length,
    };
    setElements([...elements, newElement]);
    setShowAddDialog(false);
    setSearchResults([]);
    setImageSearchQuery('');
  };

  // Add text element
  const addTextElement = (text, isAffirmation = false) => {
    if (!text.trim()) return;
    const newElement = {
      id: Date.now().toString(),
      type: 'text',
      content: text,
      x: 50 + Math.random() * 100,
      y: 50 + Math.random() * 100,
      fontSize: 24,
      color: '#F5F0E6',
      fontFamily: 'Cormorant Garamond',
      rotation: 0,
      zIndex: elements.length,
      isAffirmation,
    };
    setElements([...elements, newElement]);
    setShowAddDialog(false);
    setNewText('');
  };

  // Create custom affirmation
  const createCustomAffirmation = async () => {
    if (!newAffirmationEn.trim() && !newAffirmationAr.trim()) return;
    
    try {
      await axios.post(`${API}/affirmations/custom`, {
        text_en: newAffirmationEn || newAffirmationAr,
        text_ar: newAffirmationAr || newAffirmationEn,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success(language === 'ar' ? 'تم إضافة التأكيد' : 'Affirmation added');
      setShowCustomAffirmationDialog(false);
      setNewAffirmationEn('');
      setNewAffirmationAr('');
      fetchAffirmations();
    } catch (error) {
      toast.error(t('error'));
    }
  };

  // Delete custom affirmation
  const deleteCustomAffirmation = async (id) => {
    try {
      await axios.delete(`${API}/affirmations/custom/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchAffirmations();
      toast.success(t('success'));
    } catch (error) {
      toast.error(t('error'));
    }
  };

  // Handle file upload
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      addImageElement(ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  // Delete element
  const deleteElement = (elementId) => {
    setElements(elements.filter(el => el.id !== elementId));
    setSelectedElement(null);
  };

  // Update element
  const updateElement = (elementId, updates) => {
    setElements(elements.map(el => 
      el.id === elementId ? { ...el, ...updates } : el
    ));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0908] flex items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0908] flex flex-col" data-testid="board-editor">
      {/* Header */}
      <header className="h-16 glass flex items-center justify-between px-4 border-b border-white/5 z-20">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/dashboard')}
            className="text-[#8A857A] hover:text-[#F5F0E6]"
            data-testid="back-btn"
          >
            <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
          </Button>
          <Input
            value={board?.title || ''}
            onChange={(e) => setBoard({ ...board, title: e.target.value })}
            className="bg-transparent border-none text-[#F5F0E6] text-lg font-light w-48 focus:ring-0"
            placeholder={t('untitledBoard')}
          />
        </div>
        
        <div className="flex items-center gap-2">
          {/* Audio Controls */}
          {isPlaying && (
            <Button
              variant="ghost"
              size="icon"
              onClick={stopAllAudio}
              className="text-[#C4A77D]"
              data-testid="stop-audio-btn"
            >
              <Square className="w-4 h-4" />
            </Button>
          )}
          
          <Button
            onClick={() => navigate(`/take5/${boardId}`)}
            variant="outline"
            className="hidden sm:flex border-[#C4A77D]/30 text-[#C4A77D] hover:bg-[#C4A77D]/10 rounded-full"
            data-testid="take5-btn"
          >
            <Play className="w-4 h-4 me-2" />
            {t('take5')}
          </Button>
          <Button
            onClick={saveBoard}
            disabled={saving}
            className="bg-[#C4A77D] hover:bg-[#C4A77D]/90 text-[#0A0908] rounded-full"
            data-testid="save-btn"
          >
            {saving ? <div className="spinner w-4 h-4" /> : <Save className="w-4 h-4 me-2" />}
            {t('save')}
          </Button>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Canvas */}
        <div 
          ref={canvasRef}
          className="flex-1 relative overflow-hidden"
          style={{
            backgroundColor: backgroundType === 'color' ? backgroundColor : '#0A0908',
            backgroundImage: backgroundType === 'image' ? `url(${backgroundImage})` : 'none',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
          onClick={() => setSelectedElement(null)}
          data-testid="board-canvas"
        >
          {/* Elements */}
          {elements.map((element) => (
            <motion.div
              key={element.id}
              className={`canvas-element ${selectedElement === element.id ? 'selected' : ''}`}
              style={{
                left: element.x,
                top: element.y,
                width: element.type === 'image' ? element.width : 'auto',
                height: element.type === 'image' ? element.height : 'auto',
                transform: `rotate(${element.rotation || 0}deg)`,
                zIndex: element.zIndex || 0,
              }}
              drag
              dragMomentum={false}
              onDragEnd={(e, info) => {
                updateElement(element.id, {
                  x: element.x + info.offset.x,
                  y: element.y + info.offset.y,
                });
              }}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedElement(element.id);
              }}
              data-testid={`element-${element.id}`}
            >
              {element.type === 'image' ? (
                <img
                  src={element.src}
                  alt=""
                  className="w-full h-full object-cover rounded-lg"
                  draggable={false}
                />
              ) : (
                <p
                  style={{
                    fontSize: element.fontSize,
                    color: element.color,
                    fontFamily: element.fontFamily,
                  }}
                  className="whitespace-pre-wrap max-w-xs"
                >
                  {element.content}
                </p>
              )}
              
              {selectedElement === element.id && (
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute -top-3 -end-3 w-6 h-6 rounded-full"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteElement(element.id);
                  }}
                >
                  <X className="w-3 h-3" />
                </Button>
              )}
            </motion.div>
          ))}
        </div>

        {/* Toolbar */}
        <aside className="w-16 sm:w-72 bg-[#0A0908] border-s border-white/5 flex flex-col">
          {/* Tool buttons (mobile) */}
          <div className="sm:hidden p-2 space-y-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => { setAddDialogType('image'); setShowAddDialog(true); }}
              className="w-12 h-12 rounded-xl bg-[#141311]"
            >
              <ImageIcon className="w-5 h-5 text-[#C4A77D]" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => { setAddDialogType('text'); setShowAddDialog(true); }}
              className="w-12 h-12 rounded-xl bg-[#141311]"
            >
              <Type className="w-5 h-5 text-[#C4A77D]" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => { setAddDialogType('affirmation'); setShowAddDialog(true); }}
              className="w-12 h-12 rounded-xl bg-[#141311]"
            >
              <Sparkles className="w-5 h-5 text-[#C4A77D]" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => { setAddDialogType('background'); setShowAddDialog(true); }}
              className="w-12 h-12 rounded-xl bg-[#141311]"
            >
              <Palette className="w-5 h-5 text-[#C4A77D]" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => { setAddDialogType('sound'); setShowAddDialog(true); }}
              className="w-12 h-12 rounded-xl bg-[#141311]"
            >
              <Music className="w-5 h-5 text-[#C4A77D]" />
            </Button>
          </div>

          {/* Tool panel (desktop) */}
          <div className="hidden sm:block flex-1 overflow-y-auto p-4">
            <Tabs defaultValue="elements" className="space-y-4">
              <TabsList className="w-full bg-[#141311] p-1 rounded-xl">
                <TabsTrigger value="elements" className="flex-1 rounded-lg data-[state=active]:bg-[#C4A77D]/20 data-[state=active]:text-[#C4A77D]">
                  <ImageIcon className="w-4 h-4" />
                </TabsTrigger>
                <TabsTrigger value="background" className="flex-1 rounded-lg data-[state=active]:bg-[#C4A77D]/20 data-[state=active]:text-[#C4A77D]">
                  <Palette className="w-4 h-4" />
                </TabsTrigger>
                <TabsTrigger value="sound" className="flex-1 rounded-lg data-[state=active]:bg-[#C4A77D]/20 data-[state=active]:text-[#C4A77D]">
                  <Music className="w-4 h-4" />
                </TabsTrigger>
              </TabsList>

              {/* Elements Tab */}
              <TabsContent value="elements" className="space-y-4">
                <Button
                  onClick={() => { setAddDialogType('image'); setShowAddDialog(true); }}
                  className="w-full justify-start bg-[#141311] hover:bg-[#1a1917] text-[#F5F0E6] rounded-xl h-12"
                >
                  <ImageIcon className="w-5 h-5 me-3 text-[#C4A77D]" />
                  {t('addImage')}
                </Button>
                <Button
                  onClick={() => { setAddDialogType('text'); setShowAddDialog(true); }}
                  className="w-full justify-start bg-[#141311] hover:bg-[#1a1917] text-[#F5F0E6] rounded-xl h-12"
                >
                  <Type className="w-5 h-5 me-3 text-[#C4A77D]" />
                  {t('addText')}
                </Button>
                <Button
                  onClick={() => { setAddDialogType('affirmation'); setShowAddDialog(true); }}
                  className="w-full justify-start bg-[#141311] hover:bg-[#1a1917] text-[#F5F0E6] rounded-xl h-12"
                >
                  <Sparkles className="w-5 h-5 me-3 text-[#C4A77D]" />
                  {t('addAffirmation')}
                </Button>

                {/* Selected element properties */}
                {selectedElement && (
                  <div className="mt-6 p-4 bg-[#141311] rounded-2xl space-y-4">
                    <h3 className="text-sm text-[#8A857A]">{language === 'ar' ? 'خصائص العنصر' : 'Element Properties'}</h3>
                    {elements.find(el => el.id === selectedElement)?.type === 'text' && (
                      <>
                        <div>
                          <label className="text-xs text-[#8A857A] mb-2 block">{language === 'ar' ? 'حجم الخط' : 'Font Size'}</label>
                          <Slider
                            value={[elements.find(el => el.id === selectedElement)?.fontSize || 24]}
                            min={12}
                            max={72}
                            step={2}
                            onValueChange={(value) => updateElement(selectedElement, { fontSize: value[0] })}
                          />
                        </div>
                        <div>
                          <label className="text-xs text-[#8A857A] mb-2 block">{language === 'ar' ? 'اللون' : 'Color'}</label>
                          <div className="flex gap-2 flex-wrap">
                            {['#F5F0E6', '#C4A77D', '#8A857A', '#4ADE80', '#60A5FA', '#F87171'].map(color => (
                              <button
                                key={color}
                                className="w-8 h-8 rounded-full border-2 border-white/10"
                                style={{ backgroundColor: color }}
                                onClick={() => updateElement(selectedElement, { color })}
                              />
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                    <Button
                      variant="destructive"
                      onClick={() => deleteElement(selectedElement)}
                      className="w-full rounded-xl"
                    >
                      <Trash2 className="w-4 h-4 me-2" />
                      {t('delete')}
                    </Button>
                  </div>
                )}
              </TabsContent>

              {/* Background Tab */}
              <TabsContent value="background" className="space-y-4">
                <div>
                  <label className="text-sm text-[#8A857A] mb-3 block">{t('background')}</label>
                  <div className="grid grid-cols-5 gap-2">
                    {backgroundColors.map(color => (
                      <button
                        key={color}
                        className={`w-full aspect-square rounded-lg border-2 transition-all ${
                          backgroundType === 'color' && backgroundColor === color
                            ? 'border-[#C4A77D] scale-110'
                            : 'border-white/10 hover:border-white/30'
                        }`}
                        style={{ backgroundColor: color }}
                        onClick={() => {
                          setBackgroundType('color');
                          setBackgroundColor(color);
                        }}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full border-white/10 text-[#8A857A] hover:text-[#F5F0E6] rounded-xl h-12"
                  >
                    <Upload className="w-5 h-5 me-2" />
                    {language === 'ar' ? 'رفع خلفية' : 'Upload Background'}
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          setBackgroundType('image');
                          setBackgroundImage(ev.target.result);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                </div>
              </TabsContent>

              {/* Sound Tab */}
              <TabsContent value="sound" className="space-y-4">
                {/* Volume Control */}
                <div className="p-4 bg-[#141311] rounded-2xl">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm text-[#8A857A]">{language === 'ar' ? 'مستوى الصوت' : 'Volume'}</label>
                    <span className="text-sm text-[#C4A77D]">{Math.round(volume * 100)}%</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <VolumeX className="w-4 h-4 text-[#8A857A]" />
                    <Slider
                      value={[volume]}
                      min={0}
                      max={1}
                      step={0.1}
                      onValueChange={(value) => setVolume(value[0])}
                      className="flex-1"
                    />
                    <Volume2 className="w-4 h-4 text-[#8A857A]" />
                  </div>
                </div>

                {/* Zen Sounds */}
                <div>
                  <h3 className="text-sm text-[#8A857A] mb-3">{language === 'ar' ? 'أصوات الطبيعة' : 'Ambient Sounds'}</h3>
                  <div className="space-y-2">
                    {zenSounds.map(sound => (
                      <button
                        key={sound.id}
                        onClick={() => toggleZenSound(sound)}
                        className={`w-full p-3 rounded-xl text-start transition-all flex items-center justify-between ${
                          activeSound === sound.id
                            ? 'bg-[#C4A77D]/20 text-[#C4A77D]'
                            : 'bg-[#141311] text-[#8A857A] hover:text-[#F5F0E6]'
                        }`}
                        data-testid={`sound-${sound.id}`}
                      >
                        <span>{language === 'ar' ? sound.name_ar : sound.name}</span>
                        {activeSound === sound.id && isPlaying && (
                          <div className="flex gap-0.5">
                            {[1,2,3,4,5].map(i => (
                              <div key={i} className="w-1 bg-[#C4A77D] rounded audio-bar" style={{ animationDelay: `${i * 0.1}s` }} />
                            ))}
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* Solfeggio Frequencies */}
                <div>
                  <h3 className="text-sm text-[#8A857A] mb-3">{language === 'ar' ? 'ترددات سولفيجيو' : 'Solfeggio Frequencies'}</h3>
                  <div className="space-y-2">
                    {solfeggioFrequencies.map(freq => (
                      <button
                        key={freq.frequency}
                        onClick={() => toggleFrequency(freq.frequency)}
                        className={`w-full p-3 rounded-xl text-start transition-all flex items-center justify-between ${
                          activeFrequency === freq.frequency
                            ? 'bg-[#C4A77D]/20 text-[#C4A77D]'
                            : 'bg-[#141311] text-[#8A857A] hover:text-[#F5F0E6]'
                        }`}
                        data-testid={`freq-${freq.frequency}`}
                      >
                        <div>
                          <span className="text-[#C4A77D] font-mono me-2">{freq.frequency}Hz</span>
                          <span>{language === 'ar' ? freq.name_ar : freq.name}</span>
                        </div>
                        {activeFrequency === freq.frequency && (
                          <div className="w-3 h-3 rounded-full bg-[#C4A77D] animate-pulse" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </aside>
      </div>

      {/* Add Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="bg-[#141311] border-white/10 max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-[#F5F0E6]">
              {addDialogType === 'image' && t('addImage')}
              {addDialogType === 'text' && t('addText')}
              {addDialogType === 'affirmation' && t('addAffirmation')}
            </DialogTitle>
            <DialogDescription className="text-[#8A857A]">
              {addDialogType === 'affirmation' && (language === 'ar' ? 'اختر من التأكيدات المعدة مسبقًا أو أضف تأكيداتك الخاصة' : 'Choose from preset affirmations or add your own')}
            </DialogDescription>
          </DialogHeader>

          {/* Image Search */}
          {addDialogType === 'image' && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder={language === 'ar' ? 'ابحث عن صور...' : 'Search images...'}
                  value={imageSearchQuery}
                  onChange={(e) => setImageSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && searchImages()}
                  className="bg-[#0A0908] border-white/10 text-[#F5F0E6] rounded-xl"
                />
                <Button
                  onClick={searchImages}
                  disabled={searching}
                  className="bg-[#C4A77D] text-[#0A0908] rounded-xl"
                >
                  {searching ? <div className="spinner w-4 h-4" /> : <Search className="w-4 h-4" />}
                </Button>
              </div>
              
              {searchResults.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {searchResults.map((url, index) => (
                    <button
                      key={index}
                      onClick={() => addImageElement(url)}
                      className="aspect-square rounded-lg overflow-hidden border border-white/10 hover:border-[#C4A77D] transition-all"
                    >
                      <img src={url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div className="border-t border-white/10 pt-4">
                <Button
                  variant="outline"
                  onClick={() => document.getElementById('image-upload')?.click()}
                  className="w-full border-white/10 text-[#8A857A] hover:text-[#F5F0E6] rounded-xl"
                >
                  <Upload className="w-5 h-5 me-2" />
                  {language === 'ar' ? 'رفع من الجهاز' : 'Upload from device'}
                </Button>
                <input
                  id="image-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </div>
            </div>
          )}

          {/* Add Text */}
          {addDialogType === 'text' && (
            <div className="space-y-4">
              <Textarea
                placeholder={language === 'ar' ? 'اكتب النص الخاص بك...' : 'Enter your text...'}
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                className="bg-[#0A0908] border-white/10 text-[#F5F0E6] rounded-xl min-h-[100px]"
              />
              <Button
                onClick={() => addTextElement(newText)}
                disabled={!newText.trim()}
                className="w-full bg-[#C4A77D] text-[#0A0908] rounded-xl"
              >
                {t('addText')}
              </Button>
            </div>
          )}

          {/* Affirmations */}
          {addDialogType === 'affirmation' && (
            <div className="space-y-4">
              {/* Add Custom Affirmation Button */}
              <Button
                onClick={() => setShowCustomAffirmationDialog(true)}
                className="w-full bg-[#C4A77D] text-[#0A0908] rounded-xl h-12"
                data-testid="add-custom-affirmation-btn"
              >
                <Plus className="w-5 h-5 me-2" />
                {language === 'ar' ? 'إضافة تأكيد خاص' : 'Add Custom Affirmation'}
              </Button>

              {/* Custom Affirmations */}
              {customAffirmations.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm text-[#C4A77D]">{language === 'ar' ? 'تأكيداتك' : 'Your Affirmations'}</h4>
                  {customAffirmations.map((aff) => (
                    <div key={aff.id} className="flex items-center gap-2">
                      <button
                        onClick={() => addTextElement(language === 'ar' ? aff.text_ar : aff.text_en, true)}
                        className="flex-1 p-4 text-start rounded-xl bg-[#C4A77D]/10 text-[#F5F0E6] hover:bg-[#C4A77D]/20 transition-all border border-[#C4A77D]/30"
                      >
                        "{language === 'ar' ? aff.text_ar : aff.text_en}"
                      </button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteCustomAffirmation(aff.id)}
                        className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {/* Preset Affirmations */}
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                <h4 className="text-sm text-[#8A857A]">{language === 'ar' ? 'تأكيدات جاهزة' : 'Preset Affirmations'}</h4>
                {affirmations.map((affirmation, index) => (
                  <button
                    key={index}
                    onClick={() => addTextElement(affirmation, true)}
                    className="w-full p-4 text-start rounded-xl bg-[#0A0908] text-[#F5F0E6] hover:bg-[#1a1917] transition-all border border-white/5"
                  >
                    "{affirmation}"
                  </button>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Custom Affirmation Dialog */}
      <Dialog open={showCustomAffirmationDialog} onOpenChange={setShowCustomAffirmationDialog}>
        <DialogContent className="bg-[#141311] border-white/10 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[#F5F0E6]">
              {language === 'ar' ? 'إضافة تأكيد خاص' : 'Add Custom Affirmation'}
            </DialogTitle>
            <DialogDescription className="text-[#8A857A]">
              {language === 'ar' ? 'أدخل تأكيدك بالإنجليزية والعربية' : 'Enter your affirmation in English and Arabic'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-4">
            <div>
              <label className="text-sm text-[#8A857A] mb-2 block">English</label>
              <Textarea
                placeholder="I am worthy of all good things..."
                value={newAffirmationEn}
                onChange={(e) => setNewAffirmationEn(e.target.value)}
                className="bg-[#0A0908] border-white/10 text-[#F5F0E6] rounded-xl"
                data-testid="affirmation-en-input"
              />
            </div>
            
            <div>
              <label className="text-sm text-[#8A857A] mb-2 block">العربية</label>
              <Textarea
                placeholder="أنا جدير بكل الأشياء الجيدة..."
                value={newAffirmationAr}
                onChange={(e) => setNewAffirmationAr(e.target.value)}
                className="bg-[#0A0908] border-white/10 text-[#F5F0E6] rounded-xl"
                dir="rtl"
                data-testid="affirmation-ar-input"
              />
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowCustomAffirmationDialog(false)}
                className="flex-1 border-white/10 text-[#8A857A] hover:text-[#F5F0E6] rounded-full"
              >
                {t('cancel')}
              </Button>
              <Button
                onClick={createCustomAffirmation}
                disabled={!newAffirmationEn.trim() && !newAffirmationAr.trim()}
                className="flex-1 bg-[#C4A77D] hover:bg-[#C4A77D]/90 text-[#0A0908] rounded-full"
                data-testid="save-affirmation-btn"
              >
                {t('save')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
