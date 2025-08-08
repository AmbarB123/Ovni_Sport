import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Helmet } from 'react-helmet';
import { supabase } from '@/lib/customSupabaseClient';
import { Link } from 'react-router-dom';
import { Trophy, Settings, Users, Calendar, BarChart3, LogOut, ChevronLeft, Loader2, Info, ShieldX, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import ScheduleTab from './ScheduleTab';
import CreateTeamForm from './CreateTeamForm';
import TeamsTab from './TeamsTab';
import SanctionsTab from './SanctionsTab';
import TournamentSettingsTab from './TournamentSettingsTab';
import FinanceTab from './FinanceTab';
import StandingsTab from './StandingsTab';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const TournamentDetail = ({ tournamentId, company, onLogout }) => {
    const { toast } = useToast();
    const [tournament, setTournament] = useState(null);
    const [teams, setTeams] = useState([]);
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('teams');
    const [showCreateTeamModal, setShowCreateTeamModal] = useState(false);

    const fetchTournamentData = async () => {
        setLoading(true);
        try {
            const tournamentPromise = supabase
                .from('tournaments')
                .select('*, companies(slug)')
                .eq('id', tournamentId)
                .single();

            const teamsPromise = supabase
                .from('tournament_teams')
                .select('*, team_players(count)')
                .eq('tournament_id', tournamentId)
                .order('name', { ascending: true });
            
            const matchesPromise = supabase
                .from('matches')
                .select('*, team1:tournament_teams!matches_team1_id_fkey(id, name), team2:tournament_teams!matches_team2_id_fkey(id, name)')
                .eq('tournament_id', tournamentId)
                .order('match_datetime', { ascending: true });

            const [
                { data: tournamentData, error: tournamentError }, 
                { data: teamsData, error: teamsError },
                { data: matchesData, error: matchesError }
            ] = await Promise.all([tournamentPromise, teamsPromise, matchesPromise]);
            
            if (tournamentError) throw tournamentError;
            if (teamsError) throw teamsError;
            if (matchesError) throw matchesError;

            setTournament({
                ...tournamentData,
                company_slug: tournamentData.companies.slug
            });
            setTeams(teamsData);
            setMatches(matchesData);

        } catch (error) {
             toast({
                variant: "destructive",
                title: "Error al cargar datos del torneo",
                description: error.message,
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (tournamentId) {
            fetchTournamentData();
        }
    }, [tournamentId]);
    
    const publicRegistrationLink = `${window.location.origin}/${tournament?.company_slug}/t/${tournament?.id}/register`;

    const copyToClipboard = () => {
        navigator.clipboard.writeText(publicRegistrationLink);
        toast({
            title: "¡Enlace copiado!",
            description: "El enlace de inscripción pública ha sido copiado al portapapeles.",
            className: "bg-blue-500 text-white"
        });
    };

    const handleTeamCreated = (newTeam) => {
        setTeams([...teams, {...newTeam, team_players: [{count: 0}]}].sort((a, b) => a.name.localeCompare(b.name)));
        setShowCreateTeamModal(false);
        toast({
            title: "¡Equipo Creado!",
            description: `El equipo "${newTeam.name}" ha sido añadido al torneo.`,
            className: "bg-green-500 text-white"
        });
    };

    const handleTournamentUpdated = (updatedTournament) => {
        setTournament(prev => ({...prev, ...updatedTournament}));
        fetchTournamentData(); // Refetch all data to ensure consistency
    };
    
    const renderContent = () => {
        if (loading) {
            return (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-12 h-12 text-primary animate-spin" />
                </div>
            );
        }

        if (!tournament) {
            return <div className="text-center py-20 text-white">No se encontró el torneo.</div>;
        }

        const TABS_CONFIG = [
            { id: 'teams', label: 'Equipos', icon: Users, content: <TeamsTab tournament={tournament} teams={teams} onShowCreateTeamModal={() => setShowCreateTeamModal(true)} onCopyLink={copyToClipboard} /> },
            { id: 'schedule', label: 'Calendario', icon: Calendar, content: <ScheduleTab tournament={tournament} teams={teams} company={company} /> },
            { id: 'standings', label: 'Clasificación', icon: BarChart3, content: <StandingsTab tournament={tournament} teams={teams} /> },
            { id: 'finance', label: 'Finanzas', icon: DollarSign, content: <FinanceTab tournament={tournament} company={company} /> },
            { id: 'sanctions', label: 'Sanciones', icon: ShieldX, content: <SanctionsTab tournament={tournament} teams={teams} matches={matches} company={company} /> },
            { id: 'settings', label: 'Configuración', icon: Settings, content: <TournamentSettingsTab tournament={tournament} onTournamentUpdated={handleTournamentUpdated} /> },
        ];

        return (
            <>
                <Helmet>
                    <title>{tournament.name} - TorneosPro</title>
                </Helmet>

                 <div className="mb-8">
                  <Card className="glass-effect overflow-hidden">
                    <div className="p-6">
                      <h2 className="text-3xl font-bold text-white mb-2">{tournament.name}</h2>
                      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-gray-400">
                        <span><Trophy className="w-4 h-4 inline mr-2 text-primary" />{tournament.modality}</span>
                        <span><Info className="w-4 h-4 inline mr-2 text-primary" />{tournament.category}</span>
                        <span><Calendar className="w-4 h-4 inline mr-2 text-primary" />{new Date(tournament.start_date).toLocaleDateString()} - {new Date(tournament.end_date).toLocaleDateString()}</span>
                        <span><Users className="w-4 h-4 inline mr-2 text-primary" />{teams.length} Equipos</span>
                      </div>
                    </div>
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <div className="bg-black/20 px-6 border-t border-white/10">
                            <TabsList className="bg-transparent p-0 -mb-px overflow-x-auto">
                                {TABS_CONFIG.map(tab => (
                                   <TabsTrigger
                                      key={tab.id}
                                      value={tab.id}
                                      className="whitespace-nowrap py-4 px-3 border-b-2 font-medium text-sm transition-colors duration-200 data-[state=active]:border-primary data-[state=active]:text-primary data-[state=inactive]:border-transparent data-[state=inactive]:text-gray-400 hover:text-white hover:border-gray-300 rounded-none"
                                    >
                                      <tab.icon className="w-4 h-4 mr-2 inline" />
                                      {tab.label}
                                   </TabsTrigger>
                                ))}
                            </TabsList>
                        </div>
                        <AnimatePresence mode="wait">
                            <motion.div
                              key={activeTab}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -20 }}
                              transition={{ duration: 0.2 }}
                              className="p-0"
                            >
                                {TABS_CONFIG.map(tab => (
                                    <TabsContent key={tab.id} value={tab.id} className="mt-0 p-6">
                                        {React.cloneElement(tab.content, { key: activeTab })}
                                    </TabsContent>
                                ))}
                            </motion.div>
                        </AnimatePresence>
                    </Tabs>
                  </Card>
                 </div>
            </>
        );
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
            <header className="glass-effect border-b border-white/10 sticky top-0 z-50">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                  <div className="flex items-center gap-4">
                    <Link to="/" className="text-gray-300 hover:text-white transition-colors flex items-center gap-2">
                        <ChevronLeft className="w-5 h-5"/>
                        Volver al Dashboard
                    </Link>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-400">Sesión iniciada como {company.name}</span>
                    <Button variant="ghost" size="sm" onClick={onLogout} className="text-gray-300 hover:text-white">
                      <LogOut className="w-4 h-4 mr-2" />
                      Cerrar Sesión
                    </Button>
                  </div>
                </div>
              </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {renderContent()}
            </main>

            <Dialog open={showCreateTeamModal} onOpenChange={setShowCreateTeamModal}>
              <DialogContent className="glass-effect sm:max-w-[525px]">
                <DialogHeader>
                  <DialogTitle className="text-white">Crear Nuevo Equipo</DialogTitle>
                  <DialogDescription className="text-gray-400">
                    Añade un nuevo equipo al torneo "{tournament?.name}".
                  </DialogDescription>
                </DialogHeader>
                {tournament && <CreateTeamForm tournament={tournament} companyId={company.id} onTeamCreated={handleTeamCreated} />}
              </DialogContent>
            </Dialog>
        </div>
    );
};

export default TournamentDetail;