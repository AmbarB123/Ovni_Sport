import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";

const SanctionForm = ({ tournament, teams, matches, company, sanction, onSuccess }) => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [players, setPlayers] = useState([]);
    const [loadingPlayers, setLoadingPlayers] = useState(false);
    
    const [matchId, setMatchId] = useState(sanction?.match_id?.toString() || '');
    const [teamId, setTeamId] = useState(sanction?.team_id?.toString() || '');
    const [playerId, setPlayerId] = useState(sanction?.player_id?.toString() || '');
    const [cardType, setCardType] = useState(sanction?.card_type || '');
    const [fineAmount, setFineAmount] = useState(sanction?.fine_amount || '0');
    const [fineStatus, setFineStatus] = useState(sanction?.fine_status || 'pending');
    const [reason, setReason] = useState(sanction?.reason || '');

    const isEditing = !!sanction;

    const participatingTeams = useMemo(() => {
        if (!matchId) return [];
        const selectedMatch = matches.find(m => m.id.toString() === matchId);
        if (!selectedMatch) return [];

        const team1Id = selectedMatch.team1.id;
        const team2Id = selectedMatch.team2.id;
        
        return teams.filter(t => t.id === team1Id || t.id === team2Id);
    }, [matchId, matches, teams]);

    useEffect(() => {
        if (!matchId) {
            setTeamId('');
            setPlayerId('');
        }
    }, [matchId]);

    useEffect(() => {
        if (cardType) {
            if (cardType === 'yellow') {
                setFineAmount(tournament.yellow_card_fine?.toFixed(2) || '0.00');
            } else if (cardType === 'red') {
                setFineAmount(tournament.red_card_fine?.toFixed(2) || '0.00');
            }
        }
    }, [cardType, tournament]);

    useEffect(() => {
        const fetchPlayersForTeam = async () => {
            if (!teamId) {
                setPlayers([]);
                return;
            }
            setLoadingPlayers(true);
            const { data, error } = await supabase
                .from('team_players')
                .select('id, name')
                .eq('team_id', teamId);
            
            if (error) {
                toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar los jugadores del equipo.' });
            } else {
                setPlayers(data);
            }
            setLoadingPlayers(false);
        };
        fetchPlayersForTeam();
    }, [teamId, toast]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!matchId || !teamId || !playerId || !cardType) {
            toast({ variant: 'destructive', title: 'Campos requeridos', description: 'Por favor, completa todos los campos obligatorios.' });
            return;
        }
        setLoading(true);

        const sanctionData = {
            company_id: company.id,
            tournament_id: tournament.id,
            match_id: parseInt(matchId),
            team_id: parseInt(teamId),
            player_id: parseInt(playerId),
            card_type: cardType,
            fine_amount: parseFloat(fineAmount),
            fine_status: fineStatus,
            reason,
        };
        
        let error;
        if (isEditing) {
            const { error: updateError } = await supabase
                .from('disciplinary_actions')
                .update(sanctionData)
                .eq('id', sanction.id);
            error = updateError;
        } else {
            const { error: insertError } = await supabase
                .from('disciplinary_actions')
                .insert([sanctionData]);
            error = insertError;
        }

        setLoading(false);
        if (error) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        } else {
            toast({ title: 'Éxito', description: `Sanción ${isEditing ? 'actualizada' : 'registrada'} correctamente.`, className: 'bg-green-500 text-white' });
            onSuccess();
        }
    };

    return (
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
            <div className="grid gap-2">
                <Label htmlFor="match">Partido</Label>
                <Select onValueChange={(value) => { setMatchId(value); setTeamId(''); setPlayerId(''); }} value={matchId}>
                    <SelectTrigger id="match"><SelectValue placeholder="Selecciona un partido" /></SelectTrigger>
                    <SelectContent>
                        {matches.map(m => (
                            <SelectItem key={m.id} value={m.id.toString()}>
                                {`${m.team1.name} vs ${m.team2.name} - ${m.phase} - ${format(new Date(m.match_datetime), "d/MM/yy")}`}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
             <div className="grid gap-2">
                <Label htmlFor="team">Equipo</Label>
                <Select onValueChange={(value) => { setTeamId(value); setPlayerId(''); }} value={teamId} disabled={!matchId}>
                    <SelectTrigger id="team"><SelectValue placeholder="Selecciona un equipo" /></SelectTrigger>
                    <SelectContent>
                        {participatingTeams.map(t => <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>
             <div className="grid gap-2">
                <Label htmlFor="player">Jugador</Label>
                <Select onValueChange={setPlayerId} value={playerId} disabled={!teamId || loadingPlayers}>
                    <SelectTrigger id="player">
                        <SelectValue placeholder={loadingPlayers ? 'Cargando jugadores...' : 'Selecciona un jugador'} />
                    </SelectTrigger>
                    <SelectContent>
                        {players.map(p => <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="cardType">Tipo de Tarjeta</Label>
                     <Select onValueChange={setCardType} value={cardType}>
                        <SelectTrigger id="cardType"><SelectValue placeholder="Selecciona tarjeta" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="yellow">Amarilla</SelectItem>
                            <SelectItem value="red">Roja</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                 <div className="grid gap-2">
                    <Label htmlFor="fineAmount">Monto de Multa ($)</Label>
                    <Input id="fineAmount" type="number" value={fineAmount} readOnly className="bg-gray-800/50 border-gray-700" />
                </div>
            </div>
            <div className="grid gap-2">
                <Label htmlFor="fineStatus">Estado de la Multa</Label>
                <Select onValueChange={setFineStatus} value={fineStatus}>
                    <SelectTrigger id="fineStatus"><SelectValue placeholder="Selecciona estado" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="pending">Pendiente</SelectItem>
                        <SelectItem value="paid">Pagada</SelectItem>
                    </SelectContent>
                </Select>
            </div>
             <div className="grid gap-2">
                <Label htmlFor="reason">Motivo (Opcional)</Label>
                <Input id="reason" value={reason} onChange={e => setReason(e.target.value)} placeholder="Ej: Falta antideportiva" />
            </div>
            <div className="flex justify-end pt-4">
                <Button type="submit" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} {isEditing ? 'Guardar Cambios' : 'Registrar Sanción'}
                </Button>
            </div>
        </form>
    );
};

export default SanctionForm;