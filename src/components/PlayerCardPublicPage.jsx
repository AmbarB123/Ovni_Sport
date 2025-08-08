import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import { Helmet } from 'react-helmet';
import QRCode from 'qrcode.react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Search, Printer, Trophy, Users, ShieldCheck } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const PlayerIdCardPublic = ({ player, teams, cardRef }) => {
  const publicPlayerUrl = `${window.location.origin}/player-card?document_id=${player.document_id}`;

  return (
    <div ref={cardRef} className="bg-gradient-to-br from-gray-800 via-slate-900 to-blue-900 p-6 rounded-lg border border-primary/30 relative overflow-hidden w-[350px] mx-auto text-white">
      <div className="absolute top-0 left-0 w-full h-full bg-black/20 z-0"></div>
      <div className="relative z-10 text-center">
        <div className="flex justify-between items-center mb-4">
            <Trophy className="w-8 h-8 text-primary" />
            <h2 className="text-xl font-bold text-white">Carnet Digital</h2>
            <ShieldCheck className="w-8 h-8 text-primary" />
        </div>
        <Avatar className="w-24 h-24 mx-auto mb-3 border-4 border-primary">
          <AvatarImage src={player.photo_url} alt={player.name} />
          <AvatarFallback>{player.name ? player.name.charAt(0) : 'P'}</AvatarFallback>
        </Avatar>
        <h3 className="font-bold text-2xl">{player.name}</h3>
        <p className="text-gray-400 text-md">ID: {player.document_id}</p>
        
        <div className="my-4 border-t border-b border-white/10 py-3 text-left">
            <h4 className="font-semibold text-lg text-primary mb-2 text-center">Equipos y Torneos Activos</h4>
            <div className="space-y-2 max-h-32 overflow-y-auto pr-2">
                {teams.map(teamInfo => (
                    <div key={teamInfo.id} className="text-sm bg-white/5 p-2 rounded-md">
                        <p className="font-bold flex items-center gap-2"><Users className="w-4 h-4 text-primary/80" /> {teamInfo.tournament_teams.name}</p>
                        <p className="text-gray-300 flex items-center gap-2"><Trophy className="w-4 h-4 text-primary/80" /> {teamInfo.tournaments.name}</p>
                    </div>
                ))}
            </div>
        </div>

        <div className="bg-white p-2 rounded-md inline-block">
          <QRCode value={publicPlayerUrl} size={100} />
        </div>
        <p className="text-xs text-gray-500 mt-2">Escanea para verificar</p>
      </div>
    </div>
  );
};

const PlayerCardPublicPage = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const { toast } = useToast();
    const [documentIdInput, setDocumentIdInput] = useState(searchParams.get('document_id') || '');
    const [loading, setLoading] = useState(false);
    const [playerData, setPlayerData] = useState(null);
    const cardRef = useRef();

    const searchPlayer = async (docId) => {
        if (!docId) return;
        setLoading(true);
        setPlayerData(null);
        try {
            const { data, error } = await supabase
                .from('team_players')
                .select(`
                    *,
                    tournaments (name),
                    tournament_teams (name, logo_url)
                `)
                .eq('document_id', docId);

            if (error) throw error;

            if (data && data.length > 0) {
                const playerInfo = {
                    name: data[0].name,
                    document_id: data[0].document_id,
                    photo_url: data[0].photo_url,
                };
                setPlayerData({ player: playerInfo, teams: data });
            } else {
                toast({ variant: "destructive", title: "No encontrado", description: "No se encontró ningún jugador con ese documento." });
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Error de búsqueda", description: error.message });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const docIdFromUrl = searchParams.get('document_id');
        if (docIdFromUrl) {
            setDocumentIdInput(docIdFromUrl);
            searchPlayer(docIdFromUrl);
        } else {
            setPlayerData(null);
        }
    }, [searchParams]);

    const handleFormSubmit = (e) => {
        e.preventDefault();
        if (!documentIdInput) {
            toast({ variant: "destructive", title: "Error", description: "Por favor, introduce un documento de identidad." });
            return;
        }
        setSearchParams({ document_id: documentIdInput });
    };

    const handlePrint = async () => {
        if (!cardRef.current) return;
        const canvas = await html2canvas(cardRef.current, {
            backgroundColor: null,
            scale: 3
        });
        const imgData = canvas.toDataURL('image/png');
        
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'px',
            format: [canvas.width, canvas.height]
        });
        
        pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
        pdf.save(`carnet-${playerData.player.document_id}.pdf`);
    };

    return (
        <>
            <Helmet>
                <title>Consulta de Carnet de Jugador - TorneosPro</title>
                <meta name="description" content="Consulta y verifica el carnet de jugador de TorneosPro." />
            </Helmet>
            <div className="container mx-auto px-4 md:px-6 py-12">
                <div className="w-full max-w-md mx-auto text-center">
                    <Trophy className="w-16 h-16 mx-auto text-primary mb-4" />
                    <h1 className="text-4xl font-bold">Consulta de Carnet</h1>
                    <p className="text-gray-400 mt-2">Introduce el documento de identidad para ver el carnet del jugador.</p>
                </div>

                <Card className="glass-effect mt-8 w-full max-w-md mx-auto">
                    <CardHeader>
                        <CardTitle>Buscar Jugador</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleFormSubmit} className="space-y-4">
                            <div>
                                <Label htmlFor="document_id" className="text-gray-300">Documento de Identidad</Label>
                                <Input 
                                    id="document_id"
                                    value={documentIdInput}
                                    onChange={(e) => setDocumentIdInput(e.target.value)}
                                    placeholder="Escribe el documento aquí..."
                                />
                            </div>
                            <Button type="submit" className="w-full" disabled={loading}>
                                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
                                Buscar
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {loading && (
                    <div className="mt-8 flex justify-center">
                        <Loader2 className="w-12 h-12 text-primary animate-spin" />
                    </div>
                )}

                {playerData && (
                    <div className="mt-8 w-full max-w-md mx-auto">
                        <PlayerIdCardPublic player={playerData.player} teams={playerData.teams} cardRef={cardRef} />
                        <Button onClick={handlePrint} className="w-full mt-4">
                            <Printer className="mr-2 h-4 w-4" /> Imprimir / Descargar Carnet
                        </Button>
                    </div>
                )}
            </div>
        </>
    );
};

export default PlayerCardPublicPage;