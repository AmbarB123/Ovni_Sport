import React, { useState } from 'react';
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

const CreateMatchForm = ({ tournament, teams, companyId, onMatchCreated }) => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [team1Id, setTeam1Id] = useState(null);
    const [team2Id, setTeam2Id] = useState(null);
    const [matchDateTime, setMatchDateTime] = useState(null);
    const [field, setField] = useState('');
    const [referee, setReferee] = useState('');
    const [phase, setPhase] = useState('Fase de Grupos');

    const availableTeamsForTeam2 = teams.filter(t => t.id.toString() !== team1Id);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!team1Id || !team2Id || !matchDateTime) {
            toast({ variant: 'destructive', title: 'Error', description: 'Por favor, completa todos los campos obligatorios.' });
            return;
        }
        setLoading(true);

        const { data, error } = await supabase.from('matches').insert([{
            tournament_id: tournament.id,
            company_id: companyId,
            team1_id: parseInt(team1Id, 10),
            team2_id: parseInt(team2Id, 10),
            match_datetime: matchDateTime.toISOString(),
            field,
            referee,
            phase,
            status: 'scheduled'
        }]).select('*, team1:tournament_teams!matches_team1_id_fkey(id, name, logo_url, primary_color), team2:tournament_teams!matches_team2_id_fkey(id, name, logo_url, primary_color)').single();

        setLoading(false);
        if (error) {
            toast({ variant: 'destructive', title: 'Error al crear el partido', description: error.message });
        } else {
            onMatchCreated(data);
            toast({ title: '¡Partido creado!', description: 'El partido ha sido añadido al calendario.', className: 'bg-green-500 text-white' });
        }
    };

    return (
        <form onSubmit={handleSubmit} className="grid gap-6 py-4">
             <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="team1">Equipo 1</Label>
                    <Select onValueChange={setTeam1Id}>
                        <SelectTrigger id="team1"><SelectValue placeholder="Seleccionar equipo" /></SelectTrigger>
                        <SelectContent>
                            {teams.map(team => <SelectItem key={team.id} value={team.id.toString()}>{team.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="team2">Equipo 2</Label>
                    <Select onValueChange={setTeam2Id} disabled={!team1Id}>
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
                            <Input id="time" type="time" defaultValue="12:00" onChange={(e) => {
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
                <Label htmlFor="phase">Fase del Torneo</Label>
                <Input id="phase" value={phase} onChange={e => setPhase(e.target.value)} />
            </div>
            <div className="flex justify-end pt-4">
                <Button type="submit" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Guardar Partido
                </Button>
            </div>
        </form>
    );
};

export default CreateMatchForm;