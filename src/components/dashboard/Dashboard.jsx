import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { 
  Trophy, 
  Users, 
  Calendar, 
  Settings, 
  BarChart3, 
  Plus,
  LogOut,
  Building2,
  Star,
  LayoutDashboard
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import SettingsPage from '@/components/dashboard/SettingsPage';
import UpgradePlanModal from '@/components/payments/UpgradePlanModal';
import CreateTournamentForm from '@/components/tournaments/CreateTournamentForm';
import TournamentsList from '@/components/tournaments/TournamentsList';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { supabase } from '@/lib/customSupabaseClient';

const Dashboard = ({ company, onLogout, onCompanyUpdate }) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [activeView, setActiveView] = useState('dashboard');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showCreateTournamentModal, setShowCreateTournamentModal] = useState(false);
  const [tournaments, setTournaments] = useState([]);
  const [loadingTournaments, setLoadingTournaments] = useState(true);

  const hasActivePlan = company.plan !== 'free' && company.plan_status === 'active';
  const paymentsEnabled = false;

  const fetchTournaments = async () => {
    setLoadingTournaments(true);
    const { data, error } = await supabase
      .from('tournaments')
      .select('*')
      .eq('company_id', company.id)
      .order('created_at', { ascending: false });

    if (error) {
      toast({
        variant: "destructive",
        title: "Error al cargar los torneos",
        description: error.message,
      });
    } else {
      setTournaments(data);
    }
    setLoadingTournaments(false);
  };

  useEffect(() => {
    fetchTournaments();
  }, []);

  const stats = [
    { title: "Torneos Activos", value: tournaments.filter(t => t.status === 'active').length, icon: Trophy, color: "text-emerald-400" },
    { title: "Equipos Registrados", value: "0", icon: Users, color: "text-blue-400" },
    { title: "Partidos Programados", value: "0", icon: Calendar, color: "text-purple-400" },
    { title: "Ingresos del Mes", value: "$0", icon: BarChart3, color: "text-yellow-400" }
  ];

  const quickActions = [
    { title: "Crear Torneo", description: "Organiza un nuevo torneo deportivo", icon: Trophy },
    { title: "Gestionar Equipos", description: "Administra equipos y jugadores", icon: Users },
    { title: "Programar Partidos", description: "Crea calendarios de competencia", icon: Calendar },
    { title: "Ver Reportes", description: "Analiza estadísticas y finanzas", icon: BarChart3 }
  ];

  const handleCreateTournamentClick = () => {
    if (hasActivePlan || !paymentsEnabled) {
       setShowCreateTournamentModal(true);
    } else {
      setShowUpgradeModal(true);
    }
  };
  
  const handleQuickAction = (actionTitle) => {
    if (actionTitle === "Crear Torneo") {
      handleCreateTournamentClick();
      return;
    }
    toast({
      title: "🚧 Función no implementada",
      description: "¡Esta función aún no está implementada—pero no te preocupes! ¡Puedes solicitarla en tu próximo prompt! 🚀"
    });
  };

  const handlePaymentSuccess = () => {
    setShowUpgradeModal(false);
    onCompanyUpdate();
    toast({
        title: "¡Pago Exitoso!",
        description: "Tu plan ha sido actualizado. ¡Ahora puedes crear torneos!",
        variant: "default",
        className: "bg-green-500 text-white border-green-600"
    });
  };

  const handleTournamentCreated = () => {
    setShowCreateTournamentModal(false);
    fetchTournaments(); // Refresh the list
    toast({
        title: "¡Torneo Creado!",
        description: "Tu nuevo torneo ha sido creado exitosamente.",
        className: "bg-green-500 text-white"
    });
  };


  const renderContent = () => {
    switch (activeView) {
      case 'settings':
        return <SettingsPage company={company} onCompanyUpdate={onCompanyUpdate} />;
      case 'dashboard':
      default:
        return (
          <motion.div
            key="dashboard-content"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <div className="glass-effect rounded-2xl p-6 mb-8">
              <div className="flex items-center gap-4">
                {company.logo_url ? (
                  <img src={company.logo_url} alt={`${company.name} logo`} className="w-16 h-16 rounded-xl object-cover border-2 border-primary/30" />
                ) : (
                  <div className="p-4 rounded-xl bg-gradient-to-r from-primary/20 to-blue-500/20 border border-primary/30">
                    <Building2 className="w-8 h-8 text-primary" />
                  </div>
                )}
                <div>
                  <h2 className="text-2xl font-bold text-white mb-1">
                    ¡Bienvenido, {company.name}!
                  </h2>
                  <p className="text-gray-400">
                    Gestiona tus torneos deportivos desde un solo lugar
                  </p>
                </div>
                <div className="ml-auto">
                  <div className="flex items-center gap-1 text-yellow-400">
                    <Star className="w-5 h-5 fill-current" />
                    <span className="font-semibold capitalize">{company.plan}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {stats.map((stat, index) => (
                <Card key={index} className="glass-effect border-white/10 hover:border-white/20 transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-400 text-sm font-medium">{stat.title}</p>
                        <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
                      </div>
                      <div className={`p-3 rounded-lg bg-white/5 ${stat.color}`}>
                        <stat.icon className="w-6 h-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            <TournamentsList 
                tournaments={tournaments} 
                loading={loadingTournaments} 
                onCreateTournament={handleCreateTournamentClick} 
            />

          </motion.div>
        );
    }
  };

  return (
    <>
      <Helmet>
        <title>{activeView === 'settings' ? 'Configuración' : 'Dashboard'} - {company.name} - TorneosPro</title>
        <meta name="description" content="Panel de control para la gestión de torneos deportivos multiempresa" />
      </Helmet>

      {paymentsEnabled && <UpgradePlanModal 
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        companyId={company.id}
        onPaymentSuccess={handlePaymentSuccess}
      />}
      
      <Dialog open={showCreateTournamentModal} onOpenChange={setShowCreateTournamentModal}>
        <DialogContent className="glass-effect sm:max-w-[625px]">
          <DialogHeader>
            <DialogTitle className="text-white">Crear Nuevo Torneo</DialogTitle>
            <DialogDescription className="text-gray-400">
              Completa los detalles para configurar tu nuevo torneo.
            </DialogDescription>
          </DialogHeader>
          <CreateTournamentForm companyId={company.id} onTournamentCreated={handleTournamentCreated} />
        </DialogContent>
      </Dialog>

      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-effect border-b border-white/10 sticky top-0 z-50"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-gradient-to-r from-emerald-500 to-blue-500">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">TorneosPro</h1>
                  <p className="text-sm text-gray-400">{company.name}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant={activeView === 'dashboard' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setActiveView('dashboard')}
                  className="text-gray-300 hover:text-white"
                >
                  <LayoutDashboard className="w-4 h-4 mr-2" />
                  Dashboard
                </Button>
                <Button
                  variant='ghost'
                  size="sm"
                  onClick={() => navigate('/reports')}
                  className="text-gray-300 hover:text-white"
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Reportes
                </Button>
                <Button
                  variant={activeView === 'settings' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setActiveView('settings')}
                  className="text-gray-300 hover:text-white"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Configuración
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onLogout}
                  className="text-gray-300 hover:text-white"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Cerrar Sesión
                </Button>
              </div>
            </div>
          </div>
        </motion.header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <AnimatePresence mode="wait">
            {renderContent()}
          </AnimatePresence>
        </main>
      </div>
    </>
  );
};

export default Dashboard;