import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CurrencyInput } from '@/components/ui/currency-input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Calendar as CalendarIcon, Loader2 } from 'lucide-react';
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const EditTournamentForm = ({ tournament, onTournamentUpdated }) => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [name, setName] = useState('');
    const [category, setCategory] = useState('');
    const [modality, setModality] = useState('');
    const [dates, setDates] = useState({ from: undefined, to: undefined });
    const [maxPlayers, setMaxPlayers] = useState('');
    const [registrationFee, setRegistrationFee] = useState('');
    const [refereeFee, setRefereeFee] = useState('');
    const [yellowCardFine, setYellowCardFine] = useState('');
    const [redCardFine, setRedCardFine] = useState('');

    useEffect(() => {
        if (tournament) {
            setName(tournament.name || '');
            setCategory(tournament.category || '');
            setModality(tournament.modality || '');
            setDates({
                from: tournament.start_date ? new Date(tournament.start_date) : undefined,
                to: tournament.end_date ? new Date(tournament.end_date) : undefined,
            });
            setMaxPlayers(tournament.max_players_per_team?.toString() || '');
            setRegistrationFee(tournament.registration_fee?.toString() || '');
            setRefereeFee(tournament.referee_fee?.toString() || '');
            setYellowCardFine(tournament.yellow_card_fine?.toString() || '0');
            setRedCardFine(tournament.red_card_fine?.toString() || '0');
        }
    }, [tournament]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        if (!dates.from || !dates.to) {
            toast({
                variant: "destructive",
                title: "Error de validación",
                description: "Por favor, selecciona las fechas de inicio y fin.",
            });
            setLoading(false);
            return;
        }

        const { data, error } = await supabase
            .from('tournaments')
            .update({ 
                name,
                category,
                modality,
                start_date: dates.from,
                end_date: dates.to,
                max_players_per_team: parseInt(maxPlayers),
                registration_fee: parseFloat(registrationFee),
                referee_fee: parseFloat(refereeFee),
                yellow_card_fine: parseFloat(yellowCardFine),
                red_card_fine: parseFloat(redCardFine),
            })
            .eq('id', tournament.id)
            .select()
            .single();

        setLoading(false);

        if (error) {
            toast({
                variant: "destructive",
                title: "Error al actualizar el torneo",
                description: error.message,
            });
        } else {
            toast({
                title: "¡Torneo Actualizado!",
                description: "Los cambios se han guardado correctamente.",
                className: "bg-green-500 text-white"
            });
            onTournamentUpdated(data);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
        >
            <form onSubmit={handleSubmit} className="grid gap-6 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right text-gray-300">
                        Nombre
                    </Label>
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="col-span-3" required />
                </div>
                
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="category" className="text-right text-gray-300">Categoría</Label>
                    <Select onValueChange={setCategory} value={category}>
                        <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Selecciona una categoría" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Abierto">Abierto</SelectItem>
                            <SelectItem value="Veterano">Veterano</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="modality" className="text-right text-gray-300">Modalidad</Label>
                     <Select onValueChange={setModality} value={modality}>
                        <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Selecciona una modalidad" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Fútbol 5">Fútbol 5</SelectItem>
                            <SelectItem value="Fútbol 7">Fútbol 7</SelectItem>
                            <SelectItem value="Fútbol 8">Fútbol 8</SelectItem>
                            <SelectItem value="Fútbol 11">Fútbol 11</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right text-gray-300">Fechas</Label>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                id="date"
                                variant={"outline"}
                                className={cn(
                                    "col-span-3 justify-start text-left font-normal",
                                    !dates && "text-muted-foreground"
                                )}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {dates?.from ? (
                                    dates.to ? (
                                        <>
                                            {format(dates.from, "LLL dd, y")} -{" "}
                                            {format(dates.to, "LLL dd, y")}
                                        </>
                                    ) : (
                                        format(dates.from, "LLL dd, y")
                                    )
                                ) : (
                                    <span>Elige las fechas</span>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                initialFocus
                                mode="range"
                                defaultMonth={dates?.from}
                                selected={dates}
                                onSelect={setDates}
                                numberOfMonths={2}
                            />
                        </PopoverContent>
                    </Popover>
                </div>

                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="max-players" className="text-right text-gray-300">
                        Max Jugadores
                    </Label>
                    <Input id="max-players" type="number" value={maxPlayers} onChange={(e) => setMaxPlayers(e.target.value)} className="col-span-3" required />
                </div>
                
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="registration-fee" className="text-right text-gray-300">
                        Costo Inscripción
                    </Label>
                    <CurrencyInput id="registration-fee" value={registrationFee} onValueChange={setRegistrationFee} className="col-span-3" required />
                </div>

                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="referee-fee" className="text-right text-gray-300">
                        Costo Arbitraje
                    </Label>
                    <CurrencyInput id="referee-fee" value={refereeFee} onValueChange={setRefereeFee} className="col-span-3" required />
                </div>
                
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label className="text-right text-gray-300 col-span-1">Multas Tarjetas</Label>
                    <div className="col-span-3 grid grid-cols-2 gap-2">
                        <div>
                            <Label htmlFor="yellow-card-fine" className="text-xs text-yellow-400">Amarilla</Label>
                            <CurrencyInput id="yellow-card-fine" value={yellowCardFine} onValueChange={setYellowCardFine} />
                        </div>
                        <div>
                            <Label htmlFor="red-card-fine" className="text-xs text-red-500">Roja</Label>
                            <CurrencyInput id="red-card-fine" value={redCardFine} onValueChange={setRedCardFine} />
                        </div>
                    </div>
                </div>

                <div className="flex justify-end pt-4">
                    <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground" disabled={loading}>
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Guardar Cambios
                    </Button>
                </div>
            </form>
        </motion.div>
    );
};

export default EditTournamentForm;