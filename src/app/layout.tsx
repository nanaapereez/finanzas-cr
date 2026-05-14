import type { Metadata } from 'next';
import './globals.css';
import AppShell from '@/components/layout/AppShell';
import { AppProvider } from '@/context/AppContext';

export const metadata: Metadata = {
  title: 'Finanzas CR – Gestión Financiera',
  description: 'Aplicación de gestión financiera personal y empresarial en colones costarricenses',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="h-full">
      <body className="h-full">
        <AppProvider>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
