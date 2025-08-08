import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import AuthLayout from '@/components/auth/AuthLayout';
import RegisterForm from '@/components/auth/RegisterForm';
import LoginForm from '@/components/auth/LoginForm';
import Dashboard from '@/components/dashboard/Dashboard';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import CreateCompanyForm from '@/components/auth/CreateCompanyForm';
import { hexToHsl } from '@/lib/utils';
import VerifyOtpForm from '@/components/auth/VerifyOtpForm';
import TournamentDetail from '@/components/tournaments/TournamentDetail';
import TeamManagement from '@/components/tournaments/TeamManagement';
import CoachDashboard from '@/components/coach/CoachDashboard';
import PlayerCardPublicPage from '@/components/PlayerCardPublicPage';
import ReportsPage from '@/components/dashboard/ReportsPage';
import FinancialReport from '@/components/reports/FinancialReport';
import PublicLayout from '@/components/public/PublicLayout';
import PublicHomePage from '@/components/public/PublicHomePage';
import SearchTournamentPage from '@/components/public/SearchTournamentPage';
import PublicTournamentPage from '@/components/public/PublicTournamentPage';

const ProtectedRoute = ({ children, company }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (user && !company) return <Navigate to="/create-company" replace />;
  return children;
};

const LoadingScreen = () => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-900">
    <div className="flex flex-col items-center">
      <div className="w-16 h-16 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-white mt-4 text-lg">Cargando...</p>
    </div>
  </div>
);

