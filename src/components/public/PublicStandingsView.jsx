import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2, BarChart3 } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const PublicStandingsView = ({ tournament }) => {
  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tournament) return;

    const calculateStandings = async () => {
      setLoading(true);
      try {
        const { data: teamsData, error: teamsError } = await supabase
          .from('tournament_teams')
          .select('id, name, logo_url, primary_color')
          .eq('tournament_id', tournament.id);

        if (teamsError) throw teamsError;

        const { data: matches, error: matchesError } = await supabase
          .from('matches')
          .select('team1_id, team2_id, score1, score2')
          .eq('tournament_id', tournament.id)
          .eq('status', 'finished');

        if (matchesError) throw matchesError;

        const stats = teamsData.map(team => ({
          id: team.id, name: team.name, logo_url: team.logo_url, primary_color: team.primary_color,
          pj: 0, pg: 0, pe: 0, pp: 0, gf: 0, gc: 0, dg: 0, pts: 0,
        }));

        matches.forEach(match => {
          const team1Stat = stats.find(s => s.id === match.team1_id);
          const team2Stat = stats.find(s => s.id === match.team2_id);
          if (team1Stat && team2Stat) {
            team1Stat.pj++; team2Stat.pj++;
            team1Stat.gf += match.score1; team1Stat.gc += match.score2;
            team2Stat.gf += match.score2; team2Stat.gc += match.score1;
            if (match.score1 > match.score2) {
              team1Stat.pg++; team1Stat.pts += 3; team2Stat.pp++;
            } else if (match.score2 > match.score1) {
              team2Stat.pg++; team2Stat.pts += 3; team1Stat.pp++;
            } else {
              team1Stat.pe++; team2Stat.pe++;
              team1Stat.pts += 1; team2Stat.pts += 1;
            }
          }
        });

        stats.forEach(stat => { stat.dg = stat.gf - stat.gc; });
        stats.sort((a, b) => b.pts - a.pts || b.dg - a.dg || b.gf - a.gf || a.gc - b.gc);

        setStandings(stats);
      } catch (error) {
        console.error("Error calculating standings:", error);
      } finally {
        setLoading(false);
      }
    };

    calculateStandings();
  }, [tournament]);

  if (loading) {
    return <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 text-primary animate-spin" /></div>;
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
                        <span className="font-medium text-white">{team.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center font-bold text-primary">{team.pts}</TableCell>
                    <TableCell className="text-center text-white">{team.pj}</TableCell>
                    <TableCell className="text-center text-emerald-400">{team.pg}</TableCell>
                    <TableCell className="text-center text-yellow-400">{team.pe}</TableCell>
                    <TableCell className="text-center text-red-400">{team.pp}</TableCell>
                    <TableCell className="text-center text-white">{team.gf}</TableCell>
                    <TableCell className="text-center text-white">{team.gc}</TableCell>
                    <TableCell className="text-center text-white">{team.dg}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="text-center py-16">
            <BarChart3 className="w-12 h-12 text-gray-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white">Aún no hay datos</h3>
            <p className="text-gray-400">La tabla se generará cuando finalicen los primeros partidos.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PublicStandingsView;