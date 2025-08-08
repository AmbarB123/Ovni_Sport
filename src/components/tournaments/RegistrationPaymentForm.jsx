import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CurrencyInput } from '@/components/ui/currency-input';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency } from '@/lib/utils';

const RegistrationPaymentForm = ({ team, tournament, company, onSuccess, onCancel }) => {
  const { toast } = useToast();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [amount, setAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [paymentMethod, setPaymentMethod] = useState('Efectivo');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const fetchPayments = async () => {
      if (!team) return;
      setLoading(true);
      const { data, error } = await supabase
        .from('registration_payments')
        .select('*')
        .eq('team_id', team.id)
        .order('payment_date', { ascending: false });

      if (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar los pagos.' });
      } else {
        setPayments(data);
      }
      setLoading(false);
    };
    fetchPayments();
  }, [team, toast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const { error } = await supabase.from('registration_payments').insert({
      company_id: company.id,
      tournament_id: tournament.id,
      team_id: team.id,
      amount: parseFloat(amount),
      payment_date: paymentDate,
      payment_method: paymentMethod,
      notes,
    });

    setIsSubmitting(false);
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudo registrar el pago.' });
    } else {
      toast({ title: 'Éxito', description: 'Pago registrado correctamente.' });
      setAmount('');
      setNotes('');
      onSuccess();
    }
  };
  
  const handleDelete = async (paymentId) => {
     const { error } = await supabase.from('registration_payments').delete().eq('id', paymentId);
     if (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'No se pudo eliminar el pago.' });
     } else {
        toast({ title: 'Éxito', description: 'Pago eliminado.' });
        onSuccess();
     }
  }

  const totalPaid = payments.reduce((acc, p) => acc + p.amount, 0);
  const balance = (tournament?.registration_fee || 0) - totalPaid;

  return (
    <DialogContent className="glass-effect sm:max-w-2xl">
      <DialogHeader>
        <DialogTitle className="text-white">Gestionar Pagos de Inscripción: {team?.name}</DialogTitle>
        <DialogDescription className="text-gray-400">
          Registra abonos y consulta el historial de pagos para este equipo.
          <div className="flex justify-around mt-4 text-white text-center">
            <div><p className="text-sm text-gray-400">Valor Inscripción</p><p className="font-bold text-lg">{formatCurrency(tournament?.registration_fee || 0)}</p></div>
            <div><p className="text-sm text-gray-400">Total Pagado</p><p className="font-bold text-lg text-emerald-400">{formatCurrency(totalPaid)}</p></div>
            <div><p className="text-sm text-gray-400">Saldo Pendiente</p><p className="font-bold text-lg text-red-400">{formatCurrency(balance)}</p></div>
          </div>
        </DialogDescription>
      </DialogHeader>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
        <div>
          <h4 className="font-semibold text-lg text-white mb-4">Registrar Nuevo Pago</h4>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="amount" className="text-gray-300">Monto</Label>
              <CurrencyInput id="amount" value={amount} onValueChange={setAmount} required />
            </div>
            <div>
              <Label htmlFor="paymentDate" className="text-gray-300">Fecha de Pago</Label>
              <Input id="paymentDate" type="date" value={paymentDate} onChange={e => setPaymentDate(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="paymentMethod" className="text-gray-300">Método de Pago</Label>
              <Input id="paymentMethod" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="notes" className="text-gray-300">Notas (Opcional)</Label>
              <Input id="notes" value={notes} onChange={e => setNotes(e.target.value)} />
            </div>
            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
              Añadir Pago
            </Button>
          </form>
        </div>
        <div>
          <h4 className="font-semibold text-lg text-white mb-4">Historial de Pagos</h4>
          {loading ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : (
            <div className="max-h-80 overflow-y-auto">
              <Table>
                <TableHeader><TableRow><TableHead>Fecha</TableHead><TableHead>Monto</TableHead><TableHead></TableHead></TableRow></TableHeader>
                <TableBody>
                  {payments.length > 0 ? payments.map(p => (
                    <TableRow key={p.id}>
                      <TableCell>{new Date(p.payment_date).toLocaleDateString()}</TableCell>
                      <TableCell>{formatCurrency(p.amount)}</TableCell>
                      <TableCell className="text-right">
                          <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-400" onClick={() => handleDelete(p.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow><TableCell colSpan={3} className="text-center h-24">No hay pagos registrados.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </div>
      
      <DialogFooter>
        <DialogClose asChild><Button type="button" variant="secondary" onClick={onCancel}>Cerrar</Button></DialogClose>
      </DialogFooter>
    </DialogContent>
  );
};

export default RegistrationPaymentForm;