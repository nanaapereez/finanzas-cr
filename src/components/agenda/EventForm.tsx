'use client';

import { useState, useEffect } from 'react';
import { AgendaEvent, EventCategory } from '@/lib/types';
import { EVENT_CATEGORIES, todayISO } from '@/lib/utils';
import Modal from '@/components/ui/Modal';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<AgendaEvent, 'id' | 'createdAt'>) => void;
  editItem?: AgendaEvent | null;
  defaultDate?: string;
}

function emptyForm(defaultDate: string) {
  return {
    title: '',
    date: defaultDate || todayISO(),
    time: '09:00',
    category: 'reminder' as EventCategory,
    description: '',
    completed: false,
    reminder: false,
  };
}

export default function EventForm({ isOpen, onClose, onSave, editItem, defaultDate = '' }: Props) {
  const [form, setForm] = useState(emptyForm(defaultDate || todayISO()));
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (editItem) {
      setForm({
        title: editItem.title,
        date: editItem.date,
        time: editItem.time,
        category: editItem.category,
        description: editItem.description,
        completed: editItem.completed,
        reminder: editItem.reminder,
      });
    } else {
      setForm(emptyForm(defaultDate || todayISO()));
    }
    setErrors({});
  }, [editItem, defaultDate, isOpen]);

  function validate() {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = 'El título es requerido';
    if (!form.date) e.date = 'La fecha es requerida';
    return e;
  }

  function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    onSave({ ...form, title: form.title.trim(), description: form.description.trim() });
    onClose();
  }

  const categoryColors: Record<string, string> = {
    payment:    'border-rose-300 bg-rose-50',
    collection: 'border-emerald-300 bg-emerald-50',
    meeting:    'border-blue-300 bg-blue-50',
    reminder:   'border-amber-300 bg-amber-50',
    other:      'border-gray-300 bg-gray-50',
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editItem ? 'Editar evento' : 'Nuevo evento'}>
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Título *</label>
          <input
            type="text"
            value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            placeholder="Nombre del evento"
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {errors.title && <p className="text-xs text-rose-500 mt-1">{errors.title}</p>}
        </div>

        {/* Date & Time */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Fecha *</label>
            <input
              type="date"
              value={form.date}
              onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.date && <p className="text-xs text-rose-500 mt-1">{errors.date}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Hora</label>
            <input
              type="time"
              value={form.time}
              onChange={e => setForm(f => ({ ...f, time: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Categoría</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {(Object.entries(EVENT_CATEGORIES) as [EventCategory, string][]).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setForm(f => ({ ...f, category: key }))}
                className={`px-3 py-2 text-sm rounded-xl border-2 font-medium transition-all ${
                  form.category === key
                    ? categoryColors[key] + ' border-opacity-100'
                    : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Descripción</label>
          <textarea
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            placeholder="Detalles adicionales..."
            rows={2}
            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          />
        </div>

        {/* Reminder toggle */}
        <label className="flex items-center gap-3 cursor-pointer">
          <div className="relative">
            <input
              type="checkbox"
              checked={form.reminder}
              onChange={e => setForm(f => ({ ...f, reminder: e.target.checked }))}
              className="sr-only"
            />
            <div className={`w-10 h-6 rounded-full transition-colors ${form.reminder ? 'bg-indigo-600' : 'bg-gray-200'}`} />
            <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${form.reminder ? 'translate-x-4' : 'translate-x-0'}`} />
          </div>
          <span className="text-sm text-gray-700 font-medium">Activar recordatorio</span>
        </label>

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
            className="flex-1 bg-indigo-600 text-white rounded-xl py-2.5 text-sm font-semibold hover:bg-indigo-700 transition-colors"
          >
            {editItem ? 'Guardar cambios' : 'Crear evento'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
