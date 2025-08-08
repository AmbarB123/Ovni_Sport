import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { PlusCircle, Loader2, Calendar, Shield, MapPin, Flag, FilterX } from 'lucide-react';
import CreateMatchForm from '@/components/tournaments/CreateMatchForm';
import EditMatchForm from '@/components/tournaments/EditMatchForm';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from '@/components/ui/use-toast';

const ScheduleTab = ({ tournamentId, companyId }) => {
  const { toast } = useToast();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [allMatches, setAllMatches] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedTeam, setSelectedTeam] = useState('all');
  const [selectedPhase, setSelectedPhase] = useState('all');

  const fetchMatchesAndTeams = async () => {
    setLoading(true);
    try {
      const { data: teamsData, error: teamsError } = await supabase
        .from('tournament_teams')
        .select('id, name')
        .eq('tournament_id', tournamentId);
      if (teamsError) throw teamsError;
      setTeams(teamsData);

      const { data: matchesData, error: matchesError } = await supabase
        .from('matches')
        .select('*, team1:tournament_teams!matches_team1_id_fkey(name, logo_url, primary_color), team2:tournament_teams!matches_team2_id_fkey(name, logo_url, primary_color)')
        .eq('tournament_id', tournamentId)
        .order('match_datetime', { ascending: true });
      if (matchesError) throw matchesError;
      setAllMatches(matchesData);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar los partidos y equipos.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatchesAndTeams();
  }, [tournamentId]);

  const phases = useMemo(() => {
    return [...new Set(allMatches.map(m => m.phase).filter(Boolean))];
  }, [allMatches]);
  
  const filteredMatches = useMemo(() => {
    return allMatches.filter(match => {
        const teamMatch = selectedTeam === 'all' || match.team1_id === parseInt(selectedTeam, 10) || match.team2_id === parseInt(selectedTeam, 10);
        const phaseMatch = selectedPhase === 'all' || match.phase === selectedPhase;
        return teamMatch && phaseMatch;
    });
  }, [allMatches, selectedTeam, selectedPhase]);

  const groupedMatches = useMemo(() => {
    return filteredMatches.reduce((acc, match) => {
      const date = format(new Date(match.match_datetime), 'EEEE, d \'de\' MMMM \'de\' yyyy', { locale: es });
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(match);
      return acc;
    }, {});
  }, [filteredMatches]);
  
  const handleMatchCreated = (newMatch) => {
    fetchMatchesAndTeams();
    setShowCreateForm(false);
  };

  const handleMatchUpdated = (updatedMatch) => {
    fetchMatchesAndTeams();
    setShowEditForm(false);
    setSelectedMatch(null);
  };
  
  const handleEditClick = (match) => {
    setSelectedMatch(match);
    setShowEditForm(true);
  };

  const clearFilters = () => {
    setSelectedTeam('all');
    setSelectedPhase('all');
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>;
  }

  return (
    <div className="p-4 bg-card rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Calendario de Partidos</h2>
        <Button onClick={() => setShowCreateForm(true)}>
          <PlusCircle className="mr-2 h-4 w-4" /> Crear Partido
        </Button>
      </div>

       <div className="flex flex-col md:flex-row gap-4 mb-6 p-4 bg-slate-800/50 rounded-lg">
            <Select value={selectedTeam} onValueChange={setSelectedTeam}>
                <SelectTrigger className="w-full md:w-[200px]"><SelectValue placeholder="Filtrar por equipo" /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">Todos los equipos</SelectItem>
                    {teams.map(team => <SelectItem key={team.id} value={team.id.toString()}>{team.name}</SelectItem>)}
                </SelectContent>
            </Select>
            <Select value={selectedPhase} onValueChange={setSelectedPhase}>
                <SelectTrigger className="w-full md:w-[200px]"><SelectValue placeholder="Filtrar por fase" /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">Todas las fases</SelectItem>
                    {phases.map(phase => <SelectItem key={phase} value={phase}>{phase}</SelectItem>)}
                </SelectContent>
            </Select>
            {(selectedTeam !== 'all' || selectedPhase !== 'all') && (
                <Button variant="ghost" onClick={clearFilters} className="w-full md:w-auto">
                    <FilterX className="w-4 h-4 mr-2" /> Limpiar filtros
                </Button>
            )}
        </div>

      {Object.keys(groupedMatches).length > 0 ? (
        <div className="space-y-8">
          {Object.entries(groupedMatches).map(([date, dateMatches]) => (
            <div key={date}>
              <h3 className="text-lg font-semibold text-primary mb-4 capitalize">{date}</h3>
              <div className="space-y-4">
                {dateMatches.map(match => (
                  <div key={match.id} className="p-4 bg-slate-800/50 rounded-lg border border-slate-700/50 cursor-pointer hover:border-primary transition-colors" onClick={() => handleEditClick(match)}>
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 w-2/5 justify-end">
                            <span className="font-medium text-right flex-1 hidden md:block">{match.team1.name}</span>
                            <Avatar>
                                <AvatarImage src={match.team1.logo_url} />
                                <AvatarFallback style={{backgroundColor: match.team1.primary_color}}>{match.team1.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                        </div>
                      <div className="text-center">
                        {match.status === 'finished' ? (
                          <p className="text-2xl font-bold">{match.score1} - {match.score2}</p>
                        ) : (
                          <p className="text-lg font-bold text-gray-400">{format(new Date(match.match_datetime), 'HH:mm')}</p>
                        )}
                        <Badge variant={match.status === 'finished' ? 'secondary' : 'default'} className="mt-1 capitalize">
                          {match.status === 'pending' ? 'Pendiente' : 'Finalizado'}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 w-2/5 justify-start">
                        <Avatar>
                            <AvatarImage src={match.team2.logo_url} />
                            <AvatarFallback style={{backgroundColor: match.team2.primary_color}}>{match.team2.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium flex-1 hidden md:block">{match.team2.name}</span>
                      </div>
                    </div>
                     <div className="md:hidden flex justify-between text-center mt-2 text-sm">
                            <span className="w-2/5 text-center">{match.team1.name}</span>
                            <div className="w-1/5"></div>
                            <span className="w-2/5 text-center">{match.team2.name}</span>
                       </div>
                    <div className="text-xs text-gray-400 flex items-center justify-center gap-x-4 mt-3 pt-3 border-t border-slate-700/50">
                      {match.phase && <span className="flex items-center gap-1"><Flag className="w-3 h-3"/> {match.phase}</span>}
                      {match.field && <span className="flex items-center gap-1"><MapPin className="w-3 h-3"/> {match.field}</span>}
                      {match.referee && <span className="flex items-center gap-1"><Shield className="w-3 h-3"/> {match.referee}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 rounded-lg bg-slate-800/30">
          <Calendar className="w-12 h-12 text-gray-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold">No hay partidos programados</h3>
          <p className="text-gray-400">Crea tu primer partido para empezar a armar el calendario.</p>
        </div>
      )}

      {showCreateForm && (
        <CreateMatchForm
          tournamentId={tournamentId}
          companyId={companyId}
          onMatchCreated={handleMatchCreated}
          onClose={() => setShowCreateForm(false)}
        />
      )}
      
      {showEditForm && selectedMatch && (
        <EditMatchForm
          match={selectedMatch}
          onMatchUpdated={handleMatchUpdated}
          onClose={() => setShowEditForm(false)}
        />
      )}
    </div>
  );
};

export default ScheduleTab;