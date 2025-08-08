import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2, BarChart3 } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const StandingsTab = ({ tournament, teams }) => {
  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const calculateStandings = async () => {
      setLoading(true);
      
      const { data: matches, error } = await supabase
        .from('matches')
        .select('team1_id, team2_id, score1, score2')
        .eq('tournament_id', tournament.id)
        .eq('status', 'finished');

      if (error) {
        console.error("Error fetching matches:", error);
        setLoading(false);
        return;
      }

      const stats = teams.map(team => ({
        id: team.id,
        name: team.name,
        logo_url: team.logo_url,
        primary_color: team.primary_color,
        pj: 0, // Partidos Jugados
        pg: 0, // Partidos Ganados
        pe: 0, // Partidos Empatados
        pp: 0, // Partidos Perdidos
        gf: 0, // Goles a Favor
        gc: 0, // Goles en Contra
        dg: 0, // Diferencia de Goles
        pts: 0, // Puntos
      }));

      matches.forEach(match => {
        const team1Stat = stats.find(s => s.id === match.team1_id);
        const team2Stat = stats.find(s => s.id === match.team2_id);

        if (team1Stat && team2Stat) {
          team1Stat.pj++;
          team2Stat.pj++;
          team1Stat.gf += match.score1;
          team1Stat.gc += match.score2;
          team2Stat.gf += match.score2;
          team2Stat.gc += match.score1;

          if (match.score1 > match.score2) { // Team 1 wins
            team1Stat.pg++;
            team1Stat.pts += 3;
            team2Stat.pp++;
          } else if (match.score2 > match.score1) { // Team 2 wins
            team2Stat.pg++;
            team2Stat.pts += 3;
            team1Stat.pp++;
          } else { // Draw
            team1Stat.pe++;
            team2Stat.pe++;
            team1Stat.pts += 1;
            team2Stat.pts += 1;
          }
        }
      });

      stats.forEach(stat => {
        stat.dg = stat.gf - stat.gc;
      });

      stats.sort((a, b) => {
        if (b.pts !== a.pts) return b.pts - a.pts;
        if (b.dg !== a.dg) return b.dg - a.dg;
        if (b.gf !== a.gf) return b.gf - a.gf;
        return a.gc - b.gc;
      });

      setStandings(stats);
      setLoading(false);
    };

    if (tournament && teams.length > 0) {
      calculateStandings();
    } else {
      setLoading(false);
    }
  }, [tournament, teams]);

  if (loading) {
    return <div className="flex justify-center items-center p-8"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <Card className="glass-effect">
      <CardHeader>
        <CardTitle className="text-white">Tabla de Clasificación</CardTitle>
        <CardDescription className="text-gray-400">Posiciones de los equipos en el torneo.</CardDescription>
      </CardHeader>
      <CardContent>
        {standings.length > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-center">Pos</TableHead>
                  <TableHead>Equipo</TableHead>
                  <TableHead className="text-center">PTS</TableHead>
                  <TableHead className="text-center">PJ</TableHead>
                  <TableHead className="text-center">PG</TableHead>
                  <TableHead className="text-center">PE</TableHead>
                  <TableHead className="text-center">PP</TableHead>
                  <TableHead className="text-center">GF</TableHead>
                  <TableHead className="text-center">GC</TableHead>
                  <TableHead className="text-center">DG</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {standings.map((team, index) => (
                  <TableRow key={team.id}>
                    <TableCell className="text-center font-bold">{index + 1}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={team.logo_url} alt={team.name} />
                          <AvatarFallback style={{ backgroundColor: team.primary_color }}>
                            {team.name.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{team.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center font-bold text-primary">{team.pts}</TableCell>
                    <TableCell className="text-center">{team.pj}</TableCell>
                    <TableCell className="text-center text-emerald-400">{team.pg}</TableCell>
                    <TableCell className="text-center text-yellow-400">{team.pe}</TableCell>
                    <TableCell className="text-center text-red-400">{team.pp}</TableCell>
                    <TableCell className="text-center">{team.gf}</TableCell>
                    <TableCell className="text-center">{team.gc}</TableCell>
                    <TableCell className="text-center">{team.dg}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="p-4 rounded-full bg-white/5 w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                <BarChart3 className="w-10 h-10 text-gray-400 mx-auto" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No hay datos para la clasificación</h3>
            <p className="text-gray-400">La tabla se generará cuando se registren partidos finalizados.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default StandingsTab;