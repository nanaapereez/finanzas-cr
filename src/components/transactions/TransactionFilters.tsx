'use client';

import { Search, X } from 'lucide-react';
import { TransactionType } from '@/lib/types';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES, getMonthLabel } from '@/lib/utils';

interface Filters {
  month: string;
  type: TransactionType | 'all';
  category: string;
  search: string;
}

interface Props {
  filters: Filters;
  onChange: (f: Filters) => void;
  availableMonths: string[];
  hideTypeFilter?: boolean;
}

export default function TransactionFilters({ filters, onChange, availableMonths, hideTypeFilter }: Props) {
  const categories = filters.type === 'income'
    ? INCOME_CATEGORIES
    : filters.type === 'expense'
    ? EXPENSE_CATEGORIES
    : { ...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES };

  function set(partial: Partial<Filters>) {
    onChange({ ...filters, ...partial, ...(partial.type ? { category: 'all' } : {}) });
  }

  const hasFilters = filters.month !== 'all' || filters.type !== 'all' || filters.category !== 'all' || filters.search !== '';

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
      <div className="flex flex-wrap gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={filters.search}
            onChange={e => set({ search: e.target.value })}
            placeholder="Buscar..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>

        {/* Month */}
        <select
          value={filters.month}
          onChange={e => set({ month: e.target.value })}
          className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white min-w-40"
        >
          <option value="all">Todos los meses</option>
          {availableMonths.map(m => (
            <option key={m} value={m}>{getMonthLabel(m)}</option>
          ))}
        </select>

        {/* Type */}
        {!hideTypeFilter && (
          <select
            value={filters.type}
            onChange={e => set({ type: e.target.value as TransactionType | 'all' })}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            <option value="all">Todos los tipos</option>
            <option value="income">Ingresos</option>
            <option value="expense">Gastos</option>
          </select>
        )}

        {/* Category */}
        <select
          value={filters.category}
          onChange={e => set({ category: e.target.value })}
          className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white min-w-44"
        >
          <option value="all">Todas las categorías</option>
          {Object.entries(categories).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>

        {/* Clear */}
        {hasFilters && (
          <button
            onClick={() => onChange({ month: 'all', type: 'all', category: 'all', search: '' })}
            className="flex items-center gap-1.5 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <X size={14} /> Limpiar
          </button>
        )}
      </div>
    </div>
  );
}
