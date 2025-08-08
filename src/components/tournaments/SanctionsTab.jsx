import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Plus, ShieldX, Edit, Trash2, Search, DollarSign, CheckCircle, AlertCircle } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import SanctionForm from './SanctionForm';

const SanctionsTab = ({ tournament, teams, matches, company }) => {
    const { toast } = useToast();
    const [sanctions, setSanctions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showSanctionModal, setShowSanctionModal] = useState(false);
    const [selectedSanction, setSelectedSanction] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTeamFilter, setSelectedTeamFilter] = useState('all');

    const fetchSanctions = useCallback(async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('disciplinary_actions')
                .select('*, team_players(name, document_id), tournament_teams(id, name), matches(id, phase, team1:tournament_teams!matches_team1_id_fkey(id, name), team2:tournament_teams!matches_team2_id_fkey(id, name), match_datetime)')
                .eq('tournament_id', tournament.id)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setSanctions(data);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar las sanciones.' });
        } finally {
            setLoading(false);
        }
    }, [tournament.id, toast]);

    useEffect(() => {
        fetchSanctions();
    }, [fetchSanctions]);
    
    const filteredSanctions = useMemo(() => {
        return sanctions.filter(s => {
            const term = searchTerm.toLowerCase();
            const teamFilterMatch = selectedTeamFilter === 'all' || s.tournament_teams.id.toString() === selectedTeamFilter;
            const searchMatch = (
                s.team_players.name.toLowerCase().includes(term) ||
                s.tournament_teams.name.toLowerCase().includes(term)
            );
            return teamFilterMatch && searchMatch;
        });
    }, [sanctions, searchTerm, selectedTeamFilter]);

    const financialSummary = useMemo(() => {
        const total = filteredSanctions.reduce((acc, s) => acc + (Number(s.fine_amount) || 0), 0);
        const paid = filteredSanctions.filter(s => s.fine_status === 'paid').reduce((acc, s) => acc + (Number(s.fine_amount) || 0), 0);
        const pending = total - paid;
        return { total, paid, pending };
    }, [filteredSanctions]);

    const handleFormSuccess = () => {
        fetchSanctions();
        setShowSanctionModal(false);
        setSelectedSanction(null);
    };

    const openCreateModal = () => {
        setSelectedSanction(null);
        setShowSanctionModal(true);
    };

    const openEditModal = (sanction) => {
        setSelectedSanction(sanction);
        setShowSanctionModal(true);
    };

    const handleDelete = async (sanctionId) => {
        const { error } = await supabase
            .from('disciplinary_actions')
            .delete()
            .eq('id', sanctionId);

        if (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo eliminar la sanción.' });
        } else {
            toast({ title: 'Éxito', description: 'Sanción eliminada correctamente.' });
            fetchSanctions();
        }
    };
    
    return (
        <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <Card className="glass-effect">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-400">Total Multas</CardTitle>
                        <DollarSign className="h-4 w-4 text-gray-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-white">${financialSummary.total.toFixed(2)}</div>
                    </CardContent>
                </Card>
                <Card className="glass-effect">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-400">Total Pagado</CardTitle>
                        <CheckCircle className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-400">${financialSummary.paid.toFixed(2)}</div>
                    </CardContent>
                </Card>
                <Card className="glass-effect">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-gray-400">Total Pendiente</CardTitle>
                        <AlertCircle className="h-4 w-4 text-orange-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-400">${financialSummary.pending.toFixed(2)}</div>
                    </CardContent>
                </Card>
            </div>

            <Card className="glass-effect">
                <CardHeader>
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <CardTitle className="text-white">Registro Disciplinario</CardTitle>
                            <CardDescription className="text-gray-400">Gestiona las tarjetas y multas del torneo.</CardDescription>
                        </div>
                        <Button onClick={openCreateModal}>
                            <Plus className="w-4 h-4 mr-2" />
                            Registrar Sanción
                        </Button>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <Input 
                                placeholder="Buscar por jugador..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <Select value={selectedTeamFilter} onValueChange={setSelectedTeamFilter}>
                            <SelectTrigger>
                                <SelectValue placeholder="Filtrar por equipo" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Todos los equipos</SelectItem>
                                {teams.map(team => (
                                    <SelectItem key={team.id} value={team.id.toString()}>{team.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex justify-center items-center py-20"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>
                    ) : filteredSanctions.length === 0 ? (
                        <div className="text-center py-16">
                            <ShieldX className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-white">Sin Sanciones</h3>
                            <p className="text-gray-400 mt-2">{searchTerm || selectedTeamFilter !== 'all' ? 'No se encontraron sanciones con los filtros aplicados.' : 'No se han registrado sanciones en este torneo.'}</p>
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Jugador</TableHead>
                                    <TableHead>Equipo</TableHead>
                                    <TableHead>Partido</TableHead>
                                    <TableHead>Tarjeta</TableHead>
                                    <TableHead>Multa</TableHead>
                                    <TableHead>Estado Multa</TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredSanctions.map(s => (
                                    <TableRow key={s.id}>
                                        <TableCell className="font-medium text-white">{s.team_players.name}</TableCell>
                                        <TableCell className="text-gray-300">{s.tournament_teams.name}</TableCell>
                                        <TableCell className="text-gray-300">{`${s.matches.team1.name} vs ${s.matches.team2.name}`}</TableCell>
                                        <TableCell>
                                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${s.card_type === 'yellow' ? 'bg-yellow-500 text-black' : 'bg-red-600 text-white'}`}>
                                                {s.card_type === 'yellow' ? 'Amarilla' : 'Roja'}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-gray-300">${Number(s.fine_amount || 0).toFixed(2)}</TableCell>
                                        <TableCell>
                                             <span className={`px-2 py-1 rounded-full text-xs font-semibold ${s.fine_status === 'paid' ? 'bg-green-500/20 text-green-400' : 'bg-orange-500/20 text-orange-400'}`}>
                                                {s.fine_status === 'paid' ? 'Pagada' : 'Pendiente'}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm" className="mr-2" onClick={() => openEditModal(s)}><Edit className="w-4 h-4" /></Button>
                                            <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-400" onClick={() => handleDelete(s.id)}><Trash2 className="w-4 h-4" /></Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            <Dialog open={showSanctionModal} onOpenChange={setShowSanctionModal}>
                <DialogContent className="glass-effect sm:max-w-[525px]">
                    <DialogHeader>
                        <DialogTitle className="text-white">{selectedSanction ? 'Editar' : 'Registrar'} Sanción</DialogTitle>
                        <DialogDescription className="text-gray-400">
                            {selectedSanction ? 'Actualiza los detalles de la sanción.' : 'Añade una nueva tarjeta o multa a un jugador.'}
                        </DialogDescription>
                    </DialogHeader>
                    <SanctionForm
                        tournament={tournament}
                        teams={teams}
                        matches={matches}
                        company={company}
                        sanction={selectedSanction}
                        onSuccess={handleFormSuccess}
                    />
                </DialogContent>
            </Dialog>
        </>
    );
};

export default SanctionsTab;