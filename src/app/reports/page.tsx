'use client';

import { useState, useMemo } from 'react';
import { Download } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';
import { useApp } from '@/context/AppContext';
import Header from '@/components/layout/Header';
import { useMenuToggle } from '@/components/layout/AppShell';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import {
  formatCurrency, getMonthlyChartData, getMonthLabel, getCurrentMonth,
  INCOME_CATEGORIES, EXPENSE_CATEGORIES,
} from '@/lib/utils';
import { exportTransactions } from '@/lib/exportCSV';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#06b6d4', '#84cc16', '#ec4899'];

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-sm">
      <p className="font-semibold text-gray-700 mb-2">{label}</p>
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2 mb-1">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-gray-600">{p.name}:</span>
          <span className="font-medium">{formatCurrency(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

function PieTooltip({ active, payload }: { active?: boolean; payload?: { name: string; value: number }[] }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-sm">
      <p className="font-medium text-gray-700">{payload[0].name}</p>
      <p className="text-gray-900 font-semibold">{formatCurrency(payload[0].value)}</p>
    </div>
  );
}

export default function ReportsPage() {
  const { state, isLoading } = useApp();
  const toggleMenu = useMenuToggle();
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

  const allMonths = useMemo(() => {
    return [...new Set(state.transactions.map(t => t.date.substring(0, 7)))].sort().reverse();
  }, [state.transactions]);

  const monthlyData = useMemo(() => getMonthlyChartData(state.transactions), [state.transactions]);

  const monthTx = useMemo(() =>
    state.transactions.filter(t => selectedMonth === 'all' || t.date.startsWith(selectedMonth)),
    [state.transactions, selectedMonth]
  );

  const totalIncome = monthTx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpenses = monthTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const profit = totalIncome - totalExpenses;

  const incomeByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    monthTx.filter(t => t.type === 'income').forEach(t => {
      map[t.category] = (map[t.category] ?? 0) + t.amount;
    });
    return Object.entries(map).map(([k, v]) => ({ name: INCOME_CATEGORIES[k] ?? k, value: v }));
  }, [monthTx]);

  const expenseByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    monthTx.filter(t => t.type === 'expense').forEach(t => {
      map[t.category] = (map[t.category] ?? 0) + t.amount;
    });
    return Object.entries(map).map(([k, v]) => ({ name: EXPENSE_CATEGORIES[k] ?? k, value: v }));
  }, [monthTx]);

  if (isLoading) return <LoadingSpinner />;

  const statCard = (label: string, value: number, color: string) => (
    <div className={`bg-white rounded-2xl p-5 border ${color} shadow-sm`}>
      <p className="text-xs font-medium text-gray-500 mb-1">{label}</p>
      <p className={`text-xl font-bold ${profit >= 0 && label.includes('Ganancia') ? 'text-emerald-600' : profit < 0 && label.includes('Pérdida') ? 'text-rose-600' : label.includes('Ingresos') ? 'text-emerald-600' : label.includes('Gastos') ? 'text-rose-600' : profit >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
        {formatCurrency(value)}
      </p>
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Reportes"
        subtitle="Análisis detallado de tus finanzas"
        onMenuToggle={toggleMenu}
        actions={
          <button
            onClick={() => exportTransactions(monthTx, 'reporte')}
            className="flex items-center gap-2 px-4 py-2 text-sm border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 transition-colors"
          >
            <Download size={15} />
            <span className="hidden sm:inline">Exportar CSV</span>
          </button>
        }
      />

      <div className="flex-1 p-4 sm:p-6 space-y-6">
        {/* Month filter */}
        <div className="flex items-center gap-3 flex-wrap">
          <label className="text-sm font-medium text-gray-700">Período:</label>
          <select
            value={selectedMonth}
            onChange={e => setSelectedMonth(e.target.value)}
            className="border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            <option value="all">Todos los meses</option>
            {allMonths.map(m => (
              <option key={m} value={m}>{getMonthLabel(m)}</option>
            ))}
          </select>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {statCard('Total Ingresos', totalIncome, 'border-emerald-100')}
          {statCard('Total Gastos', totalExpenses, 'border-rose-100')}
          <div className={`bg-white rounded-2xl p-5 border ${profit >= 0 ? 'border-indigo-100' : 'border-orange-100'} shadow-sm`}>
            <p className="text-xs font-medium text-gray-500 mb-1">{profit >= 0 ? 'Ganancia neta' : 'Pérdida neta'}</p>
            <p className={`text-xl font-bold ${profit >= 0 ? 'text-indigo-600' : 'text-rose-600'}`}>{formatCurrency(Math.abs(profit))}</p>
          </div>
        </div>

        {/* Monthly trend */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-900 mb-1">Tendencia mensual</h3>
          <p className="text-xs text-gray-400 mb-5">Últimos 6 meses</p>
          {monthlyData.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-gray-400 text-sm">Sin datos</div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={monthlyData} barCategoryGap="25%" barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={v => v >= 1000000 ? `₡${(v/1000000).toFixed(1)}M` : `₡${(v/1000).toFixed(0)}k`}
                  tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={72}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 16 }} formatter={v => <span className="text-gray-600">{v}</span>} />
                <Bar dataKey="income" name="Ingresos" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" name="Gastos" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Profit line chart */}
        {monthlyData.length > 1 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-900 mb-1">Ganancia / Pérdida mensual</h3>
            <p className="text-xs text-gray-400 mb-5">Línea de balance neto</p>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={v => v >= 1000000 ? `₡${(v/1000000).toFixed(1)}M` : `₡${(v/1000).toFixed(0)}k`}
                  tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} width={72}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="profit"
                  name="Balance"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  dot={{ fill: '#6366f1', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Pie charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Income by category */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-900 mb-5">Ingresos por categoría</h3>
            {incomeByCategory.length === 0 ? (
              <div className="h-40 flex items-center justify-center text-gray-400 text-sm">Sin datos</div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={incomeByCategory} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`} labelLine={false} fontSize={11}>
                      {incomeByCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip content={<PieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-3 space-y-1.5">
                  {incomeByCategory.map((item, i) => (
                    <div key={item.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                        <span className="text-gray-600">{item.name}</span>
                      </div>
                      <span className="font-medium text-gray-900">{formatCurrency(item.value)}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Expense by category */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-900 mb-5">Gastos por categoría</h3>
            {expenseByCategory.length === 0 ? (
              <div className="h-40 flex items-center justify-center text-gray-400 text-sm">Sin datos</div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={expenseByCategory} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, percent }) => `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`} labelLine={false} fontSize={11}>
                      {expenseByCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip content={<PieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-3 space-y-1.5">
                  {expenseByCategory.map((item, i) => (
                    <div key={item.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                        <span className="text-gray-600">{item.name}</span>
                      </div>
                      <span className="font-medium text-gray-900">{formatCurrency(item.value)}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
