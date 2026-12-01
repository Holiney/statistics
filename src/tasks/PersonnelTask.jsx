import { useCallback, useState } from 'react';
import { Car, Users } from 'lucide-react';
import CountTile from '../components/CountTile';
import CounterSheet from '../components/CounterSheet';
import HistorySheet from '../components/HistorySheet';
import ActionBar from '../components/ActionBar';
import usePersistentState from '../hooks/usePersistentState';
import useTaskActions from '../hooks/useTaskActions';
import { PERSONNEL_ZONES } from '../data/constants';

const CARS = '__cars__';

export default function PersonnelTask({ date }) {
  const [counts, setCounts] = usePersistentState('ws:personnel', {});
  const [open, setOpen] = useState(null);

  const set = (key, v) => setCounts((c) => ({ ...c, [key]: v }));

  const getSnapshot = useCallback(() => {
    const items = PERSONNEL_ZONES.filter((z) => counts[z] > 0).map((z) => ({
      label: z,
      count: counts[z],
      entry: { zone: `Zone ${z}`, type: 'Personnel', count: counts[z] },
    }));
    if (counts[CARS] > 0) items.push({ label: 'Авто', count: counts[CARS], entry: { zone: 'Parking', type: 'Cars', count: counts[CARS] } });
    return { title: 'Персонал', items };
  }, [counts]);

  const actions = useTaskActions({ historyKey: 'ws:history:personnel', task: 'Task 1', date, getSnapshot });
  const people = PERSONNEL_ZONES.reduce((s, z) => s + (counts[z] || 0), 0);

  return (
    <>
      <section>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-bold text-slate-800">
            <Users size={18} className="text-blue-600" /> Працівники по зонах
          </h2>
          <span className="text-sm text-slate-400">разом {people}</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {PERSONNEL_ZONES.map((z) => (
            <CountTile key={z} label={`Zone ${z}`} value={counts[z]} onClick={() => setOpen(z)} />
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="mb-2 flex items-center gap-2 font-bold text-slate-800">
          <Car size={18} className="text-emerald-600" /> Автомобілі
        </h2>
        <div className="grid grid-cols-2">
          <CountTile wide tone="emerald" label="Загальна парковка" hint="Не по зонах" value={counts[CARS]} onClick={() => setOpen(CARS)} />
        </div>
      </section>

      {people + (counts[CARS] || 0) > 0 && (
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
        title={open === CARS ? 'Автомобілі' : `Zone ${open ?? ''}`}
        subtitle={open === CARS ? 'Загальна парковка' : 'Кількість працівників'}
        accent={open === CARS ? 'emerald' : 'blue'}
        value={open ? counts[open] || 0 : 0}
        onChange={(v) => set(open, v)}
      />

      <HistorySheet open={actions.historyOpen} onClose={actions.closeHistory} history={actions.history} onClear={actions.clearHistory} />

      <ActionBar
        accent="blue"
        total={getSnapshot().items.length}
        onSend={actions.send}
        onSave={actions.save}
        onHistory={actions.openHistory}
        sending={actions.sending}
      />
    </>
  );
}
