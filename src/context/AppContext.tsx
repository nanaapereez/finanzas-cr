'use client';

import React, { createContext, useContext, useReducer, useEffect, useCallback, useState } from 'react';
import { Transaction, AgendaEvent } from '@/lib/types';
import { generateId } from '@/lib/utils';
import { generateSeedTransactions, generateSeedEvents } from '@/lib/seedData';

interface AppState {
  transactions: Transaction[];
  events: AgendaEvent[];
}

type AppAction =
  | { type: 'SET_ALL'; transactions: Transaction[]; events: AgendaEvent[] }
  | { type: 'ADD_TRANSACTION'; payload: Omit<Transaction, 'id' | 'createdAt'> }
  | { type: 'UPDATE_TRANSACTION'; payload: Transaction }
  | { type: 'DELETE_TRANSACTION'; payload: string }
  | { type: 'ADD_EVENT'; payload: Omit<AgendaEvent, 'id' | 'createdAt'> }
  | { type: 'UPDATE_EVENT'; payload: AgendaEvent }
  | { type: 'DELETE_EVENT'; payload: string }
  | { type: 'TOGGLE_EVENT'; payload: string };

function newTransaction(data: Omit<Transaction, 'id' | 'createdAt'>): Transaction {
  return { ...data, id: generateId(), createdAt: new Date().toISOString() };
}

function newEvent(data: Omit<AgendaEvent, 'id' | 'createdAt'>): AgendaEvent {
  return { ...data, id: generateId(), createdAt: new Date().toISOString() };
}

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_ALL':
      return { transactions: action.transactions, events: action.events };
    case 'ADD_TRANSACTION':
      return { ...state, transactions: [newTransaction(action.payload), ...state.transactions] };
    case 'UPDATE_TRANSACTION':
      return { ...state, transactions: state.transactions.map(t => t.id === action.payload.id ? action.payload : t) };
    case 'DELETE_TRANSACTION':
      return { ...state, transactions: state.transactions.filter(t => t.id !== action.payload) };
    case 'ADD_EVENT':
      return { ...state, events: [newEvent(action.payload), ...state.events] };
    case 'UPDATE_EVENT':
      return { ...state, events: state.events.map(e => e.id === action.payload.id ? action.payload : e) };
    case 'DELETE_EVENT':
      return { ...state, events: state.events.filter(e => e.id !== action.payload) };
    case 'TOGGLE_EVENT':
      return { ...state, events: state.events.map(e => e.id === action.payload ? { ...e, completed: !e.completed } : e) };
    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  isLoading: boolean;
  addTransaction: (t: Omit<Transaction, 'id' | 'createdAt'>) => void;
  updateTransaction: (t: Transaction) => void;
  deleteTransaction: (id: string) => void;
  addEvent: (e: Omit<AgendaEvent, 'id' | 'createdAt'>) => void;
  updateEvent: (e: AgendaEvent) => void;
  deleteEvent: (id: string) => void;
  toggleEvent: (id: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { transactions: [], events: [] });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const storedT = localStorage.getItem('fin_transactions');
      const storedE = localStorage.getItem('fin_events');
      const transactions: Transaction[] = storedT ? JSON.parse(storedT) : generateSeedTransactions();
      const events: AgendaEvent[] = storedE ? JSON.parse(storedE) : generateSeedEvents();
      if (!storedT) localStorage.setItem('fin_transactions', JSON.stringify(transactions));
      if (!storedE) localStorage.setItem('fin_events', JSON.stringify(events));
      dispatch({ type: 'SET_ALL', transactions, events });
    } catch {
      dispatch({ type: 'SET_ALL', transactions: generateSeedTransactions(), events: generateSeedEvents() });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoading) localStorage.setItem('fin_transactions', JSON.stringify(state.transactions));
  }, [state.transactions, isLoading]);

  useEffect(() => {
    if (!isLoading) localStorage.setItem('fin_events', JSON.stringify(state.events));
  }, [state.events, isLoading]);

  const addTransaction = useCallback((t: Omit<Transaction, 'id' | 'createdAt'>) =>
    dispatch({ type: 'ADD_TRANSACTION', payload: t }), []);
  const updateTransaction = useCallback((t: Transaction) =>
    dispatch({ type: 'UPDATE_TRANSACTION', payload: t }), []);
  const deleteTransaction = useCallback((id: string) =>
    dispatch({ type: 'DELETE_TRANSACTION', payload: id }), []);
  const addEvent = useCallback((e: Omit<AgendaEvent, 'id' | 'createdAt'>) =>
    dispatch({ type: 'ADD_EVENT', payload: e }), []);
  const updateEvent = useCallback((e: AgendaEvent) =>
    dispatch({ type: 'UPDATE_EVENT', payload: e }), []);
  const deleteEvent = useCallback((id: string) =>
    dispatch({ type: 'DELETE_EVENT', payload: id }), []);
  const toggleEvent = useCallback((id: string) =>
    dispatch({ type: 'TOGGLE_EVENT', payload: id }), []);

  return (
    <AppContext.Provider value={{
      state, isLoading,
      addTransaction, updateTransaction, deleteTransaction,
      addEvent, updateEvent, deleteEvent, toggleEvent,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
