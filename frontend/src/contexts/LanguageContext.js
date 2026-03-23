import { createContext, useContext, useState, useEffect } from 'react';

const translations = {
  en: {
    // Auth
    login: "Login",
    register: "Register",
    email: "Email",
    password: "Password",
    name: "Name",
    createAccount: "Create Account",
    welcomeBack: "Welcome Back",
    noAccount: "Don't have an account?",
    haveAccount: "Already have an account?",
    signIn: "Sign In",
    signUp: "Sign Up",
    
    // Onboarding
    innerVoiceTitle: "Find Your Inner Voice",
    innerVoiceSubtitle: "Take a moment to breathe and center yourself",
    breatheIn: "Breathe in...",
    breatheOut: "Breathe out...",
    hold: "Hold...",
    tapToContinue: "Tap anywhere to continue",
    letGo: "Let go of distractions",
    bePresent: "Be fully present",
    openYourMind: "Open your mind to possibilities",
    
    // Wheel of Life
    wheelOfLife: "Wheel of Life",
    wheelSubtitle: "Assess your life balance",
    health: "Health",
    wealth: "Wealth",
    love: "Love",
    career: "Career",
    personalGrowth: "Personal Growth",
    funRecreation: "Fun & Recreation",
    physicalEnvironment: "Physical Environment",
    familyFriends: "Family & Friends",
    selectFocus: "Select an area to focus on",
    createMyVisionBoard: "Create My Vision Board",
    dontShowAgain: "Don't show this again",
    
    // Vision Boards
    myVisionBoards: "My Vision Boards",
    createNewBoard: "Create New Board",
    boardTitle: "Board Title",
    untitledBoard: "Untitled Board",
    editBoard: "Edit Board",
    deleteBoard: "Delete Board",
    confirmDelete: "Are you sure you want to delete this board?",
    addImage: "Add Image",
    addText: "Add Text",
    addAffirmation: "Add Affirmation",
    background: "Background",
    sounds: "Sounds",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    
    // Take 5
    take5: "Take 5",
    take5Subtitle: "Subconscious Reprogramming Session",
    sessionLength: "Session Length",
    minutes: "minutes",
    startSession: "Start Session",
    endSession: "End Session",
    continueSession: "Continue",
    flashWarning: "Warning: This session contains rapidly flashing content",
    epilepsyWarning: "Not recommended for those with photosensitive epilepsy",
    drivingWarning: "Do not use while driving",
    iUnderstand: "I Understand",
    sessionComplete: "Session Complete",
    flashesCompleted: "flashes completed",
    timeSpent: "time spent",
    
    // Box Breathing
    boxBreathing: "Box Breathing",
    boxBreathingSubtitle: "Calm your mind, one breath at a time",
    cycles: "Cycles",
    duration: "Duration",
    startBreathing: "Start Breathing",
    inhale: "Inhale",
    exhale: "Exhale",
    
    // 68 Second Manifestation
    manifestation68: "68-Second Manifestation",
    manifestationSubtitle: "Focus on your desire for 68 seconds",
    ignition: "Ignition",
    manifestation: "Manifestation",
    feelTheJoy: "Feel the joy as if it is already done",
    chooseDesire: "Choose ONE clear desire",
    releaseDoubt: "Release all doubt and contradiction",
    startManifestation: "Begin Manifestation",
    
    // Action Planner
    actionPlanner: "Action Planner",
    goalTitle: "Goal Title",
    targetDate: "Target Completion Date",
    actionSteps: "Action Steps",
    milestones: "Milestones",
    emotionalState: "How will you feel when achieved?",
    motivationalQuote: "Motivational Quote",
    addStep: "Add Step",
    addMilestone: "Add Milestone",
    createPlanner: "Create Planner",
    
    // Reminders
    reminders: "Reminders",
    addReminder: "Add Reminder",
    reminderType: "Reminder Type",
    time: "Time",
    daysOfWeek: "Days of Week",
    enabled: "Enabled",
    reminderSaved: "Reminder Saved",
    
    // Menu
    menu: "Menu",
    visionBoards: "Vision Boards",
    settings: "Settings",
    rateApp: "Rate App",
    contactUs: "Contact Us",
    logout: "Logout",
    language: "Language",
    english: "English",
    arabic: "العربية",
    
    // Contact
    contactSubject: "Subject",
    contactMessage: "Message",
    sendMessage: "Send Message",
    responsePromise: "We'll respond within 24 hours",
    
    // General
    loading: "Loading...",
    error: "An error occurred",
    success: "Success",
    confirm: "Confirm",
    back: "Back",
    next: "Next",
    skip: "Skip",
    done: "Done",
  },
  ar: {
    // Auth
    login: "تسجيل الدخول",
    register: "إنشاء حساب",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    name: "الاسم",
    createAccount: "إنشاء حساب",
    welcomeBack: "مرحبًا بعودتك",
    noAccount: "ليس لديك حساب؟",
    haveAccount: "لديك حساب بالفعل؟",
    signIn: "تسجيل الدخول",
    signUp: "التسجيل",
    
    // Onboarding
    innerVoiceTitle: "اعثر على صوتك الداخلي",
    innerVoiceSubtitle: "خذ لحظة للتنفس والتركيز",
    breatheIn: "تنفس للداخل...",
    breatheOut: "تنفس للخارج...",
    hold: "احتفظ...",
    tapToContinue: "انقر في أي مكان للمتابعة",
    letGo: "تخلص من المشتتات",
    bePresent: "كن حاضرًا بالكامل",
    openYourMind: "افتح عقلك للإمكانيات",
    
    // Wheel of Life
    wheelOfLife: "عجلة الحياة",
    wheelSubtitle: "قيّم توازن حياتك",
    health: "الصحة",
    wealth: "الثروة",
    love: "الحب",
    career: "المهنة",
    personalGrowth: "النمو الشخصي",
    funRecreation: "المرح والترفيه",
    physicalEnvironment: "البيئة المادية",
    familyFriends: "العائلة والأصدقاء",
    selectFocus: "اختر مجالًا للتركيز عليه",
    createMyVisionBoard: "إنشاء لوحة الرؤية",
    dontShowAgain: "لا تظهر هذا مرة أخرى",
    
    // Vision Boards
    myVisionBoards: "لوحات الرؤية",
    createNewBoard: "إنشاء لوحة جديدة",
    boardTitle: "عنوان اللوحة",
    untitledBoard: "لوحة بدون عنوان",
    editBoard: "تعديل اللوحة",
    deleteBoard: "حذف اللوحة",
    confirmDelete: "هل أنت متأكد من حذف هذه اللوحة؟",
    addImage: "إضافة صورة",
    addText: "إضافة نص",
    addAffirmation: "إضافة تأكيد",
    background: "الخلفية",
    sounds: "الأصوات",
    save: "حفظ",
    cancel: "إلغاء",
    delete: "حذف",
    
    // Take 5
    take5: "خذ 5",
    take5Subtitle: "جلسة إعادة برمجة اللاوعي",
    sessionLength: "مدة الجلسة",
    minutes: "دقائق",
    startSession: "بدء الجلسة",
    endSession: "إنهاء الجلسة",
    continueSession: "متابعة",
    flashWarning: "تحذير: تحتوي هذه الجلسة على محتوى وميض سريع",
    epilepsyWarning: "غير موصى به لمن يعانون من الصرع الضوئي",
    drivingWarning: "لا تستخدم أثناء القيادة",
    iUnderstand: "أفهم",
    sessionComplete: "اكتملت الجلسة",
    flashesCompleted: "ومضات مكتملة",
    timeSpent: "الوقت المستغرق",
    
    // Box Breathing
    boxBreathing: "التنفس المربع",
    boxBreathingSubtitle: "هدئ عقلك، نفس واحد في كل مرة",
    cycles: "الدورات",
    duration: "المدة",
    startBreathing: "ابدأ التنفس",
    inhale: "شهيق",
    exhale: "زفير",
    
    // 68 Second Manifestation
    manifestation68: "تجلي الـ 68 ثانية",
    manifestationSubtitle: "ركز على رغبتك لمدة 68 ثانية",
    ignition: "الإشعال",
    manifestation: "التجلي",
    feelTheJoy: "اشعر بالفرح كأنه قد تحقق بالفعل",
    chooseDesire: "اختر رغبة واحدة واضحة",
    releaseDoubt: "تخلص من كل الشك والتناقض",
    startManifestation: "ابدأ التجلي",
    
    // Action Planner
    actionPlanner: "مخطط العمل",
    goalTitle: "عنوان الهدف",
    targetDate: "تاريخ الإنجاز المستهدف",
    actionSteps: "خطوات العمل",
    milestones: "المعالم",
    emotionalState: "كيف ستشعر عند تحقيقه؟",
    motivationalQuote: "اقتباس تحفيزي",
    addStep: "إضافة خطوة",
    addMilestone: "إضافة معلم",
    createPlanner: "إنشاء مخطط",
    
    // Reminders
    reminders: "التذكيرات",
    addReminder: "إضافة تذكير",
    reminderType: "نوع التذكير",
    time: "الوقت",
    daysOfWeek: "أيام الأسبوع",
    enabled: "مفعل",
    reminderSaved: "تم حفظ التذكير",
    
    // Menu
    menu: "القائمة",
    visionBoards: "لوحات الرؤية",
    settings: "الإعدادات",
    rateApp: "قيّم التطبيق",
    contactUs: "تواصل معنا",
    logout: "تسجيل الخروج",
    language: "اللغة",
    english: "English",
    arabic: "العربية",
    
    // Contact
    contactSubject: "الموضوع",
    contactMessage: "الرسالة",
    sendMessage: "إرسال الرسالة",
    responsePromise: "سنرد خلال 24 ساعة",
    
    // General
    loading: "جاري التحميل...",
    error: "حدث خطأ",
    success: "نجاح",
    confirm: "تأكيد",
    back: "رجوع",
    next: "التالي",
    skip: "تخطي",
    done: "تم",
  }
};

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('en');
  const [direction, setDirection] = useState('ltr');

  useEffect(() => {
    const savedLang = localStorage.getItem('nc-ritual-language');
    if (savedLang) {
      setLanguage(savedLang);
      setDirection(savedLang === 'ar' ? 'rtl' : 'ltr');
    }
  }, []);

  useEffect(() => {
    document.documentElement.dir = direction;
    document.documentElement.lang = language;
    localStorage.setItem('nc-ritual-language', language);
  }, [language, direction]);

  const changeLanguage = (lang) => {
    setLanguage(lang);
    setDirection(lang === 'ar' ? 'rtl' : 'ltr');
  };

  const t = (key) => {
    return translations[language][key] || translations['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, direction, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
