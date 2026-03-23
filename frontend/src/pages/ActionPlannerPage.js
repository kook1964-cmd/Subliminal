import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { format } from 'date-fns';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Calendar } from '../components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../components/ui/popover';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import { Checkbox } from '../components/ui/checkbox';
import { MainLayout } from '../components/MainLayout';
import { Plus, CalendarIcon, Trash2, ChevronLeft, ChevronRight, Target } from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ActionPlannerPage() {
  const { token } = useAuth();
  const { t, language } = useLanguage();

  const [planners, setPlanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newPlanner, setNewPlanner] = useState({
    goal_title: '',
    target_date: format(new Date(), 'yyyy-MM-dd'),
    action_steps: [],
    milestones: [],
    emotional_state: '',
    motivational_quote: '',
  });
  const [newStep, setNewStep] = useState('');
  const [newMilestone, setNewMilestone] = useState('');

  const fetchPlanners = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/planners`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPlanners(response.data);
    } catch (error) {
      console.error('Failed to fetch planners:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchPlanners();
  }, [fetchPlanners]);

  const handleCreatePlanner = async () => {
    if (!newPlanner.goal_title.trim()) return;
    
    setCreating(true);
    try {
      const response = await axios.post(`${API}/planners`, newPlanner, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPlanners([response.data, ...planners]);
      setShowCreateDialog(false);
      setCurrentIndex(0);
      setNewPlanner({
        goal_title: '',
        target_date: format(new Date(), 'yyyy-MM-dd'),
        action_steps: [],
        milestones: [],
        emotional_state: '',
        motivational_quote: '',
      });
      toast.success(t('success'));
    } catch (error) {
      toast.error(t('error'));
    } finally {
      setCreating(false);
    }
  };

  const handleDeletePlanner = async (plannerId) => {
    try {
      await axios.delete(`${API}/planners/${plannerId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPlanners(planners.filter(p => p.id !== plannerId));
      if (currentIndex >= planners.length - 1) {
        setCurrentIndex(Math.max(0, currentIndex - 1));
      }
      toast.success(t('success'));
    } catch (error) {
      toast.error(t('error'));
    }
  };

  const handleUpdateStep = async (plannerId, stepIndex, completed) => {
    const planner = planners.find(p => p.id === plannerId);
    if (!planner) return;

    const updatedSteps = [...planner.action_steps];
    updatedSteps[stepIndex] = { ...updatedSteps[stepIndex], completed };

    try {
      await axios.put(`${API}/planners/${plannerId}`, {
        ...planner,
        action_steps: updatedSteps,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setPlanners(planners.map(p => 
        p.id === plannerId ? { ...p, action_steps: updatedSteps } : p
      ));
    } catch (error) {
      toast.error(t('error'));
    }
  };

  const addStepToNew = () => {
    if (!newStep.trim()) return;
    setNewPlanner({
      ...newPlanner,
      action_steps: [...newPlanner.action_steps, { text: newStep, completed: false }]
    });
    setNewStep('');
  };

  const addMilestoneToNew = () => {
    if (!newMilestone.trim()) return;
    setNewPlanner({
      ...newPlanner,
      milestones: [...newPlanner.milestones, { text: newMilestone, completed: false }]
    });
    setNewMilestone('');
  };

  const currentPlanner = planners[currentIndex];

  return (
    <MainLayout>
      <div className="p-4 sm:p-8" data-testid="planner-page">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-4xl font-light text-[#F5F0E6]"
          >
            {t('actionPlanner')}
          </motion.h1>
          
          <Button
            onClick={() => setShowCreateDialog(true)}
            className="h-11 px-6 bg-[#C4A77D] hover:bg-[#C4A77D]/90 text-[#0A0908] rounded-full btn-glow"
            data-testid="create-planner-btn"
          >
            <Plus className="w-5 h-5 me-2" />
            {t('createPlanner')}
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="spinner" />
          </div>
        ) : planners.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="w-24 h-24 rounded-full bg-[#141311] flex items-center justify-center mx-auto mb-6">
              <Target className="w-10 h-10 text-[#8A857A]" />
            </div>
            <h2 className="text-xl text-[#F5F0E6] mb-2">{t('createPlanner')}</h2>
            <p className="text-[#8A857A] mb-6">{language === 'ar' ? 'ابدأ بتخطيط أهدافك' : 'Start planning your goals'}</p>
            <Button
              onClick={() => setShowCreateDialog(true)}
              className="h-11 px-6 bg-[#C4A77D] hover:bg-[#C4A77D]/90 text-[#0A0908] rounded-full"
            >
              {t('createPlanner')}
            </Button>
          </motion.div>
        ) : (
          <div className="max-w-2xl mx-auto">
            {/* Navigation */}
            {planners.length > 1 && (
              <div className="flex items-center justify-center gap-4 mb-6">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
                  disabled={currentIndex === 0}
                  className="text-[#8A857A] hover:text-[#F5F0E6] disabled:opacity-30"
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <span className="text-[#8A857A]">
                  {currentIndex + 1} / {planners.length}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setCurrentIndex(Math.min(planners.length - 1, currentIndex + 1))}
                  disabled={currentIndex === planners.length - 1}
                  className="text-[#8A857A] hover:text-[#F5F0E6] disabled:opacity-30"
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </div>
            )}

            {/* Current Planner */}
            <AnimatePresence mode="wait">
              {currentPlanner && (
                <motion.div
                  key={currentPlanner.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-[#141311] rounded-3xl p-6 sm:p-8 border border-white/5"
                >
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <h2 className="text-2xl text-[#F5F0E6] font-light mb-2">
                        {currentPlanner.goal_title}
                      </h2>
                      <p className="text-[#8A857A] text-sm flex items-center gap-2">
                        <CalendarIcon className="w-4 h-4" />
                        {currentPlanner.target_date}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeletePlanner(currentPlanner.id)}
                      className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                      data-testid="delete-planner-btn"
                    >
                      <Trash2 className="w-5 h-5" />
                    </Button>
                  </div>

                  {/* Action Steps */}
                  <div className="mb-6">
                    <h3 className="text-sm text-[#8A857A] mb-4">{t('actionSteps')}</h3>
                    <div className="space-y-3">
                      {currentPlanner.action_steps?.map((step, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-3 p-3 bg-[#0A0908] rounded-xl"
                        >
                          <Checkbox
                            checked={step.completed}
                            onCheckedChange={(checked) => 
                              handleUpdateStep(currentPlanner.id, index, checked)
                            }
                            data-testid={`step-checkbox-${index}`}
                          />
                          <span className={`flex-1 ${step.completed ? 'text-[#8A857A] line-through' : 'text-[#F5F0E6]'}`}>
                            {step.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Milestones */}
                  {currentPlanner.milestones?.length > 0 && (
                    <div className="mb-6">
                      <h3 className="text-sm text-[#8A857A] mb-4">{t('milestones')}</h3>
                      <div className="flex flex-wrap gap-2">
                        {currentPlanner.milestones.map((milestone, index) => (
                          <span
                            key={index}
                            className="px-3 py-1.5 bg-[#C4A77D]/10 text-[#C4A77D] rounded-full text-sm"
                          >
                            {milestone.text}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Emotional State */}
                  {currentPlanner.emotional_state && (
                    <div className="mb-6">
                      <h3 className="text-sm text-[#8A857A] mb-2">{t('emotionalState')}</h3>
                      <p className="text-[#F5F0E6] italic">"{currentPlanner.emotional_state}"</p>
                    </div>
                  )}

                  {/* Motivational Quote */}
                  {currentPlanner.motivational_quote && (
                    <div className="p-4 bg-[#0A0908] rounded-2xl border-s-4 border-[#C4A77D]">
                      <p className="text-[#F5F0E6] italic">"{currentPlanner.motivational_quote}"</p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Create Dialog */}
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogContent className="bg-[#141311] border-white/10 max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-[#F5F0E6]">{t('createPlanner')}</DialogTitle>
            </DialogHeader>

            <div className="space-y-6 pt-4">
              {/* Goal Title */}
              <div>
                <label className="text-sm text-[#8A857A] mb-2 block">{t('goalTitle')}</label>
                <Input
                  value={newPlanner.goal_title}
                  onChange={(e) => setNewPlanner({ ...newPlanner, goal_title: e.target.value })}
                  className="bg-[#0A0908] border-white/10 text-[#F5F0E6] rounded-xl"
                  placeholder={language === 'ar' ? 'ما هو هدفك؟' : 'What is your goal?'}
                  data-testid="goal-title-input"
                />
              </div>

              {/* Target Date */}
              <div>
                <label className="text-sm text-[#8A857A] mb-2 block">{t('targetDate')}</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start bg-[#0A0908] border-white/10 text-[#F5F0E6] rounded-xl h-11"
                    >
                      <CalendarIcon className="w-4 h-4 me-2" />
                      {newPlanner.target_date}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 bg-[#141311] border-white/10">
                    <Calendar
                      mode="single"
                      selected={new Date(newPlanner.target_date)}
                      onSelect={(date) => {
                        if (date) {
                          setNewPlanner({ ...newPlanner, target_date: format(date, 'yyyy-MM-dd') });
                        }
                      }}
                      className="bg-[#141311]"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Action Steps */}
              <div>
                <label className="text-sm text-[#8A857A] mb-2 block">{t('actionSteps')}</label>
                <div className="flex gap-2 mb-2">
                  <Input
                    value={newStep}
                    onChange={(e) => setNewStep(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addStepToNew()}
                    className="bg-[#0A0908] border-white/10 text-[#F5F0E6] rounded-xl"
                    placeholder={language === 'ar' ? 'أضف خطوة...' : 'Add a step...'}
                  />
                  <Button onClick={addStepToNew} className="bg-[#C4A77D] text-[#0A0908] rounded-xl">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                {newPlanner.action_steps.length > 0 && (
                  <div className="space-y-2">
                    {newPlanner.action_steps.map((step, index) => (
                      <div key={index} className="flex items-center gap-2 p-2 bg-[#0A0908] rounded-lg">
                        <span className="text-[#F5F0E6] text-sm flex-1">{step.text}</span>
                        <button
                          onClick={() => setNewPlanner({
                            ...newPlanner,
                            action_steps: newPlanner.action_steps.filter((_, i) => i !== index)
                          })}
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Milestones */}
              <div>
                <label className="text-sm text-[#8A857A] mb-2 block">{t('milestones')}</label>
                <div className="flex gap-2 mb-2">
                  <Input
                    value={newMilestone}
                    onChange={(e) => setNewMilestone(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addMilestoneToNew()}
                    className="bg-[#0A0908] border-white/10 text-[#F5F0E6] rounded-xl"
                    placeholder={language === 'ar' ? 'أضف معلمًا...' : 'Add a milestone...'}
                  />
                  <Button onClick={addMilestoneToNew} className="bg-[#C4A77D] text-[#0A0908] rounded-xl">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                {newPlanner.milestones.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {newPlanner.milestones.map((milestone, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-[#C4A77D]/10 text-[#C4A77D] rounded-full text-sm flex items-center gap-2"
                      >
                        {milestone.text}
                        <button
                          onClick={() => setNewPlanner({
                            ...newPlanner,
                            milestones: newPlanner.milestones.filter((_, i) => i !== index)
                          })}
                          className="hover:text-red-400"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Emotional State */}
              <div>
                <label className="text-sm text-[#8A857A] mb-2 block">{t('emotionalState')}</label>
                <Textarea
                  value={newPlanner.emotional_state}
                  onChange={(e) => setNewPlanner({ ...newPlanner, emotional_state: e.target.value })}
                  className="bg-[#0A0908] border-white/10 text-[#F5F0E6] rounded-xl"
                  placeholder={language === 'ar' ? 'كيف ستشعر عند تحقيق هذا الهدف؟' : 'How will you feel when you achieve this goal?'}
                />
              </div>

              {/* Motivational Quote */}
              <div>
                <label className="text-sm text-[#8A857A] mb-2 block">{t('motivationalQuote')}</label>
                <Input
                  value={newPlanner.motivational_quote}
                  onChange={(e) => setNewPlanner({ ...newPlanner, motivational_quote: e.target.value })}
                  className="bg-[#0A0908] border-white/10 text-[#F5F0E6] rounded-xl"
                  placeholder={language === 'ar' ? 'اقتباس ملهم...' : 'An inspiring quote...'}
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setShowCreateDialog(false)}
                  className="flex-1 border-white/10 text-[#8A857A] hover:text-[#F5F0E6] rounded-full"
                >
                  {t('cancel')}
                </Button>
                <Button
                  onClick={handleCreatePlanner}
                  disabled={creating || !newPlanner.goal_title.trim()}
                  className="flex-1 bg-[#C4A77D] hover:bg-[#C4A77D]/90 text-[#0A0908] rounded-full"
                  data-testid="confirm-create-planner-btn"
                >
                  {creating ? <div className="spinner w-5 h-5" /> : t('createPlanner')}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
