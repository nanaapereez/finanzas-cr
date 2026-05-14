'use client';

import Link from 'next/link';
import { ArrowRight, Check } from 'lucide-react';
import { AgendaEvent } from '@/lib/types';
import { EVENT_CATEGORIES, EVENT_COLORS, todayISO } from '@/lib/utils';
import { useApp } from '@/context/AppContext';

interface Props {
  events: AgendaEvent[];
}

export default function UpcomingEvents({ events }: Props) {
  const { toggleEvent } = useApp();
  const today = todayISO();

  const upcoming = events
    .filter(e => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
    .slice(0, 5);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-semibold text-gray-900">Próximos eventos</h3>
        <Link
          href="/agenda"
          className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1 font-medium"
        >
          Ver agenda <ArrowRight size={12} />
        </Link>
      </div>

      {upcoming.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-8">Sin eventos próximos</p>
      ) : (
        <div className="space-y-2">
          {upcoming.map(event => {
            const colors = EVENT_COLORS[event.category] ?? EVENT_COLORS.other;
            const [year, month, day] = event.date.split('-').map(Number);
            const dateLabel = new Date(year, month - 1, day).toLocaleDateString('es-CR', {
              weekday: 'short', month: 'short', day: 'numeric',
            });
            return (
              <div key={event.id} className={`flex items-start gap-3 p-3 rounded-xl border ${colors.border} ${colors.bg}`}>
                <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${colors.dot}`} />
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium truncate ${event.completed ? 'line-through opacity-60' : ''} ${colors.text}`}>
                    {event.title}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {EVENT_CATEGORIES[event.category]} · {dateLabel} {event.time && `· ${event.time}`}
                  </p>
                </div>
                <button
                  onClick={() => toggleEvent(event.id)}
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                    event.completed
                      ? 'border-emerald-500 bg-emerald-500 text-white'
                      : 'border-gray-300 hover:border-emerald-400'
                  }`}
                >
                  {event.completed && <Check size={10} strokeWidth={3} />}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
