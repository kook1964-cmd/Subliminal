import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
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
} from '../components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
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
  Pause,
  Search,
  Upload,
  X,
} from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Sample affirmations (from backend)
const sampleAffirmations = {
  en: [
    "I am worthy of love and abundance",
    "My mind is calm and peaceful",
    "I attract success effortlessly",
    "I am grateful for all that I have",
    "Every day I grow stronger",
  ],
  ar: [
    "أنا جدير بالحب والوفرة",
    "عقلي هادئ ومسالم",
    "أجذب النجاح بسهولة",
    "أنا ممتن لكل ما لدي",
    "كل يوم أصبح أقوى",
  ]
};

// Solfeggio frequencies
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

// Zen sounds (placeholder URLs - would need actual audio files)
const zenSounds = [
  { id: 'ocean', name: 'Ocean Waves', name_ar: 'أمواج المحيط' },
  { id: 'rain', name: 'Rainfall', name_ar: 'صوت المطر' },
  { id: 'forest', name: 'Forest', name_ar: 'الغابة' },
  { id: 'meditation', name: 'Meditation', name_ar: 'التأمل' },
  { id: 'flute', name: 'Flute', name_ar: 'الناي' },
];

// Background colors
const backgroundColors = [
  '#0A0908', '#141311', '#1a1a2e', '#16213e', '#0f3460',
  '#1b2838', '#2d132c', '#192a51', '#3b1c32', '#1e3d59',
];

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
  const [sounds, setSounds] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [addDialogType, setAddDialogType] = useState('image');
  const [imageSearchQuery, setImageSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [newText, setNewText] = useState('');
  const [affirmations, setAffirmations] = useState([]);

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
      setSounds(response.data.sounds || []);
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
      const response = await axios.get(`${API}/affirmations?language=${language}`);
      setAffirmations(response.data.affirmations || sampleAffirmations[language]);
    } catch (error) {
      setAffirmations(sampleAffirmations[language]);
    }
  }, [language]);

  useEffect(() => {
    fetchBoard();
    fetchAffirmations();
  }, [fetchBoard, fetchAffirmations]);

  // Save board
  const saveBoard = async () => {
    setSaving(true);
    try {
      await axios.put(`${API}/boards/${boardId}`, {
        elements,
        sounds,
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

  // Search images (using Unsplash proxy or similar)
  const searchImages = async () => {
    if (!imageSearchQuery.trim()) return;
    setSearching(true);
    try {
      // Using Unsplash source for demo - in production use proper API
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

  // Handle file upload
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post(`${API}/upload`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      // Create a blob URL for the uploaded file
      const reader = new FileReader();
      reader.onload = (e) => {
        addImageElement(e.target.result);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      toast.error(t('error'));
    }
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

  // Element drag
  const handleElementDrag = (elementId, e) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    updateElement(elementId, { x, y });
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
                    <h3 className="text-sm text-[#8A857A]">Element Properties</h3>
                    {elements.find(el => el.id === selectedElement)?.type === 'text' && (
                      <>
                        <div>
                          <label className="text-xs text-[#8A857A] mb-2 block">Font Size</label>
                          <Slider
                            value={[elements.find(el => el.id === selectedElement)?.fontSize || 24]}
                            min={12}
                            max={72}
                            step={2}
                            onValueChange={(value) => updateElement(selectedElement, { fontSize: value[0] })}
                          />
                        </div>
                        <div>
                          <label className="text-xs text-[#8A857A] mb-2 block">Color</label>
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
                    Upload Background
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
                <div>
                  <h3 className="text-sm text-[#8A857A] mb-3">Zen Sounds</h3>
                  <div className="space-y-2">
                    {zenSounds.map(sound => (
                      <button
                        key={sound.id}
                        className={`w-full p-3 rounded-xl text-start transition-all ${
                          sounds.includes(sound.id)
                            ? 'bg-[#C4A77D]/20 text-[#C4A77D]'
                            : 'bg-[#141311] text-[#8A857A] hover:text-[#F5F0E6]'
                        }`}
                        onClick={() => {
                          if (sounds.includes(sound.id)) {
                            setSounds(sounds.filter(s => s !== sound.id));
                          } else {
                            setSounds([...sounds, sound.id]);
                          }
                        }}
                      >
                        {language === 'ar' ? sound.name_ar : sound.name}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-sm text-[#8A857A] mb-3">Solfeggio Frequencies</h3>
                  <div className="space-y-2">
                    {solfeggioFrequencies.map(freq => (
                      <button
                        key={freq.frequency}
                        className={`w-full p-3 rounded-xl text-start transition-all ${
                          sounds.includes(`solfeggio-${freq.frequency}`)
                            ? 'bg-[#C4A77D]/20 text-[#C4A77D]'
                            : 'bg-[#141311] text-[#8A857A] hover:text-[#F5F0E6]'
                        }`}
                        onClick={() => {
                          const id = `solfeggio-${freq.frequency}`;
                          if (sounds.includes(id)) {
                            setSounds(sounds.filter(s => s !== id));
                          } else {
                            setSounds([...sounds, id]);
                          }
                        }}
                      >
                        <span className="text-[#C4A77D] font-mono me-2">{freq.frequency}Hz</span>
                        {language === 'ar' ? freq.name_ar : freq.name}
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
              {addDialogType === 'background' && t('background')}
              {addDialogType === 'sound' && t('sounds')}
            </DialogTitle>
          </DialogHeader>

          {/* Image Search */}
          {addDialogType === 'image' && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Search images..."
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
                  Upload from device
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
                placeholder="Enter your text..."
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
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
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
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
