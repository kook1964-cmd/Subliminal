import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Switch } from '../components/ui/switch';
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
import { Checkbox } from '../components/ui/checkbox';
import { MainLayout } from '../components/MainLayout';
import { Plus, Bell, Trash2, Clock, Play, Wind, Sparkles, Target, LayoutGrid } from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const REMINDER_TYPES = [
  { value: 'take5', icon: Play, label: 'take5' },
  { value: 'breathing', icon: Wind, label: 'boxBreathing' },
  { value: 'manifestation', icon: Sparkles, label: 'manifestation68' },
  { value: 'action_planner', icon: Target, label: 'actionPlanner' },
  { value: 'board_review', icon: LayoutGrid, label: 'visionBoards' },
];

const DAYS = [
  { value: 'mon', label: 'Mon', labelAr: 'الإثنين' },
  { value: 'tue', label: 'Tue', labelAr: 'الثلاثاء' },
  { value: 'wed', label: 'Wed', labelAr: 'الأربعاء' },
  { value: 'thu', label: 'Thu', labelAr: 'الخميس' },
  { value: 'fri', label: 'Fri', labelAr: 'الجمعة' },
  { value: 'sat', label: 'Sat', labelAr: 'السبت' },
  { value: 'sun', label: 'Sun', labelAr: 'الأحد' },
];

