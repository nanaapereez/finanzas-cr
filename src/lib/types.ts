export type TransactionType = 'income' | 'expense';

export type IncomeCategory = 'salary' | 'business_sales' | 'freelance' | 'other';
export type ExpenseCategory = 'food' | 'transport' | 'rent' | 'utilities' | 'business_costs' | 'other';
export type TransactionCategory = IncomeCategory | ExpenseCategory;

export type EventCategory = 'payment' | 'collection' | 'meeting' | 'reminder' | 'other';

export interface Transaction {
  id: string;
  type: TransactionType;
  date: string;
  amount: number;
  category: TransactionCategory;
  description: string;
  createdAt: string;
}

export interface AgendaEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  category: EventCategory;
  description: string;
  completed: boolean;
  reminder: boolean;
  createdAt: string;
}

export interface MonthlyChartData {
  month: string;
  label: string;
  income: number;
  expenses: number;
  profit: number;
}
