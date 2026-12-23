import { convert, track } from './analytics.js';

// Angaben aus dem Formular (src/lead.js). Ohne sie bleibt der allgemeine Text aus danke.html stehen.
let info = null;
try { info = JSON.parse(sessionStorage.getItem('danke')); } catch { /* kein Speicher verfügbar */ }

if (info) {
  document.querySelector('#danke-title').textContent = info.title;
  document.querySelector('#danke-text').textContent = info.text;
  const list = document.querySelector('#danke-details');
  for (const d of info.details ?? []) list.append(Object.assign(document.createElement('li'), { textContent: d }));
  list.hidden = !list.children.length;

  // Jede Anfrage nur einmal zählen, auch wenn die Seite neu geladen wird
  if (!info.counted) {
    track('generate_lead', { form_type: info.type });
    // transaction_id: Google zählt dieselbe Anfrage nie doppelt
    convert('lead', { transaction_id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}` });
    sessionStorage.setItem('danke', JSON.stringify({ ...info, counted: true }));
  }
}
