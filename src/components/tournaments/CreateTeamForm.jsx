import React, { useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const CreateTeamForm = ({ tournament, companyId, onTeamCreated }) => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [name, setName] = useState('');
    const [primaryColor, setPrimaryColor] = useState('#ffffff');
    const [registrationStatus, setRegistrationStatus] = useState('closed');
    const [logoFile, setLogoFile] = useState(null);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setLogoFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        let logoUrl = null;
        if (logoFile) {
            const fileExt = logoFile.name.split('.').pop();
            const fileName = `${companyId}/${tournament.id}/${Date.now()}.${fileExt}`;
            const { error: uploadError } = await supabase.storage
                .from('team-logos')
                .upload(fileName, logoFile);

            if (uploadError) {
                toast({
                    variant: "destructive",
                    title: "Error al subir el logo",
                    description: uploadError.message,
                });
                setLoading(false);
                return;
            }

            const { data: urlData } = supabase.storage
                .from('team-logos')
                .getPublicUrl(fileName);
            logoUrl = urlData.publicUrl;
        }

        const { data, error } = await supabase
            .from('tournament_teams')
            .insert([{ 
                name,
                logo_url: logoUrl,
                primary_color: primaryColor,
                registration_status: registrationStatus,
                tournament_id: tournament.id,
                company_id: companyId,
            }]).select().single();

        setLoading(false);

        if (error) {
            toast({
                variant: "destructive",
                title: "Error al crear el equipo",
                description: error.message,
            });
        } else {
            onTeamCreated(data);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="grid gap-6 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right text-gray-300">Nombre</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="col-span-3" required />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="logo" className="text-right text-gray-300">Logo</Label>
                <Input id="logo" type="file" onChange={handleFileChange} className="col-span-3" accept="image/*" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="color" className="text-right text-gray-300">Color</Label>
                <Input id="color" type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="col-span-3 p-1" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status" className="text-right text-gray-300">Inscripción</Label>
                <Select onValueChange={setRegistrationStatus} defaultValue={registrationStatus}>
                    <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Estado de inscripción" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="open">Abierta (Pública)</SelectItem>
                        <SelectItem value="closed">Cerrada (Solo Admin)</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="flex justify-end pt-4">
                <Button type="submit" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Crear Equipo
                </Button>
            </div>
        </form>
    );
};

export default CreateTeamForm;