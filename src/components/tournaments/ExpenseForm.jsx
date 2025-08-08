import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CurrencyInput } from '@/components/ui/currency-input';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Upload } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const ExpenseForm = ({ tournament, company, expense, onSaved }) => {
  const { toast } = useToast();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0]);
  const [receiptFile, setReceiptFile] = useState(null);
  const [receiptUrl, setReceiptUrl] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (expense) {
      setDescription(expense.description);
      setAmount(expense.amount.toString());
      setExpenseDate(new Date(expense.expense_date).toISOString().split('T')[0]);
      setReceiptUrl(expense.receipt_url || '');
    }
  }, [expense]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setReceiptFile(e.target.files[0]);
    }
  };

  const uploadReceipt = async () => {
    if (!receiptFile) return null;

    const fileExt = receiptFile.name.split('.').pop();
    const fileName = `${uuidv4()}.${fileExt}`;
    const filePath = `${company.id}/${tournament.id}/${fileName}`;

    const { data, error } = await supabase.storage
      .from('tournament-receipts')
      .upload(filePath, receiptFile);

    if (error) {
      throw new Error(`Error al subir el comprobante: ${error.message}`);
    }

    const { data: { publicUrl } } = supabase.storage
      .from('tournament-receipts')
      .getPublicUrl(filePath);
      
    return publicUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let finalReceiptUrl = receiptUrl;
      if (receiptFile) {
        finalReceiptUrl = await uploadReceipt();
      }

      const expenseData = {
        description,
        amount: parseFloat(amount),
        expense_date: expenseDate,
        receipt_url: finalReceiptUrl,
        tournament_id: tournament.id,
        company_id: company.id,
      };

      let result;
      if (expense) {
        const { data, error } = await supabase
          .from('tournament_expenses')
          .update(expenseData)
          .eq('id', expense.id)
          .select()
          .single();
        if (error) throw error;
        result = data;
      } else {
        const { data, error } = await supabase
          .from('tournament_expenses')
          .insert(expenseData)
          .select()
          .single();
        if (error) throw error;
        result = data;
      }

      toast({ title: "¡Éxito!", description: `Gasto ${expense ? 'actualizado' : 'guardado'} correctamente.` });
      onSaved(result);

    } catch (error) {
      toast({ variant: "destructive", title: "Error al guardar el gasto", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 py-4">
      <div className="space-y-2">
        <Label htmlFor="description">Descripción</Label>
        <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} required />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="amount">Monto</Label>
          <CurrencyInput id="amount" value={amount} onValueChange={setAmount} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="expenseDate">Fecha</Label>
          <Input id="expenseDate" type="date" value={expenseDate} onChange={(e) => setExpenseDate(e.target.value)} required />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="receipt">Comprobante (Opcional)</Label>
        <div className="flex items-center gap-2">
          <Input id="receipt" type="file" onChange={handleFileChange} className="flex-grow" />
          <Button type="button" variant="outline" size="icon" asChild>
            <label htmlFor="receipt" className="cursor-pointer">
              <Upload className="h-4 w-4" />
            </label>
          </Button>
        </div>
        {receiptFile && <p className="text-sm text-gray-400">Archivo seleccionado: {receiptFile.name}</p>}
        {receiptUrl && !receiptFile && <a href={receiptUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">Ver comprobante actual</a>}
      </div>
      <div className="flex justify-end pt-4">
        <Button type="submit" disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Guardar Gasto
        </Button>
      </div>
    </form>
  );
};

export default ExpenseForm;