import { useEffect, useState } from 'react';
import { Bike, CalendarDays, Printer, Users } from 'lucide-react';
import { ToastProvider, useToast } from './components/Toast';
import PersonnelTask from './tasks/PersonnelTask';
import BikesTask from './tasks/BikesTask';
import PrintTask from './tasks/PrintTask';
import usePersistentState from './hooks/usePersistentState';
import { flushOutbox, outboxSize } from './lib/sendToSheet';
import { todayISO } from './lib/utils';

const TABS = [
  { id: 'personnel', label: 'Персонал', Icon: Users, on: 'bg-blue-600 text-white shadow-blue-200' },
  { id: 'bikes', label: 'Велосипеди', Icon: Bike, on: 'bg-orange-500 text-white shadow-orange-200' },
  { id: 'print', label: 'Канцелярія', Icon: Printer, on: 'bg-violet-600 text-white shadow-violet-200' },
];

function Shell() {
  const toast = useToast();
  const [tab, setTab] = usePersistentState('ws:tab', 'personnel');
  const [date, setDate] = useState(todayISO);
  const isToday = date === todayISO();

  // Надсилаємо те, що не пішло офлайн, при старті та коли з'являється мережа
  useEffect(() => {
    const flush = async () => {
      if (!outboxSize()) return;
      const r = await flushOutbox();
      if (r.sent) toast(`Надіслано відкладених записів: ${r.sent}`);
    };
    flush();
    window.addEventListener('online', flush);
    return () => window.removeEventListener('online', flush);
  }, [toast]);

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto max-w-xl px-4 pt-3 pb-3">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h1 className="text-lg font-extrabold tracking-tight">Статистика</h1>
            <label className="relative flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700">
              <CalendarDays size={16} />
              <span className={isToday ? '' : 'text-rose-600'}>
                {isToday ? 'Сьогодні' : date.split('-').reverse().join('.')}
              </span>
              <input
                type="date"
                value={date}
                onChange={(e) => e.target.value && setDate(e.target.value)}
                className="absolute inset-0 cursor-pointer opacity-0"
                aria-label="Дата запису"
              />
            </label>
          </div>
          <nav className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-100 p-1" aria-label="Завдання">
            {TABS.map(({ id, label, Icon, on }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                aria-current={tab === id}
                className={`flex h-11 items-center justify-center gap-1.5 rounded-xl text-sm font-semibold transition ${
                  tab === id ? `${on} shadow-md` : 'text-slate-500 active:bg-slate-200'
                }`}
              >
                <Icon size={17} />
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-xl px-4 pt-4 pb-32">
        {tab === 'personnel' && <PersonnelTask date={date} />}
        {tab === 'bikes' && <BikesTask date={date} />}
        {tab === 'print' && <PrintTask date={date} />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <Shell />
    </ToastProvider>
  );
}
