import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { Button } from './ui/button';
import {
  LayoutGrid,
  Play,
  Wind,
  Sparkles,
  Target,
  Bell,
  MessageCircle,
  LogOut,
  Menu,
  X,
  Globe,
  Star,
} from 'lucide-react';

const menuItems = [
  { key: 'visionBoards', icon: LayoutGrid, path: '/dashboard' },
  { key: 'take5', icon: Play, path: '/take5' },
  { key: 'boxBreathing', icon: Wind, path: '/breathing' },
  { key: 'manifestation68', icon: Sparkles, path: '/manifestation' },
  { key: 'actionPlanner', icon: Target, path: '/planner' },
  { key: 'reminders', icon: Bell, path: '/reminders' },
];

const bottomItems = [
  { key: 'rateApp', icon: Star, path: '/rate' },
  { key: 'contactUs', icon: MessageCircle, path: '/contact' },
];

export const MainLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { logout, user } = useAuth();
  const { t, language, changeLanguage } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigation = (path) => {
    navigate(path);
    setSidebarOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const toggleLanguage = () => {
    const newLang = language === 'en' ? 'ar' : 'en';
    changeLanguage(newLang);
  };

  return (
    <div className="min-h-screen bg-[#0A0908]">
      <div className="noise-overlay" />
      
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-40 glass">
        <div className="flex items-center justify-between px-4 h-16">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
            className="text-[#F5F0E6]"
            data-testid="menu-toggle"
          >
            <Menu className="w-6 h-6" />
          </Button>
          
          <h1 className="text-lg font-light text-[#F5F0E6]">nc Ritual</h1>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleLanguage}
            className="text-[#8A857A]"
          >
            <Globe className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Sidebar Backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden fixed inset-0 bg-black/60 z-40"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`menu-sidebar bg-[#0A0908] border-e border-white/5 transform transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full rtl:lg:translate-x-0'
        }`}
        data-testid="sidebar"
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between px-6 h-20 border-b border-white/5">
            <div>
              <h1 className="text-xl font-light text-[#F5F0E6]">nc Ritual</h1>
              <p className="text-xs text-[#8A857A]">{user?.name}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-[#8A857A]"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path || 
                (item.path === '/take5' && location.pathname.startsWith('/take5'));
              const Icon = item.icon;
              
              return (
                <button
                  key={item.key}
                  onClick={() => handleNavigation(item.path)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-[#C4A77D]/10 text-[#C4A77D]'
                      : 'text-[#8A857A] hover:text-[#F5F0E6] hover:bg-white/5'
                  }`}
                  data-testid={`nav-${item.key}`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm font-medium">{t(item.key)}</span>
                </button>
              );
            })}
          </nav>

          {/* Bottom Section */}
          <div className="p-4 border-t border-white/5 space-y-1">
            {bottomItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.key}
                  onClick={() => handleNavigation(item.path)}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[#8A857A] hover:text-[#F5F0E6] hover:bg-white/5 transition-all duration-200"
                  data-testid={`nav-${item.key}`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm font-medium">{t(item.key)}</span>
                </button>
              );
            })}
            
            {/* Language Toggle */}
            <button
              onClick={toggleLanguage}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[#8A857A] hover:text-[#F5F0E6] hover:bg-white/5 transition-all duration-200"
              data-testid="sidebar-language-toggle"
            >
              <Globe className="w-5 h-5" />
              <span className="text-sm font-medium">{language === 'en' ? 'العربية' : 'English'}</span>
            </button>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-400/10 transition-all duration-200"
              data-testid="logout-btn"
            >
              <LogOut className="w-5 h-5" />
              <span className="text-sm font-medium">{t('logout')}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ms-[280px] pt-16 lg:pt-0 min-h-screen">
        {children}
      </main>
    </div>
  );
};
