import { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { MainLayout } from '../components/MainLayout';
import { Send, MessageCircle, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ContactPage() {
  const { token } = useAuth();
  const { t, language } = useLanguage();

  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;

    setSending(true);
    try {
      await axios.post(`${API}/contact`, { subject, message }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSent(true);
    } catch (error) {
      toast.error(t('error'));
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <MainLayout>
        <div className="min-h-screen flex items-center justify-center p-8" data-testid="contact-success">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center max-w-md"
          >
            <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-500" />
            </div>
            <h1 className="text-3xl font-light text-[#F5F0E6] mb-4">
              {t('success')}
            </h1>
            <p className="text-[#8A857A] mb-8">
              {t('responsePromise')}
            </p>
            <Button
              onClick={() => {
                setSent(false);
                setSubject('');
                setMessage('');
              }}
              variant="outline"
              className="border-white/10 text-[#8A857A] hover:text-[#F5F0E6] rounded-full"
            >
              {language === 'ar' ? 'إرسال رسالة أخرى' : 'Send Another Message'}
            </Button>
          </motion.div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="min-h-screen flex items-center justify-center p-8" data-testid="contact-page">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg"
        >
          <div className="text-center mb-12">
            <div className="w-16 h-16 rounded-full bg-[#C4A77D]/20 flex items-center justify-center mx-auto mb-6">
              <MessageCircle className="w-8 h-8 text-[#C4A77D]" />
            </div>
            <h1 className="text-4xl font-light text-[#F5F0E6] mb-4">
              {t('contactUs')}
            </h1>
            <p className="text-[#8A857A]">
              {t('responsePromise')}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="text-sm text-[#8A857A] mb-2 block">{t('contactSubject')}</label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="bg-[#141311] border-white/10 text-[#F5F0E6] rounded-xl h-12"
                placeholder={language === 'ar' ? 'موضوع رسالتك' : 'Subject of your message'}
                required
                data-testid="contact-subject-input"
              />
            </div>

            <div>
              <label className="text-sm text-[#8A857A] mb-2 block">{t('contactMessage')}</label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="bg-[#141311] border-white/10 text-[#F5F0E6] rounded-xl min-h-[150px]"
                placeholder={language === 'ar' ? 'اكتب رسالتك هنا...' : 'Write your message here...'}
                required
                data-testid="contact-message-input"
              />
            </div>

            <Button
              type="submit"
              disabled={sending || !subject.trim() || !message.trim()}
              className="w-full h-12 bg-[#C4A77D] hover:bg-[#C4A77D]/90 text-[#0A0908] rounded-full btn-glow"
              data-testid="send-message-btn"
            >
              {sending ? (
                <div className="spinner w-5 h-5" />
              ) : (
                <>
                  <Send className="w-5 h-5 me-2" />
                  {t('sendMessage')}
                </>
              )}
            </Button>
          </form>
        </motion.div>
      </div>
    </MainLayout>
  );
}
