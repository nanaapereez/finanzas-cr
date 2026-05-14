'use client';

import { useState, useMemo } from 'react';
import { Plus, Download } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import Header from '@/components/layout/Header';
import { useMenuToggle } from '@/components/layout/AppShell';
import TransactionForm from '@/components/transactions/TransactionForm';
import TransactionList from '@/components/transactions/TransactionList';
import TransactionFilters from '@/components/transactions/TransactionFilters';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { Transaction } from '@/lib/types';
import { formatCurrency, getCurrentMonth } from '@/lib/utils';
import { exportTransactions } from '@/lib/exportCSV';

interface Filters {
  month: string;
  type: 'income' | 'expense' | 'all';
  category: string;
  search: string;
}

export default function ExpensesPage() {
  const { state, isLoading, addTransaction, updateTransaction, deleteTransaction } = useApp();
  const toggleMenu = useMenuToggle();

  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<Transaction | null>(null);
  const [filters, setFilters] = useState<Filters>({
    month: getCurrentMonth(),
    type: 'expense',
    category: 'all',
    search: '',
  });

  const expenses = useMemo(() => state.transactions.filter(t => t.type === 'expense'), [state.transactions]);

  const availableMonths = useMemo(() => {
    return [...new Set(expenses.map(t => t.date.substring(0, 7)))].sort().reverse();
  }, [expenses]);

  const filtered = useMemo(() => {
    return expenses.filter(t => {
      if (filters.month !== 'all' && !t.date.startsWith(filters.month)) return false;
      if (filters.category !== 'all' && t.category !== filters.category) return false;
      if (filters.search && !t.description.toLowerCase().includes(filters.search.toLowerCase())) return false;
      return true;
    });
  }, [expenses, filters]);

  const total = filtered.reduce((s, t) => s + t.amount, 0);

  function handleEdit(t: Transaction) { setEditItem(t); setFormOpen(true); }
  function handleSave(data: Omit<Transaction, 'id' | 'createdAt'>) {
    if (editItem) updateTransaction({ ...editItem, ...data });
    else addTransaction(data);
    setEditItem(null);
  }
  function handleClose() { setFormOpen(false); setEditItem(null); }

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Gastos"
        subtitle={`Total: ${formatCurrency(total)}`}
        onMenuToggle={toggleMenu}
        actions={
          <>
            <button
              onClick={() => exportTransactions(filtered, 'gastos')}
              className="flex items-center gap-2 px-4 py-2 text-sm border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 transition-colors"
            >
              <Download size={15} />
              <span className="hidden sm:inline">Exportar CSV</span>
            </button>
            <button
              onClick={() => setFormOpen(true)}
              className="flex items-center gap-2 px-4 py-2 text-sm bg-rose-600 text-white rounded-xl hover:bg-rose-700 transition-colors font-medium"
            >
              <Plus size={15} />
              <span className="hidden sm:inline">Nuevo gasto</span>
            </button>
          </>
        }
      />

      <div className="flex-1 p-4 sm:p-6 space-y-4">
        <TransactionFilters
          filters={filters}
          onChange={setFilters}
          availableMonths={availableMonths}
          hideTypeFilter
        />

        <div className="flex items-center justify-between bg-rose-50 border border-rose-100 rounded-2xl px-5 py-3">
          <span className="text-sm text-rose-700 font-medium">{filtered.length} gasto{filtered.length !== 1 ? 's' : ''} encontrado{filtered.length !== 1 ? 's' : ''}</span>
          <span className="text-base font-bold text-rose-700">{formatCurrency(total)}</span>
        </div>

        <TransactionList
          transactions={filtered}
          onEdit={handleEdit}
          onDelete={deleteTransaction}
          type="expense"
        />
      </div>

      <TransactionForm
        isOpen={formOpen}
        onClose={handleClose}
        onSave={handleSave}
        defaultType="expense"
        editItem={editItem}
      />
    </div>
  );
}
