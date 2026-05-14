'use client';

import { useState } from 'react';
import { Pencil, Trash2, ChevronUp, ChevronDown } from 'lucide-react';
import { Transaction, TransactionType } from '@/lib/types';
import { formatCurrency, formatDate, getCategoryLabel } from '@/lib/utils';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import { TrendingUp } from 'lucide-react';

type SortField = 'date' | 'amount' | 'category';
type SortDir = 'asc' | 'desc';

interface Props {
  transactions: Transaction[];
  onEdit: (t: Transaction) => void;
  onDelete: (id: string) => void;
  type?: TransactionType;
}

const PAGE_SIZE = 10;

export default function TransactionList({ transactions, onEdit, onDelete, type }: Props) {
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  function toggleSort(field: SortField) {
    if (field === sortField) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('desc'); }
    setPage(1);
  }

  const sorted = [...transactions].sort((a, b) => {
    let cmp = 0;
    if (sortField === 'date') cmp = a.date.localeCompare(b.date);
    else if (sortField === 'amount') cmp = a.amount - b.amount;
    else if (sortField === 'category') cmp = a.category.localeCompare(b.category);
    return sortDir === 'asc' ? cmp : -cmp;
  });

  const total = sorted.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function SortIcon({ field }: { field: SortField }) {
    if (field !== sortField) return <ChevronUp size={14} className="text-gray-300" />;
    return sortDir === 'asc'
      ? <ChevronUp size={14} className="text-indigo-500" />
      : <ChevronDown size={14} className="text-indigo-500" />;
  }

  function confirmDelete(id: string) {
    setDeleteId(id);
  }

  function handleDelete() {
    if (deleteId) { onDelete(deleteId); setDeleteId(null); }
  }

  if (transactions.length === 0) {
    return (
      <EmptyState
        icon={TrendingUp}
        title="Sin transacciones"
        description="Agrega tu primer ingreso o gasto para comenzar."
      />
    );
  }

  const thClass = "px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer select-none hover:text-gray-700 whitespace-nowrap";

  return (
    <div>
      {/* Delete confirmation */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-base font-semibold text-gray-900 mb-2">¿Eliminar transacción?</h3>
            <p className="text-sm text-gray-500 mb-5">Esta acción no se puede deshacer.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 border border-gray-200 rounded-xl py-2.5 text-sm font-medium hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 bg-rose-600 text-white rounded-xl py-2.5 text-sm font-semibold hover:bg-rose-700"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-gray-100 shadow-sm">
        <table className="w-full bg-white">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className={thClass} onClick={() => toggleSort('date')}>
                <span className="flex items-center gap-1">Fecha <SortIcon field="date" /></span>
              </th>
              {!type && <th className={`${thClass} cursor-default`}>Tipo</th>}
              <th className={thClass} onClick={() => toggleSort('amount')}>
                <span className="flex items-center gap-1">Monto <SortIcon field="amount" /></span>
              </th>
              <th className={thClass} onClick={() => toggleSort('category')}>
                <span className="flex items-center gap-1">Categoría <SortIcon field="category" /></span>
              </th>
              <th className={`${thClass} cursor-default hidden md:table-cell`}>Descripción</th>
              <th className={`${thClass} cursor-default text-right`}>Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {paginated.map(t => (
              <tr key={t.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">{formatDate(t.date)}</td>
                {!type && (
                  <td className="px-4 py-3">
                    <Badge
                      label={t.type === 'income' ? 'Ingreso' : 'Gasto'}
                      variant={t.type === 'income' ? 'income' : 'expense'}
                    />
                  </td>
                )}
                <td className={`px-4 py-3 text-sm font-semibold whitespace-nowrap ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                </td>
                <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                  {getCategoryLabel(t.category, t.type)}
                </td>
                <td className="px-4 py-3 text-sm text-gray-500 hidden md:table-cell max-w-xs truncate">
                  {t.description || '—'}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => onEdit(t)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => confirmDelete(t.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
          <span>{total} transacciones · página {page} de {pages}</span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50 transition-colors"
            >
              Anterior
            </button>
            <button
              onClick={() => setPage(p => Math.min(pages, p + 1))}
              disabled={page === pages}
              className="px-3 py-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50 transition-colors"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
