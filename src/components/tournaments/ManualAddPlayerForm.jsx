import React, { useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, UserPlus, Upload } from 'lucide-react';

const ManualAddPlayerForm = ({ team, tournament, company, onPlayerAdded }) => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [name, setName] = useState('');
    const [documentId, setDocumentId] = useState('');
    const [photoFile, setPhotoFile] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(null);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setPhotoFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name) {
            toast({ variant: "destructive", title: "Error", description: "El nombre del jugador es obligatorio." });
            return;
        }
        setLoading(true);

        let photoUrl = null;
        if (photoFile) {
            const fileExt = photoFile.name.split('.').pop();
            const fileName = `${company.id}/${tournament.id}/${Date.now()}.${fileExt}`;
            const { error: uploadError } = await supabase.storage
                .from('player-photos')
                .upload(fileName, photoFile);

            if (uploadError) {
                toast({
                    variant: "destructive",
                    title: "Error al subir la foto",
                    description: uploadError.message,
                });
                setLoading(false);
                return;
            }

            const { data: urlData } = supabase.storage
                .from('player-photos')
                .getPublicUrl(fileName);
            photoUrl = urlData.publicUrl;
        }

        const { data, error } = await supabase
            .from('team_players')
            .insert([{
                team_id: team.id,
                tournament_id: tournament.id,
                company_id: company.id,
                name,
                document_id: documentId,
                photo_url: photoUrl,
            }]).select().single();

        setLoading(false);

        if (error) {
            toast({
                variant: "destructive",
                title: "Error al añadir el jugador",
                description: error.message,
            });
        } else {
            toast({
                title: "¡Jugador añadido!",
                description: `${name} ha sido añadido al equipo.`,
                className: "bg-green-500 text-white"
            });
            onPlayerAdded(data);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="grid gap-6 py-4">
            <div className="flex flex-col items-center gap-4">
                <div className="w-24 h-24 rounded-full bg-slate-700 flex items-center justify-center overflow-hidden">
                    {photoPreview ? (
                        <img src={photoPreview} alt="Vista previa" className="w-full h-full object-cover" />
                    ) : (
                        <UserPlus className="w-10 h-10 text-slate-500" />
                    )}
                </div>
                <Button asChild variant="outline" size="sm">
                    <Label htmlFor="photo-upload" className="cursor-pointer">
                        <Upload className="w-4 h-4 mr-2" />
                        Subir Foto
                    </Label>
                </Button>
                <Input id="photo-upload" type="file" onChange={handleFileChange} className="hidden" accept="image/*" />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="name" className="text-gray-300">Nombre del Jugador</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej: Lionel Messi" required />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="documentId" className="text-gray-300">Documento / ID</Label>
                <Input id="documentId" value={documentId} onChange={(e) => setDocumentId(e.target.value)} placeholder="Ej: 12345678" />
            </div>
            <div className="flex justify-end pt-4">
                <Button type="submit" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Añadir Jugador
                </Button>
            </div>
        </form>
    );
};

export default ManualAddPlayerForm;