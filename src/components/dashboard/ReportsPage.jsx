import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { 
  Trophy, 
  Users, 
  UserCheck, 
  DollarSign, 
  ClipboardList, 
  ShieldX, 
  Loader2, 
  ArrowLeft,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';

const StatCard = ({ title, value, icon: Icon, link, color }) => {
  return (
    <Link to={link} className="block transition-all duration-300 hover:scale-105 hover:shadow-2xl">
      <Card className="glass-effect overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-400">{title}</CardTitle>
          <Icon className={`h-5 w-5 ${color || 'text-primary'}`} />
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-white">{value}</div>
        </CardContent>
      </Card>
    </Link>
  );
};

const FinanceStatCard = ({ title, value, icon: Icon, color, description }) => (
    <Card className="glass-effect">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-gray-400">{title}</CardTitle>
        <Icon className={`h-5 w-5 ${color}`} />
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold ${color}`}>
            {new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(value)}
        </div>
        <p className="text-xs text-gray-500">{description}</p>
      </CardContent>
    </Card>
);

const ReportsPage = ({ company }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchAllStats = async () => {
      setLoading(true);
      try {
        const rpcParams = { _company_id: company.id };
        
        const activeTournamentsPromise = supabase.from('tournaments').select('id', { count: 'exact' }).eq('company_id', company.id).eq('status', 'active');
        const totalTeamsPromise = supabase.from('tournament_teams').select('id', { count: 'exact' }).eq('company_id', company.id);
        const totalPlayersPromise = supabase.from('team_players').select('id', { count: 'exact' }).eq('company_id', company.id);
        const finishedMatchesPromise = supabase.from('matches').select('id', { count: 'exact' }).eq('company_id', company.id).eq('status', 'finished');
        const sanctionsPromise = supabase.from('disciplinary_actions').select('id', { count: 'exact' }).eq('company_id', company.id);
        
        const registrationsPromise = supabase.from('tournaments').select('registration_fee, tournament_teams(count)').eq('company_id', company.id);
        const finesPromise = supabase.from('disciplinary_actions').select('fine_amount').eq('company_id', company.id).eq('fine_status', 'paid');
        const expensesPromise = supabase.from('tournament_expenses').select('amount').eq('company_id', company.id);

        const [
            { count: activeTournaments },
            { count: totalTeams },
            { count: totalPlayers },
            { count: finishedMatches },
            { count: sanctionsCount },
            { data: registrationsData },
            { data: finesData },
            { data: expensesData }
        ] = await Promise.all([
            activeTournamentsPromise,
            totalTeamsPromise,
            totalPlayersPromise,
            finishedMatchesPromise,
            sanctionsPromise,
            registrationsPromise,
            finesPromise,
            expensesPromise
        ]);
        
        const totalRegistrationIncome = registrationsData.reduce((acc, t) => acc + (t.registration_fee || 0) * (t.tournament_teams[0]?.count || 0), 0);
        const totalFinesIncome = finesData.reduce((acc, f) => acc + (f.fine_amount || 0), 0);
        const totalExpenses = expensesData.reduce((acc, e) => acc + (e.amount || 0), 0);

        const totalIncome = totalRegistrationIncome + totalFinesIncome;
        const balance = totalIncome - totalExpenses;

        setStats({
          activeTournaments: activeTournaments || 0,
          totalTeams: totalTeams || 0,
          totalPlayers: totalPlayers || 0,
          finishedMatches: finishedMatches || 0,
          sanctions: sanctionsCount || 0,
          finance: {
            income: totalIncome,
            expenses: totalExpenses,
            balance: balance,
          }
        });

      } catch (error) {
        toast({
          variant: "destructive",
          title: "Error al cargar las estadísticas",
          description: error.message,
        });
      } finally {
        setLoading(false);
      }
    };

    if (company) {
      fetchAllStats();
    }
  }, [company, toast]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Reportes y Estadísticas - {company.name}</title>
      </Helmet>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 text-white p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <Link to="/" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4">
              <ArrowLeft className="w-5 h-5" /> Volver al Dashboard
            </Link>
            <h1 className="text-4xl font-bold">Reportes y Estadísticas</h1>
            <p className="text-gray-400 mt-2">Una visión gerencial completa de todas tus operaciones.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <StatCard title="Torneos Activos" value={stats.activeTournaments} icon={Trophy} link="/reports/tournaments" color="text-emerald-400" />
            <StatCard title="Equipos Inscritos" value={stats.totalTeams} icon={Users} link="/reports/teams" color="text-blue-400" />
            <StatCard title="Jugadores Registrados" value={stats.totalPlayers} icon={UserCheck} link="/reports/players" color="text-indigo-400" />
            <StatCard title="Partidos Finalizados" value={stats.finishedMatches} icon={ClipboardList} link="/reports/matches" color="text-purple-400" />
            <StatCard title="Sanciones Registradas" value={stats.sanctions} icon={ShieldX} link="/reports/sanctions" color="text-orange-400" />
          </div>

          <Link to="/reports/financial" className="block transition-all duration-300 hover:scale-105 hover:shadow-2xl">
            <Card className="glass-effect">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="w-6 h-6 text-yellow-400" />
                  <span>Estado Financiero General</span>
                </CardTitle>
                <p className="text-gray-400 text-sm">Resumen de ingresos, gastos y balance de todos los torneos. Haz clic para ver el detalle.</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <FinanceStatCard 
                    title="Ingresos Totales" 
                    value={stats.finance.income}
                    icon={TrendingUp}
                    color="text-emerald-400"
                    description="Inscripciones y multas pagadas"
                  />
                  <FinanceStatCard 
                    title="Gastos Totales" 
                    value={stats.finance.expenses}
                    icon={TrendingDown}
                    color="text-red-400"
                    description="Gastos de arbitraje, logística, etc."
                  />
                  <FinanceStatCard 
                    title="Balance General" 
                    value={stats.finance.balance}
                    icon={DollarSign}
                    color={stats.finance.balance >= 0 ? 'text-green-400' : 'text-red-400'}
                    description="Resultado final de operaciones"
                  />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </>
  );
};

export default ReportsPage;