function App() {
  const { user, loading, signOut } = useAuth();
  const [companyData, setCompanyData] = useState(null);
  const [coachTeams, setCoachTeams] = useState([]);
  const [isCheckingCompany, setIsCheckingCompany] = useState(true);
  const [verificationData, setVerificationData] = useState(null);

  const fetchCompanyAndCoachData = async (userId, userEmail) => {
    setIsCheckingCompany(true);
    
    const { data: company, error: companyError } = await supabase
      .from('companies')
      .select('*')
      .eq('owner_id', userId)
      .single();

    const { data: teams, error: coachError } = await supabase
      .from('tournament_teams')
      .select('*, tournaments(*)')
      .eq('coach_email', userEmail);
    
    if (company) {
      setCompanyData(company);
    } else {
      setCompanyData(null);
    }
    
    if (teams) {
      setCoachTeams(teams);
    } else {
      setCoachTeams([]);
    }
    
    setIsCheckingCompany(false);
  };

  useEffect(() => {
    if (loading) {
      setIsCheckingCompany(true);
      return;
    }
    if (user) {
      fetchCompanyAndCoachData(user.id, user.email);
    } else {
      setCompanyData(null);
      setCoachTeams([]);
      setIsCheckingCompany(false);
    }
  }, [user, loading]);
  
  useEffect(() => {
    if (companyData && companyData.primary_color) {
      const root = document.documentElement;
      const hslColor = hexToHsl(companyData.primary_color);
      if (hslColor) {
        root.style.setProperty('--primary', `${hslColor.h} ${hslColor.s}% ${hslColor.l}%`);
        root.style.setProperty('--ring', `${hslColor.h} ${hslColor.s}% ${hslColor.l}%`);
      }
    }
  }, [companyData]);

  const handleLogout = async () => {
    await signOut();
    setCompanyData(null);
    setCoachTeams([]);
  };

  const handleCompanyCreated = (company) => {
    setCompanyData(company);
  };
  
  const handleCompanyUpdate = async () => {
    if(user) {
      await fetchCompanyAndCoachData(user.id, user.email);
    }
  }

  if (loading || isCheckingCompany) {
    return <LoadingScreen />;
  }
  
  // Decide which dashboard to show
  if (user) {
    if (companyData) {
      // User is an admin, show admin dashboard.
    } else if (coachTeams.length > 0) {
      // User is a coach, show coach dashboard
      return (
          <Routes>
            <Route path="/dashboard" element={<CoachDashboard coachTeams={coachTeams} user={user} onLogout={handleLogout} />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
      );
    } else if (!companyData) {
      // User is logged in but has no company, force creation.
      return (
          <Routes>
            <Route path="/create-company" element={<CreateCompanyPage onCompanyCreated={handleCompanyCreated} />} />
            <Route path="*" element={<Navigate to="/create-company" replace />} />
          </Routes>
      );
    }
  }

  return (
    <>
      <Helmet>
        <title>TorneosPro - Gestión de Torneos Deportivos Multiempresa</title>
        <meta name="description" content="Plataforma profesional para la gestión de torneos deportivos multiempresa. Organiza, gestiona y controla torneos de fútbol con herramientas avanzadas." />
      </Helmet>
      <div className="min-h-screen">
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<PublicHomePage />} />
            <Route path="/buscar-torneo" element={<SearchTournamentPage />} />
            <Route path="/player-card" element={<PlayerCardPublicPage />} />
            <Route path="/:companySlug/t/:tournamentId" element={<PublicTournamentPage />} />
            <Route path="/:companySlug/t/:tournamentId/:activeTab" element={<PublicTournamentPage />} />
          </Route>

          {/* Auth Routes */}
          <Route path="/login" element={!user ? <LoginPage setVerificationData={setVerificationData} /> : <Navigate to="/dashboard" replace />} />
          <Route path="/register" element={!user ? <RegisterPage setVerificationData={setVerificationData} /> : <Navigate to="/dashboard" replace />} />
          <Route path="/verify-otp" element={!user ? <VerifyOtpPage verificationData={verificationData} /> : <Navigate to="/dashboard" replace />} />
          <Route path="/create-company" element={user && !companyData ? <CreateCompanyPage onCompanyCreated={handleCompanyCreated} /> : <Navigate to="/dashboard" replace />} />
          
          {/* Protected Admin Routes */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute company={companyData}>
                <Dashboard company={companyData} onLogout={handleLogout} onCompanyUpdate={handleCompanyUpdate} />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/reports" 
            element={
              <ProtectedRoute company={companyData}>
                <ReportsPage company={companyData} />
              </ProtectedRoute>
            } 
          />
           <Route 
            path="/reports/financial" 
            element={
              <ProtectedRoute company={companyData}>
                <FinancialReport company={companyData} />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/tournament/:tournamentId" 
            element={
              <ProtectedRoute company={companyData}>
                <TournamentDetailWrapper company={companyData} onLogout={handleLogout} />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/tournament/:tournamentId/team/:teamId"
            element={
              <ProtectedRoute company={companyData}>
                <TeamManagementWrapper company={companyData} onLogout={handleLogout} />
              </ProtectedRoute>
            }
          />
          
          <Route path="*" element={<Navigate to={user ? "/dashboard" : "/"} replace />} />
        </Routes>
      </div>
    </>
  );
}

const TournamentDetailWrapper = ({ company, onLogout }) => {
    const { tournamentId } = useParams();
    return <TournamentDetail tournamentId={tournamentId} company={company} onLogout={onLogout} />;
};

const TeamManagementWrapper = ({ company, onLogout }) => {
    const { tournamentId, teamId } = useParams();
    return <TeamManagement tournamentId={tournamentId} teamId={teamId} company={company} onLogout={onLogout} />;
};

const LoginPage = ({ setVerificationData }) => (
  <AuthLayout title="Iniciar Sesión" subtitle="Accede a tu panel de gestión de torneos">
    <LoginForm onSwitchToRegister={() => window.location.href='/register'} onNeedsVerification={setVerificationData} />
  </AuthLayout>
);

const RegisterPage = ({ setVerificationData }) => (
  <AuthLayout title="Crear Cuenta Empresarial" subtitle="Registra tu empresa y comienza a gestionar torneos deportivos">
    <RegisterForm onSwitchToLogin={() => window.location.href='/login'} onNeedsVerification={setVerificationData} />
  </AuthLayout>
);

const VerifyOtpPage = ({ verificationData }) => (
  <AuthLayout title="Verificar tu Cuenta" subtitle="Introduce el código que te hemos enviado.">
    <VerifyOtpForm verificationData={verificationData} onVerificationSuccess={() => window.location.href='/dashboard'} onBackToLogin={() => window.location.href='/login'} />
  </AuthLayout>
);

const CreateCompanyPage = ({ onCompanyCreated }) => (
  <AuthLayout title="Un último paso..." subtitle="Dinos el nombre de tu empresa para empezar.">
    <CreateCompanyForm onCompanyCreated={onCompanyCreated} />
  </AuthLayout>
);

export default App;