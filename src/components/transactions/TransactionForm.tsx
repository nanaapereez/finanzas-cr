'use client';

import { useState, useEffect } from 'react';
import { Transaction, TransactionType, TransactionCategory } from '@/lib/types';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES, todayISO } from '@/lib/utils';
import Modal from '@/components/ui/Modal';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<Transaction, 'id' | 'createdAt'>) => void;
  defaultType?: TransactionType;
  editItem?: Transaction | null;
}

const emptyForm = (type: TransactionType, today: string) => ({
  type,
  date: today,
  amount: '',
  category: type === 'income' ? 'salary' : 'food',
  description: '',
});

export default function TransactionForm({ isOpen, onClose, onSave, defaultType = 'income', editItem }: Props) {
  const today = todayISO();
  const [form, setForm] = useState(emptyForm(defaultType, today));
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (editItem) {
      setForm({
        type: editItem.type,
        date: editItem.date,
        amount: editItem.amount.toString(),
        category: editItem.category,
        description: editItem.description,
      });
    } else {
      setForm(emptyForm(defaultType, today));
    }
    setErrors({});
  }, [editItem, defaultType, isOpen, today]);

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  function validate() {
    const e: Record<string, string> = {};
    if (!form.date) e.date = 'La fecha es requerida';
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0)
      e.amount = 'Ingrese un monto válido mayor a 0';
    if (!form.category) e.category = 'Seleccione una categoría';
    return e;
  }

  function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }

    onSave({
      type: form.type as TransactionType,
      date: form.date,
      amount: Math.round(Number(form.amount)),
      category: form.category as TransactionCategory,
      description: form.description.trim(),
    });
    onClose();
  }

  const isIncome = form.type === 'income';
  const title = editItem
    ? `Editar ${isIncome ? 'ingreso' : 'gasto'}`
    : `Nuevo ${isIncome ? 'ingreso' : 'gasto'}`;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Type selector */}
        {!editItem && (
          <div className="flex rounded-xl border border-gray-200 overflow-hidden">
            {(['income', 'expense'] as TransactionType[]).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setForm(f => ({ ...f, type: t, category: t === 'income' ? 'salary' : 'food' }))}
                className={`flex-1 py-2.5 text-sm font-medium transition-colors ${
                  form.type === t
                    ? t === 'income' ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                    : 'text-gray-500 hover:bg-gray-50'
                }`}
              >
                {t === 'income' ? '+ Ingreso' : '- Gasto'}
              </button>
            ))}
          </div>
        )}

        {/* Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Fecha</label>
          <input
            type="date"
            value={form.date}
            max={today}
            onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
          {errors.date && <p className="text-xs text-rose-500 mt-1">{errors.date}</p>}
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Monto (₡)</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">₡</span>
            <input
              type="number"
              min="1"
              step="1"
              value={form.amount}
              onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
              placeholder="0"
              className="w-full border border-gray-200 rounded-xl pl-8 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          {errors.amount && <p className="text-xs text-rose-500 mt-1">{errors.amount}</p>}
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Categoría</label>
          <select
            value={form.category}
            onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
          >
            {Object.entries(categories).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
          {errors.category && <p className="text-xs text-rose-500 mt-1">{errors.category}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Descripción</label>
          <textarea
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            placeholder="Descripción opcional..."
            rows={2}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 border border-gray-200 text-gray-700 rounded-xl py-2.5 text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className={`flex-1 rounded-xl py-2.5 text-sm font-semibold text-white transition-colors ${
              isIncome ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
            }`}
          >
            {editItem ? 'Guardar cambios' : 'Agregar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
