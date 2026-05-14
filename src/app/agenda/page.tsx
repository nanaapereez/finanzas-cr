'use client';

import { useState } from 'react';
import { Plus, Download, List, CalendarDays } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import Header from '@/components/layout/Header';
import { useMenuToggle } from '@/components/layout/AppShell';
import AgendaCalendar from '@/components/agenda/AgendaCalendar';
import EventForm from '@/components/agenda/EventForm';
import EventList from '@/components/agenda/EventList';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { AgendaEvent } from '@/lib/types';
import { exportEvents } from '@/lib/exportCSV';

type ViewMode = 'calendar' | 'list';

export default function AgendaPage() {
  const { state, isLoading, addEvent, updateEvent, deleteEvent, toggleEvent } = useApp();
  const toggleMenu = useMenuToggle();

  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<AgendaEvent | null>(null);
  const [defaultDate, setDefaultDate] = useState('');

  function handleDayClick(date: string) {
    setDefaultDate(date);
    setEditItem(null);
    setFormOpen(true);
  }

  function handleEventClick(event: AgendaEvent) {
    setEditItem(event);
    setFormOpen(true);
  }

  function handleSave(data: Omit<AgendaEvent, 'id' | 'createdAt'>) {
    if (editItem) updateEvent({ ...editItem, ...data });
    else addEvent(data);
    setEditItem(null);
  }

  function handleClose() {
    setFormOpen(false);
    setEditItem(null);
    setDefaultDate('');
  }

  function openNew() {
    setEditItem(null);
    setDefaultDate('');
    setFormOpen(true);
  }

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Agenda"
        subtitle={`${state.events.filter(e => !e.completed).length} eventos activos`}
        onMenuToggle={toggleMenu}
        actions={
          <>
            {/* View toggle */}
            <div className="flex rounded-xl border border-gray-200 overflow-hidden">
              <button
                onClick={() => setViewMode('calendar')}
                className={`px-3 py-2 text-sm transition-colors ${viewMode === 'calendar' ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:bg-gray-50'}`}
                title="Vista calendario"
              >
                <CalendarDays size={15} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-2 text-sm transition-colors ${viewMode === 'list' ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:bg-gray-50'}`}
                title="Vista lista"
              >
                <List size={15} />
              </button>
            </div>
            <button
              onClick={() => exportEvents(state.events, 'agenda')}
              className="flex items-center gap-2 px-4 py-2 text-sm border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 transition-colors"
            >
              <Download size={15} />
              <span className="hidden sm:inline">Exportar</span>
            </button>
            <button
              onClick={openNew}
              className="flex items-center gap-2 px-4 py-2 text-sm bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium"
            >
              <Plus size={15} />
              <span className="hidden sm:inline">Nuevo evento</span>
            </button>
          </>
        }
      />

      <div className="flex-1 p-4 sm:p-6">
        {viewMode === 'calendar' ? (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <AgendaCalendar
                events={state.events}
                onDayClick={handleDayClick}
                onEventClick={handleEventClick}
              />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Todos los eventos</h3>
              <EventList
                events={state.events}
                onEdit={handleEventClick}
                onDelete={deleteEvent}
                onToggle={toggleEvent}
              />
            </div>
          </div>
        ) : (
          <EventList
            events={state.events}
            onEdit={handleEventClick}
            onDelete={deleteEvent}
            onToggle={toggleEvent}
          />
        )}
      </div>

      <EventForm
        isOpen={formOpen}
        onClose={handleClose}
        onSave={handleSave}
        editItem={editItem}
        defaultDate={defaultDate}
      />
    </div>
  );
}
