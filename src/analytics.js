import { CONVERSIONS, GOOGLE_TAG_ID } from './config.js';

// Google Tag – wird erst nach Einwilligung geladen (§ 25 TDDDG). Ohne GOOGLE_TAG_ID passiert hier nichts.
// Ereignisse: page_view (automatisch, auch /danke), generate_lead, whatsapp_click, phone_click
const KEY = 'google-tag-consent';
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const save = (v) => { try { localStorage.setItem(KEY, v); } catch { /* Auswahl gilt dann nur für diese Seite */ } };

let state = read(); // 'granted' | 'denied' | null (noch nicht entschieden)
let loaded = false;
const pending = []; // Ereignisse vor der Entscheidung – bei Ablehnung verworfen

function gtag() { window.dataLayer.push(arguments); }

function load() {
  if (loaded) return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  // Google Ads braucht im EWR die ausdrücklichen Einwilligungssignale; geladen wird ohnehin nur nach „Akzeptieren"
  gtag('consent', 'default', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' });
  gtag('js', new Date());
  const isContainer = GOOGLE_TAG_ID.startsWith('GTM-');
  if (!isContainer) gtag('config', GOOGLE_TAG_ID); // im GTM-Container ist das Ziel schon eingerichtet
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/${isContainer ? 'gtm.js' : 'gtag/js'}?id=${encodeURIComponent(GOOGLE_TAG_ID)}`;
  document.head.append(script);
  pending.splice(0).forEach(([name, params]) => gtag('event', name, params));
}

/** Google-Ads-Conversion senden, falls dafür ein send_to hinterlegt ist */
export function convert(kind, params = {}) {
  if (CONVERSIONS[kind]) track('conversion', { send_to: CONVERSIONS[kind], ...params });
}

export function track(name, params = {}) {
  if (!GOOGLE_TAG_ID || state === 'denied') return;
  if (loaded) gtag('event', name, params);
  else pending.push([name, params]);
}

function decide(value) {
  state = value;
  save(value);
  document.querySelector('#consent')?.remove();
  if (value === 'granted') { load(); return; }
  pending.length = 0;
  if (!loaded) return;
  // Widerruf: Google-Cookies löschen und Seite ohne Google Tag neu laden
  const domain = location.hostname.replace(/^www\./, '');
  document.cookie.split('; ').map((c) => c.split('=')[0]).filter((n) => /^_(ga|gcl)/.test(n)).forEach((n) => {
    document.cookie = `${n}=; Max-Age=0; path=/`;
    document.cookie = `${n}=; Max-Age=0; path=/; domain=.${domain}`;
  });
  location.reload();
}

function askConsent() {
  if (document.querySelector('#consent')) return;
  const box = document.createElement('section');
  box.id = 'consent';
  box.setAttribute('aria-label', 'Cookie-Einstellungen');
  box.className = 'fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-lg border border-line bg-white p-5 shadow-[0_24px_60px_-20px_rgb(15_23_42/0.45)]';
  box.innerHTML = `
    <p class="font-semibold">Dürfen wir Cookies verwenden?</p>
    <p class="mt-1 text-sm leading-relaxed text-navy-700">Mit Google messen wir, wie unsere Website und Werbung genutzt werden. Das ist freiwillig und jederzeit widerrufbar. Mehr in der <a href="/datenschutz.html" class="underline">Datenschutzerklärung</a>.</p>
    <div class="mt-4 grid grid-cols-2 gap-3">
      <button type="button" data-choice="denied" class="btn-outline">Ablehnen</button>
      <button type="button" data-choice="granted" class="btn-outline">Akzeptieren</button>
    </div>`;
  box.querySelectorAll('[data-choice]').forEach((b) => b.addEventListener('click', () => decide(b.dataset.choice)));
  document.body.append(box);
}

if (GOOGLE_TAG_ID) {
  document.querySelectorAll('[data-tracking-only]').forEach((el) => { el.hidden = false; });
  document.querySelectorAll('[data-consent-open]').forEach((el) => el.addEventListener('click', askConsent));
  // Alle Links auf der Seite, auch später eingefügte
  document.addEventListener('click', (e) => {
    const href = e.target.closest?.('a[href]')?.getAttribute('href') ?? '';
    if (href.startsWith('https://wa.me/')) { track('whatsapp_click'); convert('whatsapp'); }
    else if (href.startsWith('tel:')) { track('phone_click'); convert('phone', { value: 1.0, currency: 'EUR' }); }
  });
  if (state === 'granted') load();
  else if (state !== 'denied') askConsent();
}
