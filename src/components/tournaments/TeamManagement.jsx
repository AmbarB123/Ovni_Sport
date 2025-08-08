import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import { Helmet } from 'react-helmet';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, ChevronLeft, LogOut, UserCheck, UserX, Mail, UserCog } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogTrigger,
} from "@/components/ui/dialog";
import PlayerIdCard from '@/components/PlayerIdCard';

const TeamManagement = ({ tournamentId, teamId, company, onLogout }) => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(true);
    const [team, setTeam] = useState(null);
    const [tournament, setTournament] = useState(null);
    const [registrations, setRegistrations] = useState([]);
    const [approvedPlayers, setApprovedPlayers] = useState([]);
    const [coachEmail, setCoachEmail] = useState('');
    const [isSavingCoach, setIsSavingCoach] = useState(false);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const { data: teamData, error: teamError } = await supabase
                .from('tournament_teams').select('*, tournaments(*)').eq('id', teamId).single();
            if (teamError) throw teamError;
            setTeam(teamData);
            setTournament(teamData.tournaments);
            setCoachEmail(teamData.coach_email || '');

            const { data: regData, error: regError } = await supabase
                .from('player_registrations').select('*').eq('team_id', teamId).eq('status', 'pending');
            if (regError) throw regError;
            setRegistrations(regData);

            const { data: playersData, error: playersError } = await supabase
                .from('team_players').select('*').eq('team_id', teamId);
            if (playersError) throw playersError;
            setApprovedPlayers(playersData);

        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "No se pudieron cargar los datos del equipo." });
        } finally {
            setLoading(false);
        }
    }, [teamId, toast]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleCoachSave = async () => {
        setIsSavingCoach(true);
        const { error } = await supabase
            .from('tournament_teams')
            .update({ coach_email: coachEmail })
            .eq('id', teamId);
        
        if (error) {
            toast({ variant: "destructive", title: "Error", description: "No se pudo asignar el entrenador." });
        } else {
            toast({ title: "Éxito", description: "Entrenador asignado correctamente." });
        }
        setIsSavingCoach(false);
    };

    const handleRegistration = async (registration, newStatus) => {
        // Update registration status
        const { error: updateError } = await supabase
            .from('player_registrations')
            .update({ status: newStatus })
            .eq('id', registration.id);

        if (updateError) {
            toast({ variant: "destructive", title: "Error", description: `No se pudo ${newStatus === 'approved' ? 'aprobar' : 'rechazar'} la solicitud.` });
            return;
        }

        if (newStatus === 'approved') {
            // Create approved player record
            const { error: insertError } = await supabase
                .from('team_players')
                .insert([{
                    registration_id: registration.id,
                    team_id: team.id,
                    tournament_id: tournament.id,
                    company_id: company.id,
                    name: registration.name,
                    document_id: registration.document_id,
                    photo_url: registration.photo_url,
                }]);
            
            if (insertError) {
                toast({ variant: "destructive", title: "Error", description: "No se pudo crear el registro del jugador." });
                // Optionally, revert the status update
                await supabase.from('player_registrations').update({ status: 'pending' }).eq('id', registration.id);
                return;
            }
        }
        
        toast({ title: "Éxito", description: `Solicitud ${newStatus === 'approved' ? 'aprobada' : 'rechazada'}.` });
        fetchData(); // Refresh all data
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center bg-slate-900"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>;
    }

    return (
        <>
            <Helmet><title>Gestionar {team?.name || 'Equipo'}</title></Helmet>
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
                <header className="glass-effect border-b border-white/10 sticky top-0 z-50">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex justify-between items-center h-16">
                            <Link to={`/tournament/${tournamentId}`} className="text-gray-300 hover:text-white transition-colors flex items-center gap-2">
                                <ChevronLeft className="w-5 h-5"/> Volver al Torneo
                            </Link>
                            <Button variant="ghost" size="sm" onClick={onLogout} className="text-gray-300 hover:text-white">
                                <LogOut className="w-4 h-4 mr-2" /> Cerrar Sesión
                            </Button>
                        </div>
                    </div>
                </header>
                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <Card className="glass-effect mb-8">
                        <CardHeader>
                            <div className="flex items-center gap-4">
                                <Avatar className="w-16 h-16">
                                    <AvatarImage src={team.logo_url} />
                                    <AvatarFallback style={{backgroundColor: team.primary_color}}>{team.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <CardTitle className="text-white text-3xl">{team.name}</CardTitle>
                                    <CardDescription className="text-gray-400">Gestionando equipo para el torneo: {tournament.name}</CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                    </Card>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-8">
                            <Card className="glass-effect">
                                <CardHeader><CardTitle className="text-white">Solicitudes Pendientes ({registrations.length})</CardTitle></CardHeader>
                                <CardContent>
                                    {registrations.length > 0 ? (
                                        <ul className="space-y-4">
                                            {registrations.map(reg => (
                                                <li key={reg.id} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
                                                    <div className="flex items-center gap-3">
                                                        <Avatar><AvatarImage src={reg.photo_url} /><AvatarFallback>{reg.name.charAt(0)}</AvatarFallback></Avatar>
                                                        <div>
                                                            <p className="font-semibold text-white">{reg.name}</p>
                                                            <p className="text-sm text-gray-400">{reg.email}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <Button size="sm" variant="outline" className="border-red-500 text-red-500 hover:bg-red-500/10 hover:text-red-400" onClick={() => handleRegistration(reg, 'rejected')}><UserX className="w-4 h-4"/></Button>
                                                        <Button size="sm" className="bg-emerald-500 hover:bg-emerald-600" onClick={() => handleRegistration(reg, 'approved')}><UserCheck className="w-4 h-4"/></Button>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : <p className="text-gray-400 text-center py-8">No hay solicitudes pendientes.</p>}
                                </CardContent>
                            </Card>
                            <Card className="glass-effect">
                                <CardHeader><CardTitle className="text-white">Jugadores Aprobados ({approvedPlayers.length})</CardTitle></CardHeader>
                                <CardContent>
                                    {approvedPlayers.length > 0 ? (
                                        <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                            {approvedPlayers.map(player => (
                                                <Dialog key={player.id}>
                                                    <DialogTrigger asChild>
                                                        <li className="text-center cursor-pointer p-3 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition-colors">
                                                            <Avatar className="w-16 h-16 mx-auto"><AvatarImage src={player.photo_url} /><AvatarFallback>{player.name.charAt(0)}</AvatarFallback></Avatar>
                                                            <p className="font-semibold text-white mt-2 truncate">{player.name}</p>
                                                        </li>
                                                    </DialogTrigger>
                                                    <PlayerIdCard player={player} team={team} tournament={tournament} />
                                                </Dialog>
                                            ))}
                                        </ul>
                                    ) : <p className="text-gray-400 text-center py-8">No hay jugadores aprobados.</p>}
                                </CardContent>
                            </Card>
                        </div>
                        <div>
                            <Card className="glass-effect">
                                <CardHeader><CardTitle className="text-white flex items-center gap-2"><UserCog className="w-5 h-5 text-primary"/> Asignar Entrenador</CardTitle></CardHeader>
                                <CardContent className="space-y-4">
                                    <Label htmlFor="coach-email" className="text-gray-300">Email del Entrenador</Label>
                                    <div className="flex gap-2">
                                        <Mail className="w-5 h-5 text-gray-400 absolute mt-3.5 ml-3.5" />
                                        <Input 
                                            id="coach-email" 
                                            type="email" 
                                            placeholder="entrenador@ejemplo.com" 
                                            value={coachEmail}
                                            onChange={(e) => setCoachEmail(e.target.value)}
                                            className="pl-10"
                                        />
                                    </div>
                                    <Button onClick={handleCoachSave} disabled={isSavingCoach} className="w-full">
                                        {isSavingCoach && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Guardar Entrenador
                                    </Button>
                                    <p className="text-xs text-gray-500">El usuario con este email podrá iniciar sesión y gestionar las solicitudes de este equipo.</p>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
};

export default TeamManagement;