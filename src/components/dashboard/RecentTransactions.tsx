'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Transaction } from '@/lib/types';
import { formatCurrency, formatDateShort, getCategoryLabel } from '@/lib/utils';

interface Props {
  transactions: Transaction[];
}

export default function RecentTransactions({ transactions }: Props) {
  const recent = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-semibold text-gray-900">Transacciones recientes</h3>
        <Link
          href="/income"
          className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1 font-medium"
        >
          Ver todo <ArrowRight size={12} />
        </Link>
      </div>

      {recent.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-8">Sin transacciones aún</p>
      ) : (
        <div className="space-y-1">
          {recent.map(t => (
            <div
              key={t.id}
              className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${t.type === 'income' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                  {t.type === 'income' ? '+' : '-'}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{t.description || 'Sin descripción'}</p>
                  <p className="text-xs text-gray-400">
                    {getCategoryLabel(t.category, t.type)} · {formatDateShort(t.date)}
                  </p>
                </div>
              </div>
              <span className={`text-sm font-semibold shrink-0 ml-2 ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
