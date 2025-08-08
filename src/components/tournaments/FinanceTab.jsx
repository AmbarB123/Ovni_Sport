import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, DollarSign, TrendingUp, TrendingDown, BadgeCheck, BadgeAlert, Badge, FileText, Plus, Edit, Trash2, Search } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import RegistrationPaymentForm from './RegistrationPaymentForm';
import ExpenseForm from './ExpenseForm';
import { formatCurrency } from '@/lib/utils';

const StatCard = ({ title, value, icon, color }) => (
  <Card className="glass-effect">
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium text-gray-300">{title}</CardTitle>
      {icon}
    </CardHeader>
    <CardContent>
      <div className={`text-2xl font-bold ${color}`}>{formatCurrency(value)}</div>
    </CardContent>
  </Card>
);

const statusConfig = {
    paid: { text: "Pagado", icon: BadgeCheck, className: "bg-emerald-500/20 text-emerald-400" },
    partial: { text: "Abono", icon: Badge, className: "bg-yellow-500/20 text-yellow-400" },
    pending: { text: "Pendiente", icon: BadgeAlert, className: "bg-red-500/20 text-red-400" },
};

const FinanceTab = ({ tournament, company }) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [teams, setTeams] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchFinancialData = useCallback(async () => {
    setLoading(true);
    try {
      const teamsPromise = supabase
        .from('tournament_teams')
        .select('*')
        .eq('tournament_id', tournament.id)
        .order('name', { ascending: true });

      const expensesPromise = supabase
        .from('tournament_expenses')
        .select('*')
        .eq('tournament_id', tournament.id)
        .order('expense_date', { ascending: false });

      const [{ data: teamsData, error: teamsError }, { data: expensesData, error: expensesError }] = await Promise.all([teamsPromise, expensesPromise]);

      if (teamsError) throw teamsError;
      if (expensesError) throw expensesError;

      setTeams(teamsData);
      setExpenses(expensesData);

    } catch (error) {
      toast({ variant: "destructive", title: "Error al cargar datos financieros", description: error.message });
    } finally {
      setLoading(false);
    }
  }, [tournament, toast]);

  useEffect(() => {
    if (tournament) {
      fetchFinancialData();
    }
  }, [tournament, fetchFinancialData]);
  
  const handlePaymentSuccess = () => {
      setShowPaymentModal(false);
      fetchFinancialData();
  };

  const handleExpenseSaved = () => {
    setShowExpenseModal(false);
    fetchFinancialData();
  };
  
  const openPaymentModal = (team) => {
    setSelectedTeam(team);
    setShowPaymentModal(true);
  };
  
  const openEditExpenseModal = (expense) => {
    setSelectedExpense(expense);
    setShowExpenseModal(true);
  };

  const openDeleteDialog = (item, type) => {
    setItemToDelete({ ...item, type });
    setShowDeleteConfirm(true);
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    
    const { type, id } = itemToDelete;
    const fromTable = type === 'expense' ? 'tournament_expenses' : 'registration_payments';

    const { error } = await supabase.from(fromTable).delete().eq('id', id);

    if (error) {
      toast({ variant: "destructive", title: "Error al eliminar", description: error.message });
    } else {
      toast({ title: "Eliminado correctamente", description: `El ${type === 'expense' ? 'gasto' : 'pago'} ha sido eliminado.` });
      fetchFinancialData();
    }
    setShowDeleteConfirm(false);
    setItemToDelete(null);
  };

  const filteredTeams = useMemo(() => {
    return teams.filter(team => team.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [teams, searchTerm]);

  const { totalIncome, totalExpenses, balance } = useMemo(() => {
    const income = teams.reduce((acc, team) => acc + Number(team.paid_amount), 0);
    const expensesTotal = expenses.reduce((acc, exp) => acc + Number(exp.amount), 0);
    return {
      totalIncome: income,
      totalExpenses: expensesTotal,
      balance: income - expensesTotal,
    };
  }, [teams, expenses]);

  if (loading) {
    return <div className="flex justify-center items-center p-8"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <>
      <Card className="glass-effect mb-6">
        <CardHeader>
          <CardTitle className="text-white">Resumen Financiero del Torneo</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard title="Ingresos por Inscripción" value={totalIncome} icon={<TrendingUp className="h-4 w-4 text-gray-400" />} color="text-emerald-400" />
            <StatCard title="Gastos Totales" value={totalExpenses} icon={<TrendingDown className="h-4 w-4 text-gray-400" />} color="text-red-400" />
            <StatCard title="Balance General" value={balance} icon={<DollarSign className="h-4 w-4 text-gray-400" />} color={balance >= 0 ? 'text-green-400' : 'text-red-400'} />
          </div>
        </CardContent>
      </Card>
      
      <Card className="glass-effect mb-6">
        <CardHeader>
            <CardTitle className="text-white">Pagos de Inscripción por Equipo</CardTitle>
            <CardDescription className="text-gray-400">Gestiona los pagos de inscripción de cada equipo participante.</CardDescription>
            <div className="relative mt-4 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input 
                    placeholder="Buscar equipo por nombre..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                />
            </div>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader><TableRow>
                    <TableHead>Equipo</TableHead>
                    <TableHead>Valor Inscripción</TableHead>
                    <TableHead>Monto Pagado</TableHead>
                    <TableHead>Saldo Pendiente</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                {filteredTeams.map(team => {
                    const balance = (tournament.registration_fee || 0) - (team.paid_amount || 0);
                    const status = statusConfig[team.payment_status] || statusConfig.pending;
                    return (
                        <TableRow key={team.id}>
                            <TableCell><div className="flex items-center gap-2"><Avatar className="w-6 h-6"><AvatarImage src={team.logo_url} /><AvatarFallback>{team.name.charAt(0)}</AvatarFallback></Avatar> {team.name}</div></TableCell>
                            <TableCell>{formatCurrency(tournament.registration_fee)}</TableCell>
                            <TableCell className="text-emerald-400">{formatCurrency(team.paid_amount)}</TableCell>
                            <TableCell className={balance > 0 ? 'text-red-400' : 'text-gray-400'}>{formatCurrency(balance)}</TableCell>
                            <TableCell><div className={`flex items-center gap-2 text-xs px-2 py-1 rounded-full font-semibold ${status.className}`}><status.icon className="w-3 h-3"/>{status.text}</div></TableCell>
                            <TableCell className="text-right"><Button variant="outline" size="sm" onClick={() => openPaymentModal(team)}>Gestionar Pagos</Button></TableCell>
                        </TableRow>
                    )
                })}
                </TableBody>
            </Table>
            {filteredTeams.length === 0 && (
                <div className="text-center py-10 text-gray-400">
                    No se encontraron equipos con ese nombre.
                </div>
            )}
        </CardContent>
      </Card>

      <Card className="glass-effect mt-6">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-white">Registro de Gastos</CardTitle>
            <CardDescription className="text-gray-400">Gestiona todos los otros gastos del torneo.</CardDescription>
          </div>
          <Button onClick={() => { setSelectedExpense(null); setShowExpenseModal(true); }}>
            <Plus className="mr-2 h-4 w-4" /> Añadir Gasto
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow>
                <TableHead>Fecha</TableHead><TableHead>Descripción</TableHead>
                <TableHead className="text-right">Monto</TableHead><TableHead className="text-center">Comprobante</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {expenses.length > 0 ? expenses.map(expense => (
                <TableRow key={expense.id}>
                  <TableCell>{new Date(expense.expense_date).toLocaleDateString()}</TableCell>
                  <TableCell className="font-medium">{expense.description}</TableCell>
                  <TableCell className="text-right">{formatCurrency(expense.amount)}</TableCell>
                  <TableCell className="text-center">
                    {expense.receipt_url ? <Button variant="outline" size="sm" asChild><a href={expense.receipt_url} target="_blank" rel="noopener noreferrer"><FileText className="h-4 w-4" /></a></Button> : '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => openEditExpenseModal(expense)}><Edit className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => openDeleteDialog(expense, 'expense')} className="text-red-500 hover:text-red-400"><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow><TableCell colSpan={5} className="h-24 text-center">No hay gastos registrados.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showPaymentModal} onOpenChange={setShowPaymentModal}>
        <RegistrationPaymentForm team={selectedTeam} tournament={tournament} company={company} onSuccess={handlePaymentSuccess} onCancel={() => setShowPaymentModal(false)} />
      </Dialog>
      
      <Dialog open={showExpenseModal} onOpenChange={setShowExpenseModal}>
        <DialogContent className="glass-effect sm:max-w-[425px]">
          <DialogHeader><DialogTitle className="text-white">{selectedExpense ? 'Editar Gasto' : 'Añadir Gasto'}</DialogTitle></DialogHeader>
          <ExpenseForm tournament={tournament} company={company} expense={selectedExpense} onSaved={handleExpenseSaved} />
        </DialogContent>
      </Dialog>
      
      <Dialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <DialogContent className="glass-effect sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white">¿Estás seguro?</DialogTitle>
            <DialogDescription className="text-gray-400">
              Esta acción es irreversible y eliminará el registro permanentemente.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="sm:justify-end gap-2">
            <DialogClose asChild><Button type="button" variant="secondary">Cancelar</Button></DialogClose>
            <Button type="button" variant="destructive" onClick={handleDelete}>Sí, eliminar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default FinanceTab;