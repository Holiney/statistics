import { WEBHOOK_URL, WEBHOOK_TOKEN } from '../config';
import { readJSON, writeJSON } from './utils';

const OUTBOX_KEY = 'ws:outbox';

/**
 * Надсилає payload у Google Apps Script.
 * Content-Type text/plain — щоб браузер не робив CORS preflight (Apps Script його не підтримує).
 * Повертає { ok, error?, written?, queued? }.
 */
export async function sendToSheet(payload) {
  if (!WEBHOOK_URL || WEBHOOK_URL.startsWith('__')) {
    return { ok: false, error: 'Не вказано URL Google Apps Script (src/config.js)' };
  }
  const body = JSON.stringify({ ...payload, token: WEBHOOK_TOKEN });
  let res;
  try {
    res = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body,
      redirect: 'follow',
    });
  } catch {
    queue(payload);
    return { ok: false, queued: true, error: 'Немає з’єднання — запис збережено і буде надіслано пізніше' };
  }
  if (!res.ok) return { ok: false, error: `Сервер відповів ${res.status}` };
  try {
    const json = await res.json();
    return json.ok ? { ok: true, written: json.written || [], duplicate: !!json.duplicate } : { ok: false, error: json.error || 'Невідома помилка' };
  } catch {
    return { ok: false, error: 'Неочікувана відповідь сервера (перевірте доступ «Усі» у розгортанні)' };
  }
}

function queue(payload) {
  const box = readJSON(OUTBOX_KEY, []);
  if (!box.some((p) => p.id === payload.id)) box.push(payload);
  writeJSON(OUTBOX_KEY, box);
}

export function outboxSize() {
  return readJSON(OUTBOX_KEY, []).length;
}

/** Повторно надсилає все, що не пішло через відсутність мережі. id робить повтор безпечним. */
export async function flushOutbox() {
  const box = readJSON(OUTBOX_KEY, []);
  if (!box.length) return { sent: 0, left: 0 };
  let left = [];
  let sent = 0;
  for (let i = 0; i < box.length; i++) {
    const r = await sendToSheet(box[i]);
    if (r.ok) sent++;
    else if (r.queued) {
      // мережа знову впала — лишаємо цей і всі наступні
      left = box.slice(i);
      break;
    }
    // інші помилки (напр. невірні дані) — відкидаємо, щоб не повторювати вічно
  }
  writeJSON(OUTBOX_KEY, left);
  return { sent, left: left.length };
}
