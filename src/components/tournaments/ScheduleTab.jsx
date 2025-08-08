import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Loader2, Calendar, Users, MapPin, User, MoreVertical, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import CreateMatchForm from './CreateMatchForm';
import EditMatchForm from './EditMatchForm';

const matchStatus = {
    scheduled: { label: 'Programado', color: 'bg-blue-500' },
    finished: { label: 'Finalizado', color: 'bg-green-500' },
    live: { label: 'En Juego', color: 'bg-red-500 animate-pulse' },
};

const ScheduleTab = ({ tournament, teams, company }) => {
    const { toast } = useToast();
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateMatchModal, setShowCreateMatchModal] = useState(false);
    const [showEditMatchModal, setShowEditMatchModal] = useState(false);
    const [selectedMatch, setSelectedMatch] = useState(null);

    const fetchMatches = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('matches')
            .select('*, team1:tournament_teams!matches_team1_id_fkey(id, name, logo_url, primary_color), team2:tournament_teams!matches_team2_id_fkey(id, name, logo_url, primary_color)')
            .eq('tournament_id', tournament.id)
            .order('match_datetime', { ascending: true });
        
        if (error) {
            toast({ variant: 'destructive', title: 'Error al cargar partidos', description: error.message });
        } else {
            setMatches(data);
        }
        setLoading(false);
    };

    useEffect(() => {
        if (tournament.id) {
            fetchMatches();
        }
    }, [tournament.id]);

    const handleMatchCreated = (newMatch) => {
        setMatches(prev => [...prev, newMatch].sort((a, b) => new Date(a.match_datetime) - new Date(b.match_datetime)));
        setShowCreateMatchModal(false);
    };

    const handleMatchUpdated = (updatedMatch) => {
        setMatches(prev => prev.map(m => m.id === updatedMatch.id ? updatedMatch : m));
        setShowEditMatchModal(false);
        setSelectedMatch(null);
    }

    const handleDeleteMatch = async (matchId) => {
        const { error } = await supabase.from('matches').delete().eq('id', matchId);
        if (error) {
            toast({ variant: "destructive", title: "Error", description: "No se pudo eliminar el partido." });
        } else {
            setMatches(matches.filter(m => m.id !== matchId));
            toast({ title: "Éxito", description: "Partido eliminado." });
        }
    }

    const openEditModal = (match) => {
        setSelectedMatch(match);
        setShowEditMatchModal(true);
    }

    if (loading) {
        return <div className="flex justify-center items-center py-20"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>;
    }

    return (
        <>
            <Card className="glass-effect">
                <CardHeader className="flex flex-row justify-between items-center">
                    <div>
                        <CardTitle className="text-white">Calendario de Partidos</CardTitle>
                        <CardDescription className="text-gray-400">Programa y visualiza los encuentros del torneo.</CardDescription>
                    </div>
                    <Button onClick={() => setShowCreateMatchModal(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Crear Partido
                    </Button>
                </CardHeader>
                <CardContent>
                    {matches.length === 0 ? (
                        <div className="text-center py-16">
                            <Calendar className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-white">Aún no hay partidos</h3>
                            <p className="text-gray-400 mt-2">Crea el primer partido para armar el calendario.</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {matches.map(match => (
                                <div key={match.id} className="glass-effect-inner p-4 rounded-lg flex flex-col md:flex-row items-start justify-between relative">
                                    <div className="w-full md:w-2/5 flex justify-around items-center mb-4 md:mb-0">
                                        <div className="flex flex-col items-center text-center w-2/5">
                                            <Avatar className="w-16 h-16 mb-2">
                                                <AvatarImage src={match.team1?.logo_url} />
                                                <AvatarFallback style={{backgroundColor: match.team1?.primary_color}}>{match.team1?.name?.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <span className="font-semibold text-white truncate">{match.team1?.name || 'Equipo no encontrado'}</span>
                                        </div>
                                        <div className="text-center">
                                            {match.status === 'finished' ? (
                                                <span className="text-3xl font-bold text-white">{match.score1} - {match.score2}</span>
                                            ) : (
                                                <span className="text-2xl font-bold text-primary">VS</span>
                                            )}
                                        </div>
                                        <div className="flex flex-col items-center text-center w-2/5">
                                            <Avatar className="w-16 h-16 mb-2">
                                                <AvatarImage src={match.team2?.logo_url} />
                                                <AvatarFallback style={{backgroundColor: match.team2?.primary_color}}>{match.team2?.name?.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <span className="font-semibold text-white truncate">{match.team2?.name || 'Equipo no encontrado'}</span>
                                        </div>
                                    </div>
                                    <div className="w-full md:w-3/5 text-gray-300 grid grid-cols-2 gap-x-4 gap-y-2 text-sm pl-4">
                                        <div className="flex items-center gap-2 col-span-2">
                                            <Calendar className="w-4 h-4 text-primary" />
                                            <span>{format(new Date(match.match_datetime), "EEEE, d 'de' MMMM 'de' yyyy - HH:mm 'hs.'", { locale: es })}</span>
                                        </div>
                                        <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" /> <span>{match.field || 'No definido'}</span></div>
                                        <div className="flex items-center gap-2"><User className="w-4 h-4 text-primary" /> <span>{match.referee || 'No definido'}</span></div>
                                        <div className="col-span-2 flex items-center gap-2">
                                            <span className={`w-3 h-3 rounded-full ${matchStatus[match.status]?.color || 'bg-gray-500'}`}></span>
                                            <span>{matchStatus[match.status]?.label || 'Desconocido'}</span>
                                        </div>
                                    </div>
                                    <div className="absolute top-2 right-2">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 w-8 p-0 text-gray-400 hover:text-white">
                                                    <span className="sr-only">Abrir menú</span>
                                                    <MoreVertical className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="glass-effect">
                                                <DropdownMenuItem onClick={() => openEditModal(match)} className="cursor-pointer hover:bg-white/10">
                                                    <Edit className="mr-2 h-4 w-4" />
                                                    <span>Gestionar</span>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleDeleteMatch(match.id)} className="text-red-500 cursor-pointer hover:bg-white/10 focus:text-red-400">
                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                    <span>Eliminar</span>
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            <Dialog open={showCreateMatchModal} onOpenChange={setShowCreateMatchModal}>
              <DialogContent className="glass-effect sm:max-w-[625px]">
                <DialogHeader>
                  <DialogTitle className="text-white">Crear Nuevo Partido</DialogTitle>
                  <DialogDescription className="text-gray-400">
                    Programa un nuevo encuentro para el torneo "{tournament.name}".
                  </DialogDescription>
                </DialogHeader>
                <CreateMatchForm tournament={tournament} teams={teams} companyId={company.id} onMatchCreated={handleMatchCreated} />
              </DialogContent>
            </Dialog>

            {selectedMatch && (
                 <Dialog open={showEditMatchModal} onOpenChange={setShowEditMatchModal}>
                 <DialogContent className="glass-effect sm:max-w-[625px]">
                   <DialogHeader>
                     <DialogTitle className="text-white">Gestionar Partido</DialogTitle>
                     <DialogDescription className="text-gray-400">
                       Edita los detalles, estado y resultado del partido.
                     </DialogDescription>
                   </DialogHeader>
                   <EditMatchForm 
                       match={selectedMatch}
                       tournament={tournament}
                       teams={teams}
                       onMatchUpdated={handleMatchUpdated} 
                   />
                 </DialogContent>
               </Dialog>
            )}
        </>
    );
};

export default ScheduleTab;