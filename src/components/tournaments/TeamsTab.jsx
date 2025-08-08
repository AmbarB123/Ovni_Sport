import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Plus, ShieldCheck, ShieldOff, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from '@/components/ui/input';

const TeamsTab = ({ tournament, teams, onShowCreateTeamModal, onCopyLink }) => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const publicRegistrationLink = `${window.location.origin}/${tournament.company_slug}/t/${tournament.id}/register`;
    
    const filteredTeams = useMemo(() => {
        return teams.filter(team => team.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [teams, searchTerm]);

    const renderTeamContent = () => {
        if (teams.length === 0) {
            return (
                <div className="text-center py-16">
                    <div className="p-4 rounded-full bg-white/5 w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                        <Users className="w-10 h-10 text-gray-400 mx-auto" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">No hay equipos aún</h3>
                    <p className="text-gray-400 mb-6">Comienza por añadir el primer equipo a tu torneo.</p>
                    <Button onClick={onShowCreateTeamModal}>
                        <Plus className="w-4 h-4 mr-2" />
                        Crear Equipo
                    </Button>
                </div>
            );
        }

        return (
            <div className="mt-6">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Equipo</TableHead>
                            <TableHead>Jugadores</TableHead>
                            <TableHead>Inscripción</TableHead>
                            <TableHead>Entrenador</TableHead>
                            <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredTeams.map(team => (
                            <TableRow key={team.id} className="text-white">
                                <TableCell className="font-medium">
                                    <div className="flex items-center gap-3">
                                        <Avatar>
                                            <AvatarImage src={team.logo_url} alt={team.name} />
                                            <AvatarFallback style={{ backgroundColor: team.primary_color }}>
                                                {team.name.charAt(0).toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                        {team.name}
                                    </div>
                                </TableCell>
                                <TableCell className="text-gray-400">{team.team_players[0]?.count || 0}/{tournament.max_players_per_team || 'N/A'}</TableCell>
                                <TableCell>
                                    {team.registration_status === 'open' ? (
                                        <span className="flex items-center gap-2 text-emerald-400">
                                            <ShieldCheck className="w-4 h-4" /> Abierta
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-2 text-yellow-400">
                                            <ShieldOff className="w-4 h-4" /> Cerrada
                                        </span>
                                    )}
                                </TableCell>
                                <TableCell className="text-gray-400">{team.coach_email || 'No asignado'}</TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="sm" onClick={() => navigate(`/tournament/${tournament.id}/team/${team.id}`)}>Gestionar</Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                 {filteredTeams.length === 0 && searchTerm && (
                    <div className="text-center py-10 text-gray-400">
                        No se encontraron equipos con ese nombre.
                    </div>
                )}
            </div>
        );
    }

    return (
        <Card className="glass-effect">
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="text-white">Equipos del Torneo</CardTitle>
                        <CardDescription className="text-gray-400">Gestiona los equipos participantes.</CardDescription>
                        <div className="flex items-center gap-2 mt-4">
                            <Input value={publicRegistrationLink} readOnly className="text-xs !h-8 !py-1" />
                            <Button size="sm" variant="outline" onClick={onCopyLink}>
                                Copiar Enlace
                            </Button>
                        </div>
                    </div>
                    <Button onClick={onShowCreateTeamModal}>
                        <Plus className="w-4 h-4 mr-2" />
                        Crear Equipo
                    </Button>
                </div>
                 {teams.length > 0 && (
                    <div className="relative mt-4">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <Input 
                            placeholder="Buscar equipo por nombre..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                 )}
            </CardHeader>
            <CardContent>
                {renderTeamContent()}
            </CardContent>
        </Card>
    );
};

export default TeamsTab;