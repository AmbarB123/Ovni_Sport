import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import ReportDetailPage from '@/components/reports/ReportDetailPage';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import DataTable from '@/components/reports/DataTable';
import { formatCurrency } from '@/lib/utils';

const FinanceStatCard = ({ title, value, icon: Icon, color, description }) => (
    <Card className="bg-slate-800/50 border-slate-700">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-gray-400">{title}</CardTitle>
        <Icon className={`h-5 w-5 ${color}`} />
      </CardHeader>
      <CardContent>
        <div className={`text-2xl font-bold ${color}`}>{formatCurrency(value)}</div>
        <p className="text-xs text-gray-500">{description}</p>
      </CardContent>
    </Card>
);

const FinancialReport = ({ company }) => {
  const [data, setData] = useState({ income: [], expenses: [] });
  const [summary, setSummary] = useState({ income: 0, expenses: 0, balance: 0 });
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchFinancialData = async () => {
      setLoading(true);
      try {
        const registrationPaymentsPromise = supabase.from('registration_payments').select('*, tournaments(name)').eq('company_id', company.id);
        const finesPromise = supabase.from('disciplinary_actions').select('fine_amount, fine_status, tournaments(name)').eq('company_id', company.id);
        const expensesPromise = supabase.from('tournament_expenses').select('*, tournaments(name)').eq('company_id', company.id);

        const [{ data: regPaymentsData }, { data: finesData }, { data: expData }] = await Promise.all([registrationPaymentsPromise, finesPromise, expensesPromise]);

        const incomeFromRegistrations = regPaymentsData.map(p => ({
          type: 'Inscripción',
          description: `Pago de equipo en ${p.tournaments.name}`,
          amount: p.amount || 0,
          date: p.payment_date,
        }));
        
        const incomeFromFines = finesData
          .filter(f => f.fine_status === 'paid')
          .map(f => ({
            type: 'Multa',
            description: `Multa pagada en ${f.tournaments.name}`,
            amount: f.fine_amount || 0,
            date: new Date().toISOString().split('T')[0],
          }));

        const allIncome = [...incomeFromRegistrations, ...incomeFromFines];
        const allExpenses = expData.map(e => ({ ...e, type: 'Gasto', date: e.expense_date }));

        const totalIncome = allIncome.reduce((acc, item) => acc + item.amount, 0);
        const totalExpenses = allExpenses.reduce((acc, item) => acc + item.amount, 0);

        setData({ income: allIncome, expenses: allExpenses });
        setSummary({ income: totalIncome, expenses: totalExpenses, balance: totalIncome - totalExpenses });

      } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "No se pudieron cargar los datos financieros." });
      } finally {
        setLoading(false);
      }
    };

    if (company) fetchFinancialData();
  }, [company, toast]);

  const incomeColumns = [
    { header: 'Tipo', accessor: 'type' },
    { header: 'Descripción', accessor: 'description' },
    { header: 'Fecha', accessor: 'date' },
    { header: 'Monto', cell: (row) => formatCurrency(row.amount) },
  ];

  const expenseColumns = [
    { header: 'Torneo', cell: (row) => row.tournaments.name },
    { header: 'Descripción', accessor: 'description' },
    { header: 'Fecha', accessor: 'date' },
    { header: 'Monto', cell: (row) => formatCurrency(row.amount) },
  ];

  if (loading) {
    return <div className="flex items-center justify-center h-screen bg-slate-900"><Loader2 className="w-12 h-12 text-primary animate-spin" /></div>;
  }

  return (
    <>
      <Helmet><title>Reporte Financiero - {company.name}</title></Helmet>
      <ReportDetailPage title="Reporte Financiero Detallado" description="Análisis completo de ingresos, gastos y balance de la empresa.">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <FinanceStatCard title="Ingresos Totales" value={summary.income} icon={TrendingUp} color="text-emerald-400" description="Inscripciones y multas" />
          <FinanceStatCard title="Gastos Totales" value={summary.expenses} icon={TrendingDown} color="text-red-400" description="Arbitraje, logística, etc." />
          <FinanceStatCard title="Balance General" value={summary.balance} icon={DollarSign} color={summary.balance >= 0 ? 'text-green-400' : 'text-red-400'} description="Resultado de operaciones" />
        </div>

        <div className="mb-8">
          <h3 className="text-2xl font-semibold mb-4">Detalle de Ingresos</h3>
          <DataTable data={data.income} columns={incomeColumns} filterColumn="description" />
        </div>

        <div>
          <h3 className="text-2xl font-semibold mb-4">Detalle de Gastos</h3>
          <DataTable data={data.expenses} columns={expenseColumns} filterColumn="description" />
        </div>
      </ReportDetailPage>
    </>
  );
};

export default FinancialReport;