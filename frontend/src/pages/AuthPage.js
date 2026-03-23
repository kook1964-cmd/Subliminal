import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, Globe } from 'lucide-react';
import { toast } from 'sonner';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: ''
  });

  const { login, register } = useAuth();
  const { t, language, changeLanguage } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const user = await login(formData.email, formData.password);
        if (!user.onboarding_completed) {
          navigate('/onboarding');
        } else {
          navigate('/dashboard');
        }
      } else {
        await register(formData.email, formData.password, formData.name);
        navigate('/onboarding');
      }
    } catch (error) {
      const message = error.response?.data?.detail || t('error');
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Image */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://images.pexels.com/photos/6712373/pexels-photo-6712373.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940)'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0908] via-[#0A0908]/60 to-transparent" />
        <div className="relative z-10 flex flex-col justify-end p-12 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <h1 className="text-5xl lg:text-6xl font-light text-[#F5F0E6] leading-tight mb-6">
              {language === 'ar' ? 'أطلق العنان لقوتك الداخلية' : 'Unlock Your Inner Power'}
            </h1>
            <p className="text-lg text-[#8A857A] max-w-md leading-relaxed">
              {language === 'ar' 
                ? 'أداة لإعادة برمجة العقل الباطن من خلال التصور والتأملات الصوتية والتعرض دون الوعي'
                : 'A tool for reprogramming the subconscious mind through visualization, sound affirmations, and subliminal exposure'}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-[#0A0908]">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          {/* Language Toggle */}
          <div className="flex justify-end mb-8">
            <button
              onClick={() => changeLanguage(language === 'en' ? 'ar' : 'en')}
              className="flex items-center gap-2 text-[#8A857A] hover:text-[#C4A77D] transition-colors"
              data-testid="language-toggle"
            >
              <Globe className="w-4 h-4" />
              <span className="text-sm">{language === 'en' ? 'العربية' : 'English'}</span>
            </button>
          </div>

          {/* Logo/Brand */}
          <div className="mb-12">
            <h2 className="text-3xl font-light text-[#F5F0E6] mb-2">
              {isLogin ? t('welcomeBack') : t('createAccount')}
            </h2>
            <p className="text-[#8A857A]">
              {isLogin ? t('signIn') : t('signUp')}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div
                  key="name"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Label htmlFor="name" className="text-[#8A857A] mb-2 block">{t('name')}</Label>
                  <div className="relative">
                    <User className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8A857A]" />
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="ps-12 bg-[#141311] border-white/5 text-[#F5F0E6] h-12 rounded-xl focus:border-[#C4A77D] placeholder:text-[#8A857A]/50"
                      placeholder={t('name')}
                      required={!isLogin}
                      data-testid="name-input"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <Label htmlFor="email" className="text-[#8A857A] mb-2 block">{t('email')}</Label>
              <div className="relative">
                <Mail className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8A857A]" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="ps-12 bg-[#141311] border-white/5 text-[#F5F0E6] h-12 rounded-xl focus:border-[#C4A77D] placeholder:text-[#8A857A]/50"
                  placeholder={t('email')}
                  required
                  data-testid="email-input"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="password" className="text-[#8A857A] mb-2 block">{t('password')}</Label>
              <div className="relative">
                <Lock className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8A857A]" />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleInputChange}
                  className="ps-12 pe-12 bg-[#141311] border-white/5 text-[#F5F0E6] h-12 rounded-xl focus:border-[#C4A77D] placeholder:text-[#8A857A]/50"
                  placeholder={t('password')}
                  required
                  data-testid="password-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute end-4 top-1/2 -translate-y-1/2 text-[#8A857A] hover:text-[#C4A77D]"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-[#C4A77D] hover:bg-[#C4A77D]/90 text-[#0A0908] rounded-full font-medium btn-glow transition-all duration-300 hover:-translate-y-0.5"
              data-testid="submit-btn"
            >
              {loading ? (
                <div className="spinner w-5 h-5" />
              ) : (
                <span className="flex items-center justify-center gap-2">
                  {isLogin ? t('signIn') : t('signUp')}
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </span>
              )}
            </Button>
          </form>

          {/* Toggle Auth Mode */}
          <p className="mt-8 text-center text-[#8A857A]">
            {isLogin ? t('noAccount') : t('haveAccount')}{' '}
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-[#C4A77D] hover:underline"
              data-testid="toggle-auth-mode"
            >
              {isLogin ? t('signUp') : t('signIn')}
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
