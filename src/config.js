// URL веб-додатку Google Apps Script (Розгорнути → Керування розгортаннями → URL веб-додатку).
// Можна перевизначити у файлі .env:  VITE_WEBHOOK_URL=https://script.google.com/macros/s/.../exec
export const WEBHOOK_URL = import.meta.env.VITE_WEBHOOK_URL || 'https://script.google.com/macros/s/AKfycbx2uUOcvCqVlEpZXCdXAHvchDW9kKK3w5l-sACbJ0iB0iaWOu1kVyBjo5Vi5G-ftEjp9Q/exec';

// Має збігатися з TOKEN у apps-script/Code.gs
export const WEBHOOK_TOKEN = import.meta.env.VITE_WEBHOOK_TOKEN || 'ws-denbell-7c41e9';
