import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, UserPlus, PartyPopper } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const PublicRegistrationPage = () => {
    const { companySlug, tournamentId } = useParams();
    const { toast } = useToast();

    const [loading, setLoading] = useState(true);
    const [company, setCompany] = useState(null);
    const [tournament, setTournament] = useState(null);
    const [openTeams, setOpenTeams] = useState([]);
    const [selectedTeam, setSelectedTeam] = useState('');
    
    const [playerName, setPlayerName] = useState('');
    const [documentId, setDocumentId] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [photoFile, setPhotoFile] = useState(null);
    
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submissionSuccess, setSubmissionSuccess] = useState(false);

    useEffect(() => {
        const fetchInitialData = async () => {
            setLoading(true);
            try {
                const { data: companyData, error: companyError } = await supabase.from('companies').select('*').eq('slug', companySlug).single();
                if (companyError || !companyData) throw new Error("Empresa no encontrada.");
                setCompany(companyData);

                const { data: tournamentData, error: tournamentError } = await supabase.from('tournaments').select('*').eq('id', tournamentId).eq('company_id', companyData.id).single();
                if (tournamentError || !tournamentData) throw new Error("Torneo no encontrado.");
                setTournament(tournamentData);

                const { data: teamsData, error: teamsError } = await supabase.from('tournament_teams').select('*').eq('tournament_id', tournamentId).eq('registration_status', 'open');
                if (teamsError) throw new Error("Error al cargar los equipos.");
                setOpenTeams(teamsData);

            } catch (err) {
                 toast({ variant: "destructive", title: "Error al cargar datos", description: err.message });
            } finally {
                setLoading(false);
            }
        };

        fetchInitialData();
    }, [companySlug, tournamentId, toast]);

    const handlePhotoChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setPhotoFile(e.target.files[0]);
        }
    };
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        try {
            let photoUrl = null;
            if (photoFile) {
                const fileExt = photoFile.name.split('.').pop();
                const fileName = `${company.id}/${tournament.id}/${Date.now()}.${fileExt}`;
                const { error: uploadError } = await supabase.storage.from('player-photos').upload(fileName, photoFile);
                if (uploadError) throw new Error(`Error al subir la foto: ${uploadError.message}`);
                const { data: urlData } = supabase.storage.from('player-photos').getPublicUrl(fileName);
                photoUrl = urlData.publicUrl;
            }

            const { error: insertError } = await supabase.from('player_registrations').insert([{
                tournament_id: tournament.id,
                team_id: selectedTeam,
                company_id: company.id,
                name: playerName,
                document_id: documentId,
                email,
                phone,
                photo_url: photoUrl,
            }]);
            
            if (insertError) throw new Error(`Error al enviar la solicitud: ${insertError.message}`);
            setSubmissionSuccess(true);
        } catch (err) {
            toast({ variant: "destructive", title: "Error en la solicitud", description: err.message });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return <div className="flex justify-center py-10"><Loader2 className="w-8 h-8 text-primary animate-spin" /></div>;
    }

    if (submissionSuccess) {
        return (
             <Card className="w-full text-center glass-effect p-8">
                <CardHeader>
                     <CardTitle className="text-destructive-foreground"><PartyPopper className="mx-auto h-12 w-12 text-emerald-400" /></CardTitle>
                    <CardDescription className="text-white text-2xl pt-4">¡Inscripción Enviada!</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-300">Tu solicitud ha sido enviada correctamente. El administrador del equipo revisará tu información y serás notificado.</p>
                    <p className="text-gray-400 mt-4 text-sm">¡Mucha suerte en el torneo!</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="w-full glass-effect">
            <CardHeader className="text-center">
                <CardTitle className="text-white text-3xl font-bold">Inscripción de Jugador</CardTitle>
                <CardDescription className="text-gray-300">Completa el formulario para unirte a un equipo.</CardDescription>
            </CardHeader>
            <CardContent>
                {openTeams.length > 0 ? (
                     <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="team" className="text-gray-300">Elige tu equipo</Label>
                            <Select onValueChange={setSelectedTeam} value={selectedTeam} required>
                                <SelectTrigger id="team"><SelectValue placeholder="Selecciona un equipo para unirte" /></SelectTrigger>
                                <SelectContent>
                                    {openTeams.map(team => (
                                        <SelectItem key={team.id} value={team.id}>
                                            <div className="flex items-center gap-2">
                                                <Avatar className="h-6 w-6"><AvatarImage src={team.logo_url} /><AvatarFallback style={{backgroundColor: team.primary_color}}>{team.name.charAt(0)}</AvatarFallback></Avatar>
                                                {team.name}
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2"><Label htmlFor="name" className="text-gray-300">Nombre Completo</Label><Input id="name" required value={playerName} onChange={e => setPlayerName(e.target.value)} /></div>
                            <div className="space-y-2"><Label htmlFor="docId" className="text-gray-300">Documento / ID</Label><Input id="docId" value={documentId} onChange={e => setDocumentId(e.target.value)} /></div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2"><Label htmlFor="email" className="text-gray-300">Email</Label><Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} /></div>
                            <div className="space-y-2"><Label htmlFor="phone" className="text-gray-300">Teléfono</Label><Input id="phone" type="tel" value={phone} onChange={e => setPhone(e.target.value)} /></div>
                        </div>
                         <div className="space-y-2"><Label htmlFor="photo" className="text-gray-300">Foto del Jugador</Label><Input id="photo" type="file" onChange={handlePhotoChange} accept="image/*" /></div>
                        <Button type="submit" className="w-full" disabled={isSubmitting || !selectedTeam}>
                            {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Enviando...</> : <><UserPlus className="mr-2 h-4 w-4" /> Enviar Solicitud</>}
                        </Button>
                     </form>
                ) : (
                    <div className="text-center py-8">
                        <p className="text-yellow-400">Actualmente no hay equipos que acepten inscripciones públicas.</p>
                        <p className="text-gray-400 mt-2">Por favor, vuelve a intentarlo más tarde o contacta al organizador.</p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default PublicRegistrationPage;