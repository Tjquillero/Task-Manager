'use client';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useTaskSync } from '../../TaskSyncContext';

export default function Tabs({ projectId }: { projectId: string }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [theme, setTheme] = useState<'light' | 'dark'>(
    typeof window !== 'undefined' && localStorage.getItem('theme') === 'dark'
      ? 'dark'
      : 'light'
  );
  const { triggerReload } = useTaskSync();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    // Forzar actualización de clase en body para Tailwind dark: y variables CSS
    if (theme === 'dark') {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }, [theme]);

  // Determinar tab activo basado en searchParams
  const tabParam = searchParams.get('tab');
  const viewParam = searchParams.get('view');

  let activeTab = 'Tablero';
  if (tabParam === 'gantt') activeTab = 'Gantt';
  else if (tabParam === 'calendario') activeTab = 'Calendario';
  else if (tabParam === 'colaboradores') activeTab = 'Colaboradores';
  else if (tabParam === 'recursos') activeTab = 'Recursos';
  else if (viewParam === 'kanban') activeTab = 'Tablero';
  else activeTab = 'Tablero';

  const tabs = [
    { name: 'Tablero', href: `/dashboard/projects/${projectId}?tab=tablero` },
    {
      name: 'Calendario',
      href: `/dashboard/projects/${projectId}?tab=calendario`,
    },
    {
      name: 'Colaboradores',
      href: `/dashboard/projects/${projectId}?tab=colaboradores`,
    },
    { name: 'Gantt', href: `/dashboard/projects/${projectId}?tab=gantt` },
    { name: 'Recursos', href: `/dashboard/projects/${projectId}/resources` },
  ];

  return (
    <div className='flex flex-col md:flex-row md:items-center md:justify-between border-b border-gray-200 dark:border-gray-700 mb-6 transition-colors flex-wrap gap-2'>
      <nav className='flex space-x-8 justify-center'>
        {tabs.map((tab) => (
          <Link
            key={tab.name}
            href={tab.href}
            className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === tab.name
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-100'
            }`}>
            {tab.name}
          </Link>
        ))}
      </nav>
      <div className='flex justify-center w-full md:w-auto mt-2 md:mt-0'>
        <button
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          className='px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-100 border border-gray-300 dark:border-gray-600 transition-colors shadow-sm font-semibold text-sm'>
          {theme === 'light' ? '🌙 Modo Oscuro' : '☀️ Modo Claro'}
        </button>
      </div>
    </div>
  );
}
