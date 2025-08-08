import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2, Trophy, Users, Calendar, BarChart3, Info, AlertTriangle, UserPlus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PublicStandingsView from '@/components/public/PublicStandingsView';
import PublicRegistrationPage from '@/components/tournaments/PublicRegistrationPage';
import PublicScheduleView from '@/components/public/PublicScheduleView';
import { formatCurrency } from '@/lib/utils';
import { Button } from '../ui/button';
import { Link } from 'react-router-dom';

const PublicTournamentPage = () => {
    const { companySlug, tournamentId, activeTab = 'standings' } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [tournament, setTournament] = useState(null);

    useEffect(() => {
        const fetchTournamentData = async () => {
            setLoading(true);
            setError(null);
            try {
                const { data: companyData, error: companyError } = await supabase
                    .from('companies')
                    .select('id, name, logo_url')
                    .eq('slug', companySlug)
                    .single();

                if (companyError || !companyData) throw new Error("Empresa no encontrada.");

                const { data: tournamentData, error: tournamentError } = await supabase
                    .from('tournaments')
                    .select('*')
                    .eq('id', tournamentId)
                    .eq('company_id', companyData.id)
                    .single();

                if (tournamentError || !tournamentData) throw new Error("Torneo no encontrado.");

                setTournament({ ...tournamentData, company: companyData });
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchTournamentData();
    }, [companySlug, tournamentId]);
    
    const onTabChange = (tab) => {
        navigate(`/${companySlug}/t/${tournamentId}/${tab}`);
    }

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center bg-slate-900"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>;
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
                <Card className="w-full max-w-md text-center glass-effect">
                    <CardHeader><CardTitle><AlertTriangle className="mx-auto h-12 w-12 text-yellow-400" /></CardTitle><CardDescription className="text-white text-2xl pt-4">Error</CardDescription></CardHeader>
                    <CardContent><p className="text-gray-300">{error}</p><Button asChild className="mt-6"><Link to="/">Volver al inicio</Link></Button></CardContent>
                </Card>
            </div>
        );
    }
    
    const TABS_CONFIG = [
        { id: 'standings', label: 'Clasificación', icon: BarChart3, content: <PublicStandingsView tournament={tournament} /> },
        { id: 'schedule', label: 'Calendario', icon: Calendar, content: <PublicScheduleView tournament={tournament} /> },
        { id: 'register', label: 'Inscribirse', icon: UserPlus, content: <PublicRegistrationPage /> },
        { id: 'info', label: 'Información', icon: Info, content: (
            <Card className="glass-effect text-white">
                <CardHeader><CardTitle>Detalles del Torneo</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                    <p>{tournament.description || "No hay descripción disponible para este torneo."}</p>
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                        <div><p className="font-bold text-primary">Costo Inscripción:</p><p>{formatCurrency(tournament.registration_fee)}</p></div>
                        <div><p className="font-bold text-primary">Costo Arbitraje:</p><p>{formatCurrency(tournament.referee_fee)}</p></div>
                        <div><p className="font-bold text-yellow-400">Multa T. Amarilla:</p><p>{formatCurrency(tournament.yellow_card_fine)}</p></div>
                        <div><p className="font-bold text-red-500">Multa T. Roja:</p><p>{formatCurrency(tournament.red_card_fine)}</p></div>
                    </div>
                </CardContent>
            </Card>
        ) },
    ];

    return (
        <>
            <Helmet>
                <title>{tournament.name} - TorneosPro</title>
                <meta name="description" content={`Información pública para el torneo ${tournament.name}, organizado por ${tournament.company.name}.`} />
            </Helmet>
            <div className="container mx-auto px-4 md:px-6 py-12">
                <header className="max-w-4xl mx-auto mb-8 text-center">
                    <Avatar className="w-20 h-20 mx-auto mb-4 border-2 border-primary">
                        <AvatarImage src={tournament.company.logo_url} alt={tournament.company.name} />
                        <AvatarFallback>{tournament.company.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <h1 className="text-4xl font-bold tracking-tight text-white">{tournament.name}</h1>
                    <p className="text-lg text-gray-400 mt-2">Organizado por {tournament.company.name}</p>
                </header>

                <main className="max-w-5xl mx-auto">
                    <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
                        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 glass-effect p-2 h-auto">
                             {TABS_CONFIG.map(tab => (
                                <TabsTrigger key={tab.id} value={tab.id}>
                                    <tab.icon className="w-4 h-4 mr-2" />
                                    {tab.label}
                                </TabsTrigger>
                             ))}
                        </TabsList>
                        {TABS_CONFIG.map(tab => (
                            <TabsContent key={tab.id} value={tab.id} className="mt-6">
                                {tab.content}
                            </TabsContent>
                        ))}
                    </Tabs>
                </main>
            </div>
        </>
    );
};

export default PublicTournamentPage;