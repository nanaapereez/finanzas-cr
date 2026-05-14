'use client';

import { useState } from 'react';
import { Pencil, Trash2, Check, Bell, BellOff } from 'lucide-react';
import { AgendaEvent } from '@/lib/types';
import { EVENT_CATEGORIES, EVENT_COLORS, todayISO } from '@/lib/utils';
import EmptyState from '@/components/ui/EmptyState';
import { CalendarDays } from 'lucide-react';

interface Props {
  events: AgendaEvent[];
  onEdit: (e: AgendaEvent) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
}

export default function EventList({ events, onEdit, onDelete, onToggle }: Props) {
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const today = todayISO();

  const sorted = [...events].sort((a, b) =>
    a.date.localeCompare(b.date) || a.time.localeCompare(b.time)
  );

  const upcoming = sorted.filter(e => e.date >= today && !e.completed);
  const past = sorted.filter(e => e.date < today || e.completed);

  function handleDelete() {
    if (deleteId) { onDelete(deleteId); setDeleteId(null); }
  }

  function EventCard({ event }: { event: AgendaEvent }) {
    const colors = EVENT_COLORS[event.category] ?? EVENT_COLORS.other;
    const [year, month, day] = event.date.split('-').map(Number);
    const dateLabel = new Date(year, month - 1, day).toLocaleDateString('es-CR', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
    const isPast = event.date < today;

    return (
      <div className={`border rounded-2xl p-4 transition-all ${
        event.completed ? 'opacity-60 bg-gray-50 border-gray-200' : `${colors.border} ${colors.bg}`
      }`}>
        <div className="flex items-start gap-3">
          <button
            onClick={() => onToggle(event.id)}
            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all ${
              event.completed
                ? 'border-emerald-500 bg-emerald-500 text-white'
                : `${colors.border} hover:bg-emerald-50`
            }`}
          >
            {event.completed && <Check size={10} strokeWidth={3} />}
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${colors.bg} ${colors.text} border ${colors.border}`}>
                <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${colors.dot}`} />
                {EVENT_CATEGORIES[event.category]}
              </span>
              {event.reminder && <Bell size={12} className="text-amber-500" />}
              {isPast && !event.completed && (
                <span className="text-xs text-rose-500 font-medium">Vencido</span>
              )}
            </div>
            <p className={`text-sm font-semibold mt-1 ${event.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
              {event.title}
            </p>
            <p className="text-xs text-gray-500 mt-0.5 capitalize">
              {dateLabel}{event.time && ` · ${event.time}`}
            </p>
            {event.description && (
              <p className="text-xs text-gray-500 mt-1.5 line-clamp-2">{event.description}</p>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => onEdit(event)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-white transition-colors"
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={() => setDeleteId(event.id)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-white transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <EmptyState
        icon={CalendarDays}
        title="Sin eventos"
        description="Crea tu primer evento en la agenda."
      />
    );
  }

  return (
    <div className="space-y-6">
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-base font-semibold text-gray-900 mb-2">¿Eliminar evento?</h3>
            <p className="text-sm text-gray-500 mb-5">Esta acción no se puede deshacer.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 border border-gray-200 rounded-xl py-2.5 text-sm font-medium hover:bg-gray-50">Cancelar</button>
              <button onClick={handleDelete} className="flex-1 bg-rose-600 text-white rounded-xl py-2.5 text-sm font-semibold hover:bg-rose-700">Eliminar</button>
            </div>
          </div>
        </div>
      )}

      {upcoming.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Próximos ({upcoming.length})</h3>
          <div className="space-y-2">
            {upcoming.map(e => <EventCard key={e.id} event={e} />)}
          </div>
        </div>
      )}

      {past.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Pasados / Completados ({past.length})</h3>
          <div className="space-y-2">
            {past.map(e => <EventCard key={e.id} event={e} />)}
          </div>
        </div>
      )}
    </div>
  );
}
