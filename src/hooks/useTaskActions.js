import { useCallback, useState } from 'react';
import usePersistentState from './usePersistentState';
import { useToast } from '../components/Toast';
import { sendToSheet } from '../lib/sendToSheet';
import { stampFor, uid, vibrate } from '../lib/utils';

/**
 * Спільна логіка «Надіслати / Зберегти / Історія» для всіх тасків.
 * getSnapshot() → { title, zone?, items: [{ label, count, entry }] } з ненульовими значеннями.
 */
export default function useTaskActions({ historyKey, task, date, getSnapshot, onSent }) {
  const toast = useToast();
  const [history, setHistory] = usePersistentState(historyKey, []);
  const [sending, setSending] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const save = useCallback(() => {
    const snap = getSnapshot();
    if (!snap.items.length) return toast('Немає значень для збереження', 'info');
    setHistory((h) => [
      ...h,
      {
        id: uid(),
        date,
        savedAt: Date.now(),
        title: snap.title,
        items: snap.items.map(({ label, count }) => ({ label, count })),
      },
    ]);
    vibrate(40);
    toast('Збережено в історію');
  }, [getSnapshot, setHistory, date, toast]);

  const send = useCallback(async () => {
    const snap = getSnapshot();
    if (!snap.items.length) return toast('Немає значень для надсилання', 'info');
    const payload = {
      id: uid(),
      task,
      date: stampFor(date),
      ...(snap.zone ? { zone: snap.zone } : {}),
      entries: snap.items.map((i) => i.entry),
    };
    setSending(true);
    const res = await sendToSheet(payload);
    setSending(false);
    if (res.ok) {
      vibrate([40, 60, 40]);
      toast(res.duplicate ? 'Ці дані вже були надіслані' : 'Успішно надіслано в таблицю');
      onSent?.();
    } else {
      vibrate([120, 60, 120]);
      toast(res.error || 'Помилка надсилання', res.queued ? 'info' : 'error', 4500);
    }
  }, [getSnapshot, task, date, toast, onSent]);

  return {
    history,
    clearHistory: () => setHistory([]),
    sending,
    send,
    save,
    historyOpen,
    openHistory: () => setHistoryOpen(true),
    closeHistory: () => setHistoryOpen(false),
  };
}
