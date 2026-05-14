'use client';

import { TrendingUp, TrendingDown, Scale, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { formatCurrency, getCurrentMonth, getMonthLabel } from '@/lib/utils';
import { Transaction } from '@/lib/types';

interface Props {
  transactions: Transaction[];
}

export default function SummaryCards({ transactions }: Props) {
  const currentMonth = getCurrentMonth();

  const monthTx = transactions.filter(t => t.date.startsWith(currentMonth));
  const income = monthTx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expenses = monthTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const profit = income - expenses;

  const prevMonth = (() => {
    const [y, m] = currentMonth.split('-').map(Number);
    const d = new Date(y, m - 2, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  })();

  const prevTx = transactions.filter(t => t.date.startsWith(prevMonth));
  const prevIncome = prevTx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const prevExpenses = prevTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  const pct = (curr: number, prev: number) =>
    prev === 0 ? null : ((curr - prev) / prev) * 100;

  const incomePct = pct(income, prevIncome);
  const expensesPct = pct(expenses, prevExpenses);

  const cards = [
    {
      title: 'Ingresos del mes',
      value: income,
      pct: incomePct,
      icon: TrendingUp,
      iconBg: 'bg-emerald-100',
      iconColor: 'text-emerald-600',
      valueColor: 'text-emerald-700',
      positiveGood: true,
    },
    {
      title: 'Gastos del mes',
      value: expenses,
      pct: expensesPct,
      icon: TrendingDown,
      iconBg: 'bg-rose-100',
      iconColor: 'text-rose-600',
      valueColor: 'text-rose-700',
      positiveGood: false,
    },
    {
      title: profit >= 0 ? 'Ganancia neta' : 'Pérdida neta',
      value: Math.abs(profit),
      pct: null,
      icon: Scale,
      iconBg: profit >= 0 ? 'bg-indigo-100' : 'bg-orange-100',
      iconColor: profit >= 0 ? 'text-indigo-600' : 'text-orange-600',
      valueColor: profit >= 0 ? 'text-indigo-700' : 'text-orange-700',
      positiveGood: true,
      isProfit: true,
      profitPositive: profit >= 0,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        const isUp = (card.pct ?? 0) > 0;
        const pctGood = card.positiveGood ? isUp : !isUp;

        return (
          <div key={card.title} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-11 h-11 ${card.iconBg} rounded-xl flex items-center justify-center`}>
                <Icon size={22} className={card.iconColor} />
              </div>
              {card.pct !== null && (
                <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${pctGood ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                  {isUp ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                  {Math.abs(card.pct).toFixed(1)}%
                </div>
              )}
              {('isProfit' in card) && (
                <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${card.profitPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                  {card.profitPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                  {card.profitPositive ? 'Positivo' : 'Negativo'}
                </div>
              )}
            </div>
            <p className="text-sm text-gray-500 mb-1">{card.title}</p>
            <p className={`text-2xl font-bold ${card.valueColor}`}>
              {formatCurrency(card.value)}
            </p>
            <p className="text-xs text-gray-400 mt-1">{getMonthLabel(currentMonth)}</p>
          </div>
        );
      })}
    </div>
  );
}
