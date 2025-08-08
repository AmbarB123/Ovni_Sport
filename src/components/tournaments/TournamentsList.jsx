import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Trophy, Loader2, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useNavigate } from 'react-router-dom';

const StatusBadge = ({ status }) => {
  const statusClasses = {
    active: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    upcoming: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    finished: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  };

  const statusText = {
    active: 'Activo',
    upcoming: 'Próximo',
    finished: 'Finalizado',
  }

  return (
    <span className={`px-2 py-1 text-xs font-semibold rounded-full border ${statusClasses[status] || statusClasses.finished}`}>
      {statusText[status] || 'Desconocido'}
    </span>
  );
};

const TournamentsList = ({ tournaments, loading, onCreateTournament }) => {
  const navigate = useNavigate();

  const handleRowClick = (tournamentId) => {
    navigate(`/tournament/${tournamentId}`);
  };

  if (loading) {
    return (
      <Card className="glass-effect border-white/10">
        <CardHeader>
          <CardTitle className="text-white">Mis Torneos</CardTitle>
          <CardDescription className="text-gray-400">
            Un resumen de todos tus torneos.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <p className="ml-4 text-gray-400">Cargando torneos...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (tournaments.length === 0) {
    return (
      <Card className="glass-effect border-white/10">
        <CardHeader>
          <CardTitle className="text-white">Mis Torneos</CardTitle>
          <CardDescription className="text-gray-400">
            Aún no has creado ningún torneo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <div className="p-4 rounded-full bg-white/5 w-16 h-16 mx-auto mb-4">
              <Trophy className="w-8 h-8 text-gray-400 mx-auto" />
            </div>
            <p className="text-gray-400 mb-4">¡Es hora de empezar la acción!</p>
            <Button
              onClick={onCreateTournament}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <Plus className="w-4 h-4 mr-2" />
              Crear tu primer torneo
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-effect border-white/10">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
            <CardTitle className="text-white">Mis Torneos</CardTitle>
            <CardDescription className="text-gray-400">
                Un resumen de todos tus torneos.
            </CardDescription>
        </div>
        <Button onClick={onCreateTournament} size="sm" className="bg-primary hover:bg-primary/90">
            <Plus className="w-4 h-4 mr-2" />
            Crear Torneo
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Modalidad</TableHead>
              <TableHead>Fechas</TableHead>
              <TableHead className="text-center">Estado</TableHead>
              <TableHead className="text-right">Inscripción</TableHead>
              <TableHead className="text-right"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tournaments.map((tournament) => (
              <TableRow key={tournament.id} className="text-white cursor-pointer" onClick={() => handleRowClick(tournament.id)}>
                <TableCell className="font-medium">{tournament.name}</TableCell>
                <TableCell className="text-gray-400">{tournament.modality}</TableCell>
                <TableCell className="text-gray-400">
                  {format(new Date(tournament.start_date), 'dd MMM yyyy', { locale: es })} - {format(new Date(tournament.end_date), 'dd MMM yyyy', { locale: es })}
                </TableCell>
                <TableCell className="text-center">
                  <StatusBadge status={tournament.status} />
                </TableCell>
                <TableCell className="text-right">${tournament.registration_fee}</TableCell>
                <TableCell className="text-right">
                  <ChevronRight className="w-4 h-4 inline-block text-gray-500"/>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default TournamentsList;