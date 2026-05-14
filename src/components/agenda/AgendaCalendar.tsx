'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { AgendaEvent } from '@/lib/types';
import { EVENT_COLORS, todayISO } from '@/lib/utils';

interface Props {
  events: AgendaEvent[];
  onDayClick: (date: string) => void;
  onEventClick: (event: AgendaEvent) => void;
}

const DOW_LABELS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export default function AgendaCalendar({ events, onDayClick, onEventClick }: Props) {
  const today = todayISO();
  const [viewDate, setViewDate] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const { year, month } = viewDate;

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevDays = new Date(year, month, 0).getDate();

  const monthLabel = new Date(year, month, 1).toLocaleDateString('es-CR', {
    month: 'long', year: 'numeric',
  });

  function prevMonth() {
    setViewDate(v => {
      const d = new Date(v.year, v.month - 1, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  }

  function nextMonth() {
    setViewDate(v => {
      const d = new Date(v.year, v.month + 1, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  }

  function toISO(y: number, m: number, d: number) {
    return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  function eventsForDay(iso: string) {
    return events.filter(e => e.date === iso);
  }

  // Build calendar grid
  const cells: { iso: string; day: number; isCurrentMonth: boolean }[] = [];

  // Previous month days
  for (let i = firstDay - 1; i >= 0; i--) {
    const d = prevDays - i;
    const prevM = month === 0 ? 11 : month - 1;
    const prevY = month === 0 ? year - 1 : year;
    cells.push({ iso: toISO(prevY, prevM, d), day: d, isCurrentMonth: false });
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ iso: toISO(year, month, d), day: d, isCurrentMonth: true });
  }

  // Next month days to fill 6 rows
  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++) {
    const nextM = month === 11 ? 0 : month + 1;
    const nextY = month === 11 ? year + 1 : year;
    cells.push({ iso: toISO(nextY, nextM, d), day: d, isCurrentMonth: false });
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <button
          onClick={prevMonth}
          className="p-2 rounded-xl hover:bg-gray-100 transition-colors text-gray-500"
        >
          <ChevronLeft size={18} />
        </button>
        <h2 className="text-sm font-semibold text-gray-900 capitalize">{monthLabel}</h2>
        <button
          onClick={nextMonth}
          className="p-2 rounded-xl hover:bg-gray-100 transition-colors text-gray-500"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Day of week headers */}
      <div className="grid grid-cols-7 border-b border-gray-100">
        {DOW_LABELS.map(d => (
          <div key={d} className="py-2 text-center text-xs font-semibold text-gray-400 uppercase tracking-wider">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7">
        {cells.map((cell, idx) => {
          const dayEvents = eventsForDay(cell.iso);
          const isToday = cell.iso === today;
          const isPast = cell.iso < today;

          return (
            <div
              key={`${cell.iso}-${idx}`}
              onClick={() => cell.isCurrentMonth && onDayClick(cell.iso)}
              className={`min-h-20 p-1.5 border-b border-r border-gray-50 transition-colors
                ${cell.isCurrentMonth ? 'cursor-pointer hover:bg-indigo-50/30' : 'bg-gray-50/30'}
                ${idx % 7 === 6 ? 'border-r-0' : ''}
              `}
            >
              {/* Day number */}
              <div className="flex items-center justify-between mb-1">
                <span className={`text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full
                  ${isToday ? 'bg-indigo-600 text-white' : ''}
                  ${!isToday && cell.isCurrentMonth ? (isPast ? 'text-gray-400' : 'text-gray-700') : 'text-gray-300'}
                `}>
                  {cell.day}
                </span>
                {cell.isCurrentMonth && dayEvents.length === 0 && (
                  <Plus size={10} className="text-gray-300 opacity-0 group-hover:opacity-100" />
                )}
              </div>

              {/* Events */}
              <div className="space-y-0.5">
                {dayEvents.slice(0, 3).map(event => {
                  const colors = EVENT_COLORS[event.category] ?? EVENT_COLORS.other;
                  return (
                    <button
                      key={event.id}
                      onClick={e => { e.stopPropagation(); onEventClick(event); }}
                      className={`w-full text-left px-1.5 py-0.5 rounded text-xs truncate border transition-opacity
                        ${event.completed ? 'opacity-50 line-through' : ''}
                        ${colors.bg} ${colors.text} ${colors.border}
                      `}
                    >
                      {event.time && <span className="opacity-70 mr-1">{event.time}</span>}
                      {event.title}
                    </button>
                  );
                })}
                {dayEvents.length > 3 && (
                  <p className="text-xs text-gray-400 pl-1">+{dayEvents.length - 3} más</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