export default function RemindersPage() {
  const { token } = useAuth();
  const { t, language } = useLanguage();

  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newReminder, setNewReminder] = useState({
    reminder_type: 'take5',
    time: '09:00',
    days: ['mon', 'tue', 'wed', 'thu', 'fri'],
    enabled: true,
  });

  const fetchReminders = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/reminders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReminders(response.data);
    } catch (error) {
      console.error('Failed to fetch reminders:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchReminders();
  }, [fetchReminders]);

  const handleCreateReminder = async () => {
    setCreating(true);
    try {
      const response = await axios.post(`${API}/reminders`, newReminder, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReminders([...reminders, response.data]);
      setShowCreateDialog(false);
      setNewReminder({
        reminder_type: 'take5',
        time: '09:00',
        days: ['mon', 'tue', 'wed', 'thu', 'fri'],
        enabled: true,
      });
      toast.success(t('reminderSaved'));
    } catch (error) {
      toast.error(t('error'));
    } finally {
      setCreating(false);
    }
  };

  const handleToggleReminder = async (reminder) => {
    try {
      await axios.put(`${API}/reminders/${reminder.id}`, {
        ...reminder,
        enabled: !reminder.enabled,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setReminders(reminders.map(r => 
        r.id === reminder.id ? { ...r, enabled: !r.enabled } : r
      ));
    } catch (error) {
      toast.error(t('error'));
    }
  };

  const handleDeleteReminder = async (reminderId) => {
    try {
      await axios.delete(`${API}/reminders/${reminderId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReminders(reminders.filter(r => r.id !== reminderId));
      toast.success(t('success'));
    } catch (error) {
      toast.error(t('error'));
    }
  };

  const toggleDay = (day) => {
    if (newReminder.days.includes(day)) {
      setNewReminder({
        ...newReminder,
        days: newReminder.days.filter(d => d !== day)
      });
    } else {
      setNewReminder({
        ...newReminder,
        days: [...newReminder.days, day]
      });
    }
  };

  const getReminderTypeInfo = (type) => {
    return REMINDER_TYPES.find(t => t.value === type) || REMINDER_TYPES[0];
  };

  return (
    <MainLayout>
      <div className="p-4 sm:p-8 max-w-2xl mx-auto" data-testid="reminders-page">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-4xl font-light text-[#F5F0E6]"
          >
            {t('reminders')}
          </motion.h1>
          
          <Button
            onClick={() => setShowCreateDialog(true)}
            className="h-11 px-6 bg-[#C4A77D] hover:bg-[#C4A77D]/90 text-[#0A0908] rounded-full btn-glow"
            data-testid="add-reminder-btn"
          >
            <Plus className="w-5 h-5 me-2" />
            {t('addReminder')}
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="spinner" />
          </div>
        ) : reminders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="w-24 h-24 rounded-full bg-[#141311] flex items-center justify-center mx-auto mb-6">
              <Bell className="w-10 h-10 text-[#8A857A]" />
            </div>
            <h2 className="text-xl text-[#F5F0E6] mb-2">{t('addReminder')}</h2>
            <p className="text-[#8A857A] mb-6">
              {language === 'ar' ? 'أضف تذكيرات لممارساتك اليومية' : 'Add reminders for your daily practices'}
            </p>
            <Button
              onClick={() => setShowCreateDialog(true)}
              className="h-11 px-6 bg-[#C4A77D] hover:bg-[#C4A77D]/90 text-[#0A0908] rounded-full"
            >
              {t('addReminder')}
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence>
              {reminders.map((reminder, index) => {
                const typeInfo = getReminderTypeInfo(reminder.reminder_type);
                const Icon = typeInfo.icon;
                
                return (
                  <motion.div
                    key={reminder.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: index * 0.05 }}
                    className={`reminder-card p-5 bg-[#141311] rounded-2xl border border-white/5 ${
                      !reminder.enabled ? 'opacity-50' : ''
                    }`}
                    data-testid={`reminder-${reminder.id}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-[#C4A77D]/10 flex items-center justify-center">
                          <Icon className="w-6 h-6 text-[#C4A77D]" />
                        </div>
                        <div>
                          <h3 className="text-[#F5F0E6] font-medium mb-1">
                            {t(typeInfo.label)}
                          </h3>
                          <div className="flex items-center gap-2 text-sm text-[#8A857A]">
                            <Clock className="w-4 h-4" />
                            <span>{reminder.time}</span>
                            <span className="mx-1">•</span>
                            <span>
                              {reminder.days?.map(d => 
                                language === 'ar' 
                                  ? DAYS.find(day => day.value === d)?.labelAr?.charAt(0)
                                  : d.charAt(0).toUpperCase()
                              ).join(' ')}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Switch
                          checked={reminder.enabled}
                          onCheckedChange={() => handleToggleReminder(reminder)}
                          data-testid={`toggle-reminder-${reminder.id}`}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteReminder(reminder.id)}
                          className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                          data-testid={`delete-reminder-${reminder.id}`}
                        >
                          <Trash2 className="w-5 h-5" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* Create Dialog */}
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogContent className="bg-[#141311] border-white/10 max-w-md">
            <DialogHeader>
              <DialogTitle className="text-[#F5F0E6]">{t('addReminder')}</DialogTitle>
            </DialogHeader>

            <div className="space-y-6 pt-4">
              {/* Reminder Type */}
              <div>
                <label className="text-sm text-[#8A857A] mb-2 block">{t('reminderType')}</label>
                <Select
                  value={newReminder.reminder_type}
                  onValueChange={(value) => setNewReminder({ ...newReminder, reminder_type: value })}
                >
                  <SelectTrigger className="bg-[#0A0908] border-white/10 text-[#F5F0E6] rounded-xl h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#141311] border-white/10">
                    {REMINDER_TYPES.map(type => {
                      const Icon = type.icon;
                      return (
                        <SelectItem key={type.value} value={type.value} className="text-[#F5F0E6]">
                          <div className="flex items-center gap-2">
                            <Icon className="w-4 h-4 text-[#C4A77D]" />
                            {t(type.label)}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {/* Time */}
              <div>
                <label className="text-sm text-[#8A857A] mb-2 block">{t('time')}</label>
                <Input
                  type="time"
                  value={newReminder.time}
                  onChange={(e) => setNewReminder({ ...newReminder, time: e.target.value })}
                  className="bg-[#0A0908] border-white/10 text-[#F5F0E6] rounded-xl h-12"
                  data-testid="reminder-time-input"
                />
              </div>

              {/* Days */}
              <div>
                <label className="text-sm text-[#8A857A] mb-3 block">{t('daysOfWeek')}</label>
                <div className="flex gap-2">
                  {DAYS.map(day => (
                    <button
                      key={day.value}
                      onClick={() => toggleDay(day.value)}
                      className={`w-10 h-10 rounded-full text-sm transition-all ${
                        newReminder.days.includes(day.value)
                          ? 'bg-[#C4A77D] text-[#0A0908]'
                          : 'bg-[#0A0908] text-[#8A857A] hover:text-[#F5F0E6]'
                      }`}
                      data-testid={`day-${day.value}`}
                    >
                      {language === 'ar' ? day.labelAr.charAt(0) : day.label.charAt(0)}
                    </button>
                  ))}
                </div>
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
                  onClick={handleCreateReminder}
                  disabled={creating || newReminder.days.length === 0}
                  className="flex-1 bg-[#C4A77D] hover:bg-[#C4A77D]/90 text-[#0A0908] rounded-full"
                  data-testid="confirm-reminder-btn"
                >
                  {creating ? <div className="spinner w-5 h-5" /> : t('save')}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
