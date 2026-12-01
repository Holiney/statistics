import { useCallback, useState } from 'react';
import { Bike } from 'lucide-react';
import CountTile from '../components/CountTile';
import CounterSheet from '../components/CounterSheet';
import HistorySheet from '../components/HistorySheet';
import ActionBar from '../components/ActionBar';
import usePersistentState from '../hooks/usePersistentState';
import useTaskActions from '../hooks/useTaskActions';
import { BIKE_TYPES } from '../data/constants';

export default function BikesTask({ date }) {
  const [counts, setCounts] = usePersistentState('ws:bikes', {});
  const [open, setOpen] = useState(null);

  const getSnapshot = useCallback(() => {
    const items = BIKE_TYPES.filter((t) => counts[t] > 0).map((t) => ({
      label: t,
      count: counts[t],
      entry: { type: t, count: counts[t] },
    }));
    return { title: 'Велосипеди', items };
  }, [counts]);

  const actions = useTaskActions({ historyKey: 'ws:history:bikes', task: 'Task 2', date, getSnapshot });
  const total = BIKE_TYPES.reduce((s, t) => s + (counts[t] || 0), 0);

  return (
    <>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-bold text-slate-800">
          <Bike size={18} className="text-orange-500" /> Велосипедна парковка
        </h2>
        <span className="text-sm text-slate-400">разом {total}</span>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {BIKE_TYPES.map((t) => (
          <CountTile key={t} tone="orange" label={t} value={counts[t]} onClick={() => setOpen(t)} />
        ))}
      </div>

      {total > 0 && (
        <button
          type="button"
          onClick={() => window.confirm('Обнулити всі лічильники?') && setCounts({})}
          className="mx-auto mt-5 block text-sm font-medium text-slate-400 underline-offset-2 hover:underline"
        >
          Обнулити лічильники
        </button>
      )}

      <CounterSheet
        open={open !== null}
        onClose={() => setOpen(null)}
        title={open ?? ''}
        subtitle="Кількість велосипедів"
        accent="orange"
        value={open ? counts[open] || 0 : 0}
        onChange={(v) => setCounts((c) => ({ ...c, [open]: v }))}
      />

      <HistorySheet open={actions.historyOpen} onClose={actions.closeHistory} history={actions.history} onClear={actions.clearHistory} />

      <ActionBar
        accent="orange"
        total={getSnapshot().items.length}
        onSend={actions.send}
        onSave={actions.save}
        onHistory={actions.openHistory}
        sending={actions.sending}
      />
    </>
  );
}
