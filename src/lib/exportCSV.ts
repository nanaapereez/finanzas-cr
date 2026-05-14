import { Transaction, AgendaEvent } from './types';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES, EVENT_CATEGORIES } from './utils';

function downloadCSV(content: string, filename: string) {
  const BOM = '﻿';
  const blob = new Blob([BOM + content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportTransactions(transactions: Transaction[], filename = 'transacciones') {
  const headers = ['Tipo', 'Fecha', 'Monto', 'Categoría', 'Descripción'];
  const rows = transactions.map(t => [
    t.type === 'income' ? 'Ingreso' : 'Gasto',
    t.date,
    t.amount.toString(),
    t.type === 'income'
      ? (INCOME_CATEGORIES[t.category] ?? t.category)
      : (EXPENSE_CATEGORIES[t.category] ?? t.category),
    `"${t.description.replace(/"/g, '""')}"`,
  ]);
  downloadCSV([headers.join(','), ...rows.map(r => r.join(','))].join('\n'), filename);
}

export function exportEvents(events: AgendaEvent[], filename = 'eventos') {
  const headers = ['Título', 'Fecha', 'Hora', 'Categoría', 'Descripción', 'Completado'];
  const rows = events.map(e => [
    `"${e.title.replace(/"/g, '""')}"`,
    e.date,
    e.time,
    EVENT_CATEGORIES[e.category] ?? e.category,
    `"${e.description.replace(/"/g, '""')}"`,
    e.completed ? 'Sí' : 'No',
  ]);
  downloadCSV([headers.join(','), ...rows.map(r => r.join(','))].join('\n'), filename);
}
