import { Transaction, AgendaEvent } from './types';
import { generateId } from './utils';

const now = new Date();
const y = now.getFullYear();
const m = now.getMonth() + 1;

function prevMonth(offset: number) {
  const d = new Date(y, m - 1 - offset, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function dateIn(monthStr: string, day: number) {
  return `${monthStr}-${String(day).padStart(2, '0')}`;
}

const p0 = prevMonth(0);
const p1 = prevMonth(1);
const p2 = prevMonth(2);

export function generateSeedTransactions(): Transaction[] {
  const items: Omit<Transaction, 'id' | 'createdAt'>[] = [
    { type: 'income', date: dateIn(p2, 1),  amount: 850000,  category: 'salary',        description: 'Salario mensual' },
    { type: 'income', date: dateIn(p2, 15), amount: 120000,  category: 'freelance',     description: 'Diseño de logo' },
    { type: 'income', date: dateIn(p2, 22), amount: 75000,   category: 'business_sales',description: 'Ventas tienda en línea' },
    { type: 'expense',date: dateIn(p2, 2),  amount: 350000,  category: 'rent',          description: 'Alquiler apartamento' },
    { type: 'expense',date: dateIn(p2, 5),  amount: 85000,   category: 'food',          description: 'Supermercado semanal' },
    { type: 'expense',date: dateIn(p2, 8),  amount: 35000,   category: 'transport',     description: 'Bus y taxi' },
    { type: 'expense',date: dateIn(p2, 10), amount: 55000,   category: 'utilities',     description: 'RACSA e ICE' },
    { type: 'expense',date: dateIn(p2, 20), amount: 120000,  category: 'business_costs',description: 'Insumos negocio' },

    { type: 'income', date: dateIn(p1, 1),  amount: 850000,  category: 'salary',        description: 'Salario mensual' },
    { type: 'income', date: dateIn(p1, 10), amount: 200000,  category: 'freelance',     description: 'Desarrollo web' },
    { type: 'income', date: dateIn(p1, 18), amount: 95000,   category: 'business_sales',description: 'Ventas tienda en línea' },
    { type: 'expense',date: dateIn(p1, 2),  amount: 350000,  category: 'rent',          description: 'Alquiler apartamento' },
    { type: 'expense',date: dateIn(p1, 5),  amount: 90000,   category: 'food',          description: 'Supermercado' },
    { type: 'expense',date: dateIn(p1, 9),  amount: 40000,   category: 'transport',     description: 'Gasolina y peajes' },
    { type: 'expense',date: dateIn(p1, 12), amount: 60000,   category: 'utilities',     description: 'Agua, luz, internet' },
    { type: 'expense',date: dateIn(p1, 25), amount: 85000,   category: 'business_costs',description: 'Publicidad redes sociales' },

    { type: 'income', date: dateIn(p0, 1),  amount: 850000,  category: 'salary',        description: 'Salario mensual' },
    { type: 'income', date: dateIn(p0, 5),  amount: 150000,  category: 'freelance',     description: 'Consultoría' },
    { type: 'expense',date: dateIn(p0, 2),  amount: 350000,  category: 'rent',          description: 'Alquiler apartamento' },
    { type: 'expense',date: dateIn(p0, 6),  amount: 78000,   category: 'food',          description: 'Supermercado' },
    { type: 'expense',date: dateIn(p0, 9),  amount: 45000,   category: 'transport',     description: 'Transporte mensual' },
    { type: 'expense',date: dateIn(p0, 11), amount: 58000,   category: 'utilities',     description: 'Servicios públicos' },
  ];

  return items.map(item => ({
    ...item,
    id: generateId(),
    createdAt: new Date().toISOString(),
  }));
}

export function generateSeedEvents(): AgendaEvent[] {
  const today = new Date();
  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const addDays = (d: Date, n: number) => {
    const r = new Date(d);
    r.setDate(r.getDate() + n);
    return r;
  };

  const items: Omit<AgendaEvent, 'id' | 'createdAt'>[] = [
    {
      title: 'Pago de alquiler',
      date: fmt(addDays(today, 3)),
      time: '09:00',
      category: 'payment',
      description: 'Transferencia al arrendador',
      completed: false,
      reminder: true,
    },
    {
      title: 'Reunión con cliente',
      date: fmt(addDays(today, 5)),
      time: '14:00',
      category: 'meeting',
      description: 'Presentación de propuesta de diseño',
      completed: false,
      reminder: true,
    },
    {
      title: 'Cobro proyecto web',
      date: fmt(addDays(today, 7)),
      time: '10:00',
      category: 'collection',
      description: 'Cobrar segunda cuota proyecto e-commerce',
      completed: false,
      reminder: false,
    },
    {
      title: 'Vencimiento tarjeta',
      date: fmt(addDays(today, 12)),
      time: '23:59',
      category: 'reminder',
      description: 'Pagar tarjeta de crédito antes de vencer',
      completed: false,
      reminder: true,
    },
    {
      title: 'Declaración impuestos',
      date: fmt(addDays(today, 20)),
      time: '09:00',
      category: 'reminder',
      description: 'Presentar D-101 al Ministerio de Hacienda',
      completed: false,
      reminder: true,
    },
  ];

  return items.map(item => ({
    ...item,
    id: generateId(),
    createdAt: new Date().toISOString(),
  }));
}
