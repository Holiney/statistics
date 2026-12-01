import { useCallback, useEffect, useRef } from 'react';
import HistorySheet from '../components/HistorySheet';
import ActionBar from '../components/ActionBar';
import usePersistentState from '../hooks/usePersistentState';
import useTaskActions from '../hooks/useTaskActions';
import { MAX_PRINT_COUNT, PRINT_ITEMS, PRINT_ROOMS } from '../data/constants';
import { vibrate } from '../lib/utils';

const NUMBERS = Array.from({ length: MAX_PRINT_COUNT + 1 }, (_, i) => i);

/** Рядок 0…20 в одну лінію з горизонтальним прокручуванням; вибране число підсвічене */
function NumberStrip({ value, onChange }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current?.querySelector('[data-on="true"]');
    if (el && value > 4) el.scrollIntoView({ block: 'nearest', inline: 'center' });
    // лише при монтуванні — щоб не смикати під час вибору
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div ref={ref} className="no-scrollbar flex gap-1.5 overflow-x-auto p-1 pr-2">
      {NUMBERS.map((n) => {
        const on = n === value;
        return (
          <button
            key={n}
            type="button"
            data-on={on}
            onClick={() => {
              vibrate(20);
              onChange(n);
            }}
            className={`grid size-10 shrink-0 place-items-center rounded-xl text-sm font-bold tabular-nums transition active:scale-90 ${
              on && n > 0
                ? 'bg-violet-600 text-white shadow-md shadow-violet-200'
                : on
                  ? 'bg-white text-slate-500 ring-2 ring-slate-300'
                  : 'bg-slate-100 text-slate-700'
            }`}
          >
            {n}
          </button>
        );
      })}
    </div>
  );
}

export default function PrintTask({ date }) {
  const [room, setRoom] = usePersistentState('ws:print:room', PRINT_ROOMS[3]);
  const [data, setData] = usePersistentState('ws:print', {});
  const counts = data[room] || {};

  const setItem = (item, n) => setData((d) => ({ ...d, [room]: { ...(d[room] || {}), [item]: n } }));

  const getSnapshot = useCallback(() => {
    const items = PRINT_ITEMS.filter((i) => counts[i] > 0).map((i) => ({
      label: i,
      count: counts[i],
      entry: { type: i, count: counts[i] },
    }));
    return { title: `Канцелярія ${room}`, zone: room, items };
  }, [counts, room]);

  // У таблиці кількість ДОДАЄТЬСЯ до тижня, тож після успішного надсилання кімнату обнуляємо
  const onSent = useCallback(() => setData((d) => ({ ...d, [room]: {} })), [room, setData]);

  const actions = useTaskActions({ historyKey: 'ws:history:print', task: 'Task 3', date, getSnapshot, onSent });
  const roomTotal = (r) => Object.values(data[r] || {}).reduce((s, n) => s + (n || 0), 0);

  return (
    <>
      <div className="sticky top-[calc(env(safe-area-inset-top)+7.5rem)] z-20 -mx-4 bg-slate-50/95 px-4 pt-1 pb-2 backdrop-blur">
        <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-slate-400">Кімната</p>
        <div className="grid grid-cols-6 gap-1.5">
          {PRINT_ROOMS.map((r) => {
            const on = r === room;
            const filled = roomTotal(r) > 0;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setRoom(r)}
                className={`relative h-11 rounded-xl text-sm font-bold tabular-nums transition active:scale-95 ${
                  on ? 'bg-violet-600 text-white shadow-md shadow-violet-200' : 'bg-white text-slate-700 ring-1 ring-slate-200'
                }`}
              >
                {r}
                {filled && !on && <span className="absolute top-1 right-1 size-2 rounded-full bg-violet-500" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-2 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-3 py-2 text-xs font-bold uppercase tracking-wide text-slate-400">
          <span>Предмет</span>
          <span>Додано в кімнату {room}</span>
        </div>
        <ul className="divide-y divide-slate-100">
          {PRINT_ITEMS.map((item) => (
            <li key={`${room}-${item}`} className="flex items-center gap-2 pl-3">
              <span className={`w-16 shrink-0 text-sm font-bold ${counts[item] > 0 ? 'text-violet-700' : 'text-slate-700'}`}>{item}</span>
              <div className="min-w-0 flex-1">
                <NumberStrip value={counts[item] || 0} onChange={(n) => setItem(item, n)} />
              </div>
            </li>
          ))}
        </ul>
      </div>

      <HistorySheet open={actions.historyOpen} onClose={actions.closeHistory} history={actions.history} onClear={actions.clearHistory} />

      <ActionBar
        accent="violet"
        total={getSnapshot().items.length}
        onSend={() => {
          if (window.confirm(`Додати ці кількості в таблицю для кімнати ${room}?`)) actions.send();
        }}
        onSave={actions.save}
        onHistory={actions.openHistory}
        sending={actions.sending}
      />
    </>
  );
}
