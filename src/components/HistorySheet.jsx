import { useMemo, useState } from 'react';
import { Copy, Trash2 } from 'lucide-react';
import BottomSheet from './BottomSheet';
import { copyText, formatDay, vibrate } from '../lib/utils';
import { useToast } from './Toast';

/** Один рядок тексту для запису історії */
export function historyLine(entry) {
  const items = entry.items.map((i) => `${i.label}: ${i.count}`).join(', ');
  return `Дата: ${formatDay(entry.date)} — ${entry.title}: ${items}`;
}

/**
 * Історія збережень одного таску. Одна кнопка «Копіювати» копіює
 * всі записи (або лише вибраного дня).
 */
export default function HistorySheet({ open, onClose, history, onClear }) {
  const toast = useToast();
  const [day, setDay] = useState('all');

  const days = useMemo(() => [...new Set(history.map((h) => h.date))].sort().reverse(), [history]);
  const shown = useMemo(
    () => history.filter((h) => day === 'all' || h.date === day).sort((a, b) => b.savedAt - a.savedAt),
    [history, day],
  );
  const grouped = useMemo(() => {
    const map = new Map();
    shown.forEach((h) => map.set(h.date, [...(map.get(h.date) || []), h]));
    return [...map.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [shown]);

  const copyAll = async () => {
    if (!shown.length) return toast('Немає записів для копіювання', 'info');
    const text = [...shown].sort((a, b) => a.savedAt - b.savedAt).map(historyLine).join('\n');
    const ok = await copyText(text);
    vibrate(30);
    toast(ok ? `Скопійовано записів: ${shown.length}` : 'Не вдалося скопіювати', ok ? 'success' : 'error');
  };

  const clear = () => {
    if (!history.length) return;
    if (window.confirm('Видалити всю історію цього завдання?')) {
      onClear();
      setDay('all');
    }
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Історія"
      subtitle={`${history.length} збережень`}
      tall
      footer={
        <div className="flex gap-2">
          <button
            type="button"
            onClick={copyAll}
            className="flex h-13 flex-1 items-center justify-center gap-2 rounded-2xl bg-slate-900 font-semibold text-white active:scale-[0.98]"
          >
            <Copy size={19} />
            Копіювати {day === 'all' ? 'все' : formatDay(day)}
          </button>
          <button
            type="button"
            onClick={clear}
            className="grid size-13 place-items-center rounded-2xl bg-rose-50 text-rose-600 active:scale-95"
            aria-label="Очистити історію"
          >
            <Trash2 size={20} />
          </button>
        </div>
      }
    >
      {days.length > 1 && (
        <div className="no-scrollbar -mx-5 mb-3 flex gap-2 overflow-x-auto px-5">
          {['all', ...days].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDay(d)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold ${
                day === d ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {d === 'all' ? 'Усі дні' : formatDay(d)}
            </button>
          ))}
        </div>
      )}

      {!grouped.length && <p className="py-16 text-center text-slate-400">Поки що нічого не збережено</p>}

      <div className="space-y-5">
        {grouped.map(([date, entries]) => (
          <section key={date}>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">{formatDay(date)}</h3>
            <ul className="space-y-2">
              {entries.map((e) => (
                <li key={e.id} className="rounded-2xl bg-slate-50 p-3">
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-semibold text-slate-800">{e.title}</span>
                    <span className="text-slate-400">
                      {new Date(e.savedAt).toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {e.items.map((i) => (
                      <span key={i.label} className="rounded-lg bg-white px-2 py-1 text-sm text-slate-700 ring-1 ring-slate-200">
                        {i.label}: <b className="tabular-nums">{i.count}</b>
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </BottomSheet>
  );
}
