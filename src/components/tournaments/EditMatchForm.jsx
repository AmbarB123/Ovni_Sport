import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Calendar as CalendarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarPicker } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { es } from "date-fns/locale";

const EditMatchForm = ({ match, tournament, teams, onMatchUpdated }) => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    
    const [team1Id, setTeam1Id] = useState(match.team1_id.toString());
    const [team2Id, setTeam2Id] = useState(match.team2_id.toString());
    const [matchDateTime, setMatchDateTime] = useState(new Date(match.match_datetime));
    const [field, setField] = useState(match.field || '');
    const [referee, setReferee] = useState(match.referee || '');
    const [phase, setPhase] = useState(match.phase || 'Fase de Grupos');
    const [status, setStatus] = useState(match.status || 'scheduled');
    const [score1, setScore1] = useState(match.score1 ?? '');
    const [score2, setScore2] = useState(match.score2 ?? '');

    const availableTeamsForTeam2 = teams.filter(t => t.id.toString() !== team1Id);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const updateData = {
            team1_id: parseInt(team1Id),
            team2_id: parseInt(team2Id),
            match_datetime: matchDateTime.toISOString(),
            field,
            referee,
            phase,
            status,
            score1: status === 'finished' && score1 !== '' ? parseInt(score1, 10) : null,
            score2: status === 'finished' && score2 !== '' ? parseInt(score2, 10) : null,
        };

        const { data, error } = await supabase
            .from('matches')
            .update(updateData)
            .eq('id', match.id)
            .select('*, team1:tournament_teams!matches_team1_id_fkey(id, name, logo_url, primary_color), team2:tournament_teams!matches_team2_id_fkey(id, name, logo_url, primary_color)')
            .single();

        setLoading(false);
        if (error) {
            toast({ variant: 'destructive', title: 'Error al actualizar el partido', description: error.message });
        } else {
            onMatchUpdated(data);
            toast({ title: '¡Partido actualizado!', description: 'Los cambios han sido guardados.', className: 'bg-green-500 text-white' });
        }
    };

    return (
        <form onSubmit={handleSubmit} className="grid gap-6 py-4">
             <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="team1">Equipo 1</Label>
                    <Select value={team1Id} onValueChange={setTeam1Id}>
                        <SelectTrigger id="team1"><SelectValue placeholder="Seleccionar equipo" /></SelectTrigger>
                        <SelectContent>
                            {teams.map(team => <SelectItem key={team.id} value={team.id.toString()}>{team.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="team2">Equipo 2</Label>
                    <Select value={team2Id} onValueChange={setTeam2Id} disabled={!team1Id}>
                        <SelectTrigger id="team2"><SelectValue placeholder="Seleccionar equipo" /></SelectTrigger>
                        <SelectContent>
                            {availableTeamsForTeam2.map(team => <SelectItem key={team.id} value={team.id.toString()}>{team.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <div className="grid gap-2">
                <Label htmlFor="date">Fecha y Hora</Label>
                <Popover>
                    <PopoverTrigger asChild>
                        <Button id="date" variant="outline" className="w-full justify-start text-left font-normal">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {matchDateTime ? format(matchDateTime, "PPP 'a las' HH:mm", { locale: es }) : <span>Selecciona fecha y hora</span>}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                        <CalendarPicker mode="single" selected={matchDateTime} onSelect={setMatchDateTime} initialFocus />
                        <div className="p-3 border-t border-border">
                            <Label htmlFor="time">Hora</Label>
                            <Input id="time" type="time" defaultValue={format(matchDateTime, 'HH:mm')} onChange={(e) => {
                                const [hours, minutes] = e.target.value.split(':');
                                setMatchDateTime(prev => {
                                    const newDate = new Date(prev || new Date());
                                    newDate.setHours(parseInt(hours, 10));
                                    newDate.setMinutes(parseInt(minutes, 10));
                                    return newDate;
                                });
                            }} />
                        </div>
                    </PopoverContent>
                </Popover>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="field">Cancha / Ubicación</Label>
                    <Input id="field" value={field} onChange={e => setField(e.target.value)} placeholder="Ej: Cancha Principal" />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="referee">Árbitro</Label>
                    <Input id="referee" value={referee} onChange={e => setReferee(e.target.value)} placeholder="Ej: Juan Pérez" />
                </div>
            </div>
             <div className="grid gap-2">
                <Label htmlFor="status">Estado del Partido</Label>
                <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger id="status"><SelectValue placeholder="Seleccionar estado" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="scheduled">Programado</SelectItem>
                        <SelectItem value="live">En Juego</SelectItem>
                        <SelectItem value="finished">Finalizado</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {status === 'finished' && (
                <div className="grid grid-cols-2 gap-4 p-4 border rounded-md border-primary/50">
                    <h4 className="col-span-2 text-white font-semibold mb-2">Registrar Resultado Final</h4>
                    <div className="grid gap-2">
                        <Label htmlFor="score1">{match.team1.name}</Label>
                        <Input id="score1" type="number" min="0" value={score1} onChange={e => setScore1(e.target.value)} placeholder="Goles" />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="score2">{match.team2.name}</Label>
                        <Input id="score2" type="number" min="0" value={score2} onChange={e => setScore2(e.target.value)} placeholder="Goles" />
                    </div>
                </div>
            )}
            
            <div className="flex justify-end pt-4">
                <Button type="submit" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Guardar Cambios
                </Button>
            </div>
        </form>
    );
};

export default EditMatchForm;