'use client';

import { useApp } from '@/context/AppContext';
import Header from '@/components/layout/Header';
import { useMenuToggle } from '@/components/layout/AppShell';
import SummaryCards from '@/components/dashboard/SummaryCards';
import MonthlyChart from '@/components/dashboard/MonthlyChart';
import RecentTransactions from '@/components/dashboard/RecentTransactions';
import UpcomingEvents from '@/components/dashboard/UpcomingEvents';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function DashboardPage() {
  const { state, isLoading } = useApp();
  const toggleMenu = useMenuToggle();

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="flex flex-col h-full">
      <Header
        title="Dashboard"
        subtitle="Resumen financiero del mes actual"
        onMenuToggle={toggleMenu}
      />
      <div className="flex-1 p-4 sm:p-6 space-y-6">
        <SummaryCards transactions={state.transactions} />
        <MonthlyChart transactions={state.transactions} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecentTransactions transactions={state.transactions} />
          <UpcomingEvents events={state.events} />
        </div>
      </div>
    </div>
  );
}
