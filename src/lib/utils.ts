import { Transaction, MonthlyChartData } from './types';

export function formatCurrency(amount: number): string {
  return `₡${amount.toLocaleString('es-CR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('es-CR', { year: 'numeric', month: 'long', day: 'numeric' });
}

export function formatDateShort(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('es-CR', { month: 'short', day: 'numeric' });
}

export function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function getMonthLabel(monthStr: string): string {
  const [year, month] = monthStr.split('-').map(Number);
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString('es-CR', { month: 'long', year: 'numeric' });
}

export function getShortMonthLabel(monthStr: string): string {
  const [year, month] = monthStr.split('-').map(Number);
  const date = new Date(year, month - 1, 1);
  const m = date.toLocaleDateString('es-CR', { month: 'short' });
  return m.charAt(0).toUpperCase() + m.slice(1);
}

export function todayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export const INCOME_CATEGORIES: Record<string, string> = {
  salary: 'Salario',
  business_sales: 'Ventas de Negocio',
  freelance: 'Freelance',
  other: 'Otro',
};

export const EXPENSE_CATEGORIES: Record<string, string> = {
  food: 'Alimentación',
  transport: 'Transporte',
  rent: 'Alquiler',
  utilities: 'Servicios Públicos',
  business_costs: 'Costos de Negocio',
  other: 'Otro',
};

export const EVENT_CATEGORIES: Record<string, string> = {
  payment: 'Pago',
  collection: 'Cobro',
  meeting: 'Reunión',
  reminder: 'Recordatorio',
  other: 'Otro',
};

export const EVENT_COLORS: Record<string, { bg: string; text: string; dot: string; border: string }> = {
  payment:    { bg: 'bg-rose-50',   text: 'text-rose-700',   dot: 'bg-rose-500',   border: 'border-rose-200' },
  collection: { bg: 'bg-emerald-50',text: 'text-emerald-700',dot: 'bg-emerald-500',border: 'border-emerald-200' },
  meeting:    { bg: 'bg-blue-50',   text: 'text-blue-700',   dot: 'bg-blue-500',   border: 'border-blue-200' },
  reminder:   { bg: 'bg-amber-50',  text: 'text-amber-700',  dot: 'bg-amber-500',  border: 'border-amber-200' },
  other:      { bg: 'bg-gray-50',   text: 'text-gray-700',   dot: 'bg-gray-400',   border: 'border-gray-200' },
};

export function getMonthlyChartData(transactions: Transaction[]): MonthlyChartData[] {
  const map: Record<string, { income: number; expenses: number }> = {};

  transactions.forEach(t => {
    const month = t.date.substring(0, 7);
    if (!map[month]) map[month] = { income: 0, expenses: 0 };
    if (t.type === 'income') map[month].income += t.amount;
    else map[month].expenses += t.amount;
  });

  const sorted = Object.keys(map).sort();
  const last6 = sorted.slice(-6);

  return last6.map(month => ({
    month,
    label: getShortMonthLabel(month),
    income: map[month].income,
    expenses: map[month].expenses,
    profit: map[month].income - map[month].expenses,
  }));
}

export function getCategoryLabel(category: string, type: 'income' | 'expense'): string {
  if (type === 'income') return INCOME_CATEGORIES[category] ?? category;
  return EXPENSE_CATEGORIES[category] ?? category;
}
