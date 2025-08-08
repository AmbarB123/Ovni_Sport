import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Helmet } from 'react-helmet';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, LogOut, UserCheck, UserX, Users, Trophy } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const CoachDashboard = ({ coachTeams, onLogout, user }) => {
    const { toast } = useToast();
    const [selectedTeamId, setSelectedTeamId] = useState('');
    const [registrations, setRegistrations] = useState([]);
    const [loadingRegistrations, setLoadingRegistrations] = useState(false);

    useEffect(() => {
        if (coachTeams.length > 0) {
            setSelectedTeamId(coachTeams[0].id);
        }
    }, [coachTeams]);

    const fetchRegistrations = useCallback(async () => {
        if (!selectedTeamId) return;
        setLoadingRegistrations(true);
        try {
            const { data, error } = await supabase
                .from('player_registrations')
                .select('*')
                .eq('team_id', selectedTeamId)
                .eq('status', 'pending');
            if (error) throw error;
            setRegistrations(data);
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "No se pudieron cargar las solicitudes." });
        } finally {
            setLoadingRegistrations(false);
        }
    }, [selectedTeamId, toast]);

    useEffect(() => {
        fetchRegistrations();
    }, [fetchRegistrations]);

    const handleRegistration = async (registration, newStatus) => {
        const { error: updateError } = await supabase
            .from('player_registrations')
            .update({ status: newStatus })
            .eq('id', registration.id);

        if (updateError) {
            toast({ variant: "destructive", title: "Error", description: `No se pudo ${newStatus === 'approved' ? 'aprobar' : 'rechazar'} la solicitud.` });
            return;
        }

        if (newStatus === 'approved') {
            const selectedTeam = coachTeams.find(t => t.id === selectedTeamId);
            const { error: insertError } = await supabase
                .from('team_players')
                .insert([{
                    registration_id: registration.id,
                    team_id: selectedTeam.id,
                    tournament_id: selectedTeam.tournament_id,
                    company_id: selectedTeam.company_id,
                    name: registration.name,
                    document_id: registration.document_id,
                    photo_url: registration.photo_url,
                }]);
            
            if (insertError) {
                toast({ variant: "destructive", title: "Error", description: "No se pudo crear el registro del jugador." });
                await supabase.from('player_registrations').update({ status: 'pending' }).eq('id', registration.id);
                return;
            }
        }
        
        toast({ title: "Éxito", description: `Solicitud ${newStatus === 'approved' ? 'aprobada' : 'rechazada'}.` });
        fetchRegistrations();
    };

    const selectedTeam = coachTeams.find(t => t.id === selectedTeamId);

    return (
        <>
            <Helmet><title>Panel de Entrenador</title></Helmet>
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-blue-900">
                <header className="glass-effect border-b border-white/10 sticky top-0 z-50">
                    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex justify-between items-center h-16">
                            <div className="flex items-center gap-3">
                                <Users className="w-6 h-6 text-primary" />
                                <h1 className="text-xl font-bold text-white">Panel de Entrenador</h1>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className="text-sm text-gray-300 hidden sm:block">{user.email}</span>
                                <Button variant="ghost" size="sm" onClick={onLogout} className="text-gray-300 hover:text-white">
                                    <LogOut className="w-4 h-4 mr-2" /> Cerrar Sesión
                                </Button>
                            </div>
                        </div>
                    </div>
                </header>
                <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <Card className="glass-effect mb-8">
                        <CardHeader>
                            <CardTitle className="text-white">Gestionar Equipo</CardTitle>
                            <CardDescription className="text-gray-400">Selecciona un equipo para ver y gestionar las solicitudes de inscripción de jugadores.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Select onValueChange={setSelectedTeamId} value={selectedTeamId}>
                                <SelectTrigger className="w-full md:w-1/2">
                                    <SelectValue placeholder="Selecciona un equipo..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {coachTeams.map(team => (
                                        <SelectItem key={team.id} value={team.id}>
                                            <div className="flex items-center gap-2">
                                                <Trophy className="w-4 h-4 text-yellow-400" />
                                                <div>
                                                    <span className="font-semibold">{team.name}</span>
                                                    <span className="text-xs text-gray-400 ml-2">({team.tournaments.name})</span>
                                                </div>
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </CardContent>
                    </Card>

                    <Card className="glass-effect">
                        <CardHeader>
                            <CardTitle className="text-white">Solicitudes Pendientes ({registrations.length})</CardTitle>
                            <CardDescription className="text-gray-400">
                                {selectedTeam ? `Para el equipo ${selectedTeam.name}` : 'Selecciona un equipo'}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {loadingRegistrations ? (
                                <div className="flex justify-center items-center py-12">
                                    <Loader2 className="w-8 h-8 text-primary animate-spin" />
                                </div>
                            ) : registrations.length > 0 ? (
                                <ul className="space-y-4">
                                    {registrations.map(reg => (
                                        <li key={reg.id} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg flex-wrap gap-4">
                                            <div className="flex items-center gap-3">
                                                <Avatar><AvatarImage src={reg.photo_url} /><AvatarFallback>{reg.name.charAt(0)}</AvatarFallback></Avatar>
                                                <div>
                                                    <p className="font-semibold text-white">{reg.name}</p>
                                                    <p className="text-sm text-gray-400">{reg.email || 'Sin email'}</p>
                                                </div>
                                            </div>
                                            <div className="flex gap-2 ml-auto">
                                                <Button size="sm" variant="outline" className="border-red-500 text-red-500 hover:bg-red-500/10 hover:text-red-400" onClick={() => handleRegistration(reg, 'rejected')}><UserX className="w-4 h-4"/></Button>
                                                <Button size="sm" className="bg-emerald-500 hover:bg-emerald-600" onClick={() => handleRegistration(reg, 'approved')}><UserCheck className="w-4 h-4"/></Button>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-gray-400 text-center py-8">No hay solicitudes pendientes para este equipo.</p>
                            )}
                        </CardContent>
                    </Card>
                </main>
            </div>
        </>
    );
};

export default CoachDashboard;