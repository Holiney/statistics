# Статистика роботи — PWA

React + Vite + Tailwind CSS v4 + Google Apps Script → таблиця **«Den Bell»**.

| Таск | Куди пише | Як |
|---|---|---|
| Персонал (зони 220–520) + Авто | вкладка **Aantal**, рядок з датою | значення **перезаписуються** |
| Велосипеди (9 типів) | вкладка **Fietsen** (створюється сама), рядок з датою | значення **перезаписуються** |
| Канцелярія (12 кімнат × EK 1…EK 19) | вкладка **Economaatkast-2026**, тижневий блок × кімната × EK | значення **додаються** до клітинки |

Кожне надсилання також пишеться у вкладку **App log** (Date | Task | Zone | Type | Count | Sent at | ID).
Повторне надсилання з тим самим ID ігнорується — подвійного рахунку не буде.

## Запуск

```bash
npm install
npm run dev        # http://localhost:5173 (і з телефона в тій самій Wi‑Fi — адреса Network)
npm run build      # збірка в dist/
npm run preview
```

У PowerShell, якщо `npm` блокується: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` або запускайте в `cmd`.

## Публікація (щоб відкривати з телефона)

Папку `dist/` можна викласти на будь-який статичний хостинг (Firebase Hosting, GitHub Pages, Netlify).
Збірка з відносними шляхами, тож працює з будь-якої адреси. Потрібен HTTPS (для PWA та вібрації).
На телефоні: відкрити сайт → «Додати на головний екран».

## Google Apps Script

Код: `apps-script/Code.gs`. Уже розгорнуто як веб-додаток (проєкт «Work Statistics Webhook», доступ «Усі»).
URL і токен — у `src/config.js` (або `.env`: `VITE_WEBHOOK_URL`, `VITE_WEBHOOK_TOKEN`).

Після змін у скрипті: **Ввести в дію → Опція керування введенням у дію → ✏️ → Версія: Нова версія → Ввести в дію**
(URL лишається тим самим).

## Структура

```
src/
  App.jsx                шапка, дата, вкладки тасків
  config.js              URL веб-хука + токен
  data/constants.js      зони, типи велосипедів, кімнати, EK-позиції
  components/            BottomSheet, CounterSheet (велика «+»), HistorySheet, ActionBar, CountTile, Toast
  hooks/                 usePersistentState (localStorage), useTaskActions (Надіслати/Зберегти/Історія)
  lib/                   sendToSheet (з офлайн-чергою), utils (дати, вібрація, буфер обміну)
  tasks/                 PersonnelTask, BikesTask, PrintTask
apps-script/Code.gs      серверна частина
```
