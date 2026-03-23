import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "./components/ui/sonner";
import { LanguageProvider } from "./contexts/LanguageContext";
import { AuthProvider, useAuth } from "./contexts/AuthContext";

// Pages
import AuthPage from "./pages/AuthPage";
import OnboardingPage from "./pages/OnboardingPage";
import WheelOfLifePage from "./pages/WheelOfLifePage";
import DashboardPage from "./pages/DashboardPage";
import BoardEditorPage from "./pages/BoardEditorPage";
import Take5Page from "./pages/Take5Page";
import BoxBreathingPage from "./pages/BoxBreathingPage";
import ManifestationPage from "./pages/ManifestationPage";
import ActionPlannerPage from "./pages/ActionPlannerPage";
import RemindersPage from "./pages/RemindersPage";
import ContactPage from "./pages/ContactPage";

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0908] flex items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  
  return children;
};

// Public Route (redirect to dashboard if authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading, user } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0908] flex items-center justify-center">
        <div className="spinner" />
      </div>
    );
  }
  
  if (isAuthenticated) {
    if (!user?.onboarding_completed) {
      return <Navigate to="/onboarding" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

// Rate App Page (simple redirect/placeholder)
const RateAppPage = () => {
  return (
    <div className="min-h-screen bg-[#0A0908] flex items-center justify-center p-8">
      <div className="text-center">
        <h1 className="text-3xl font-light text-[#F5F0E6] mb-4">Rate nc Ritual</h1>
        <p className="text-[#8A857A] mb-6">Thank you for using our app!</p>
        <p className="text-[#C4A77D]">Rating feature coming soon</p>
      </div>
    </div>
  );
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/"
        element={
          <PublicRoute>
            <AuthPage />
          </PublicRoute>
        }
      />

      {/* Protected Routes */}
      <Route
        path="/onboarding"
        element={
          <ProtectedRoute>
            <OnboardingPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/wheel-of-life"
        element={
          <ProtectedRoute>
            <WheelOfLifePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/board/:boardId"
        element={
          <ProtectedRoute>
            <BoardEditorPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/take5"
        element={
          <ProtectedRoute>
            <Take5Page />
          </ProtectedRoute>
        }
      />
      <Route
        path="/take5/:boardId"
        element={
          <ProtectedRoute>
            <Take5Page />
          </ProtectedRoute>
        }
      />
      <Route
        path="/breathing"
        element={
          <ProtectedRoute>
            <BoxBreathingPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/manifestation"
        element={
          <ProtectedRoute>
            <ManifestationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/planner"
        element={
          <ProtectedRoute>
            <ActionPlannerPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reminders"
        element={
          <ProtectedRoute>
            <RemindersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/contact"
        element={
          <ProtectedRoute>
            <ContactPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/rate"
        element={
          <ProtectedRoute>
            <RateAppPage />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="App">
            <div className="noise-overlay" />
            <AppRoutes />
            <Toaster 
              position="top-center"
              toastOptions={{
                style: {
                  background: '#141311',
                  color: '#F5F0E6',
                  border: '1px solid rgba(255,255,255,0.1)',
                },
              }}
            />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
