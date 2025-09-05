'use client';

import { useState, useEffect } from 'react';
import { useTasksSWR } from '@/lib/supabase/tasks';
import { format, addDays, parseISO, isWithinInterval } from 'date-fns';
import { useRouter, usePathname } from 'next/navigation';
import supabase from '@/lib/supabase/client';
import Link from 'next/link';
import Image from 'next/image';
// Eliminamos el loader global del sidebar

interface User {
  id: string;
  email?: string;
  user_metadata?: {
    full_name?: string;
    avatar_url?: string;
  };
}

export default function Sidebar() {
  const [user, setUser] = useState<User | null>(null);
  const [isExpanded, setIsExpanded] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  // Obtener todas las tareas (global, para el usuario actual)
  const { data: allTasks } = useTasksSWR('');

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: '🏠' },
    { name: 'Proyectos', href: '/dashboard/projects', icon: '📋' },
    // { name: 'Calendario', href: '/dashboard/calendar', icon: '📅' }, // Eliminado
    { name: 'Recursos', href: '/dashboard/resources', icon: '👥' },
    { name: 'Reportes', href: '/dashboard/reports', icon: '📊' },
  ];

  const isActive = (href: string) => {
    if (href === '/dashboard') {
      return pathname === '/dashboard';
    }
    return pathname.startsWith(href);
  };

  const getUserInitials = (email: string) => {
    return email.substring(0, 2).toUpperCase();
  };

  const getUserName = () => {
    if (user?.user_metadata?.full_name) {
      return user.user_metadata.full_name;
    }
    return user?.email?.split('@')[0] || 'Usuario';
  };

  // Define a Task interface to avoid using 'any'
  interface Task {
    id: string;
    title: string;
    due_date?: string;
    status?: string;
    // Add more properties here if needed, with explicit types
  }

  // Filtrar próximas tareas (hoy y próximos 7 días)
  const today = new Date();
  const upcomingTasks = Array.isArray(allTasks)
    ? (allTasks as Task[])
        .filter((task: Task) => {
          if (!task.due_date) return false;
          let dueDate: Date;
          try {
            dueDate =
              typeof task.due_date === 'string'
                ? parseISO(task.due_date)
                : task.due_date;
            if (!(dueDate instanceof Date) || isNaN(dueDate.getTime()))
              return false;
          } catch {
            return false;
          }
          return isWithinInterval(dueDate, {
            start: today,
            end: addDays(today, 7),
          });
        })
        .sort((a: Task, b: Task) => {
          if (!a.due_date || !b.due_date) return 0;
          return (
            new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
          );
        })
        .slice(0, 5)
    : [];

  // State to handle navigation redirect animation (optional, e.g. for loading spinner)

  return (
    <>
      <aside
        className={`hidden md:flex flex-col h-screen bg-white border-r border-gray-200 transition-all duration-200 ${
          isExpanded ? 'w-64' : 'w-20'
        }`}>
        {/* Sidebar header */}
        <div className='flex items-center justify-between p-4 border-b border-gray-200'>
          {isExpanded ? (
            <div className='flex items-center space-x-3'>
              <Image
                src='/Mantenix/favicon.ico'
                alt='Mantenix'
                width={32}
                height={32}
                className='w-8 h-8 rounded-lg shadow-sm'
                priority
              />
              <h1 className='text-xl font-bold text-gray-900'>Mantenix</h1>
            </div>
          ) : (
            <div className='w-8 h-8 flex items-center justify-center mx-auto'>
              <Image
                src='/Mantenix/favicon.ico'
                alt='Mantenix'
                width={32}
                height={32}
                className='w-8 h-8 rounded-lg shadow-sm'
                priority
              />
            </div>
          )}

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className='p-1 rounded-md hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors'
            title={isExpanded ? 'Contraer sidebar' : 'Expandir sidebar'}>
            <svg
              className='w-5 h-5'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'>
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d={
                  isExpanded
                    ? 'M11 19l-7-7 7-7m8 14l-7-7 7-7'
                    : 'M13 5l7 7-7 7M5 5l7 7-7 7'
                }
              />
            </svg>
          </button>
        </div>

        {/* Navigation */}
        <nav className='flex-1 p-4 space-y-2'>
          {navigation.map((item) => (
            <button
              key={item.name}
              onClick={() => router.push(item.href)}
              className={`w-full text-left flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors
                ${
                  isActive(item.href)
                    ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                }
              `}>
              <span className='text-lg mr-3'>{item.icon}</span>
              {isExpanded && <span>{item.name}</span>}
            </button>
          ))}
          {/* Bloque de próximas tareas siempre visible, sin calendario visual */}
          {isExpanded && (
            <div className='mt-8'>
              <h3 className='text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide'>
                Próximas tareas
              </h3>
              {upcomingTasks.length === 0 ? (
                <div className='text-xs text-gray-400 px-2 py-1'>
                  Sin tareas próximas
                </div>
              ) : (
                <ul>
                  {upcomingTasks.map((task: Task) => (
                    <li
                      key={task.id}
                      className='flex items-center gap-2 p-2 rounded hover:bg-gray-100 transition'>
                      <span
                        className='inline-block w-2 h-2 rounded-full'
                        style={{
                          background:
                            task.status === 'Listo'
                              ? '#00c875'
                              : task.status === 'En Progreso'
                              ? '#579bfc'
                              : '#ffcb00',
                        }}></span>
                      <Link
                        href={`/dashboard/tasks/${task.id}`}
                        className='truncate text-xs font-medium hover:underline'
                        title={task.title}>
                        {task.title}
                      </Link>
                      <span className='ml-auto text-[10px] text-gray-400'>
                        {task.due_date
                          ? format(parseISO(task.due_date), 'dd/MM')
                          : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </nav>

        {/* User section */}
        <div className='p-4 border-t border-gray-200'>
          {isExpanded ? (
            <div className='flex items-center space-x-3'>
              <div className='w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center'>
                {user?.user_metadata?.avatar_url ? (
                  <Image
                    src={user.user_metadata.avatar_url}
                    alt='Avatar'
                    width={40}
                    height={40}
                    className='w-10 h-10 rounded-full'
                  />
                ) : (
                  <span className='text-white font-semibold text-sm'>
                    {getUserInitials(user?.email || '')}
                  </span>
                )}
              </div>
              <div className='flex-1 min-w-0'>
                <p className='text-sm font-medium text-gray-900 truncate'>
                  {getUserName()}
                </p>
                <p className='text-xs text-gray-500 truncate'>{user?.email}</p>
              </div>
              <button
                onClick={handleSignOut}
                className='p-1 rounded-md hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors'
                title='Cerrar sesión'>
                <svg
                  className='w-4 h-4'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'>
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1'
                  />
                </svg>
              </button>
            </div>
          ) : (
            <div className='flex flex-col items-center space-y-2'>
              <div className='w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center'>
                {user?.user_metadata?.avatar_url ? (
                  <Image
                    src={user.user_metadata.avatar_url}
                    alt='Avatar'
                    width={40}
                    height={40}
                    className='w-10 h-10 rounded-full'
                  />
                ) : (
                  <span className='text-white font-semibold text-sm'>
                    {getUserInitials(user?.email || '')}
                  </span>
                )}
              </div>
              <button
                onClick={handleSignOut}
                className='p-1 rounded-md hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors'
                title='Cerrar sesión'>
                <svg
                  className='w-4 h-4'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'>
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1'
                  />
                </svg>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile menu button */}
      <div className='md:hidden fixed top-4 left-4 z-50'>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className='p-2 rounded-md bg-white shadow-lg border border-gray-200 text-gray-700 hover:bg-gray-50'>
          <svg
            className='w-6 h-6'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'>
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M4 6h16M4 12h16M4 18h16'
            />
          </svg>
        </button>
      </div>

      {/* Mobile menu overlay */}
      {isMobileMenuOpen && (
        <div className='md:hidden fixed inset-0 z-40'>
          <div
            className='fixed inset-0 bg-black bg-opacity-50'
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className='fixed left-0 top-0 h-full w-64 bg-white shadow-xl'>
            {/* Mobile header */}
            <div className='flex items-center justify-between p-4 border-b border-gray-200'>
              <div className='flex items-center space-x-3'>
                <div className='w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center'>
                  <span className='text-white font-bold text-sm'>TM</span>
                </div>
                <h1 className='text-xl font-bold text-gray-900'>Mantenix</h1>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className='p-1 rounded-md hover:bg-gray-100 text-gray-500'>
                <svg
                  className='w-6 h-6'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'>
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M6 18L18 6M6 6l12 12'
                  />
                </svg>
              </button>
            </div>

            {/* Mobile navigation */}
            <nav className='p-4 space-y-2'>
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  prefetch={true}
                  className={`w-full flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors
                    ${
                      isActive(item.href)
                        ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    }
                  `}
                  style={{
                    outline: 'none',
                    border: 'none',
                    background: 'none',
                  }}>
                  <span className='text-lg mr-3'>{item.icon}</span>
                  {isExpanded && <span>{item.name}</span>}
                </Link>
              ))}
            </nav>
            <div className='p-4 border-t border-gray-200 mt-auto'>
              <div className='flex items-center space-x-3'>
                <div className='w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center'>
                  {user?.user_metadata?.avatar_url ? (
                    <Image
                      src={user.user_metadata.avatar_url}
                      alt='Avatar'
                      width={40}
                      height={40}
                      className='w-10 h-10 rounded-full'
                    />
                  ) : (
                    <span className='text-white font-semibold text-sm'>
                      {getUserInitials(user?.email || '')}
                    </span>
                  )}
                </div>
                <div className='flex-1 min-w-0'>
                  <p className='text-sm font-medium text-gray-900 truncate'>
                    {getUserName()}
                  </p>
                  <p className='text-xs text-gray-500 truncate'>
                    {user?.email}
                  </p>
                </div>
                <button
                  onClick={handleSignOut}
                  className='p-2 rounded-md hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors'
                  title='Cerrar sesión'>
                  <svg
                    className='w-4 h-4'
                    fill='none'
                    stroke='currentColor'
                    viewBox='0 0 24 24'>
                    <path
                      strokeLinecap='round'
                      strokeLinejoin='round'
                      strokeWidth={2}
                      d='M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1'
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
