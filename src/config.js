// Zentrale Firmendaten – vor dem Go-Live mit echten Daten ersetzen.
// Die gleichen Werte stehen im Schema.org-Block in index.html.
export const COMPANY = {
  name: 'Einfach Umzüge',
  phone: '+49 15568 716603',
  whatsapp: '4915568716603',         // ohne + und Leerzeichen
  email: 'anfrage@einfach-umzuege.de', // für Kunden und Anfragen (Impressum: kontakt@)
};

// Google-Apps-Script-URL (endet auf /exec) – Anfragen landen in Google Sheets + E-Mail.
// Einrichtung: google-apps-script/ANLEITUNG.md
// Leer lassen → Anfrage wird als vorausgefüllte WhatsApp-Nachricht geöffnet.
export const FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbzJtClQCrL1ivkO470ue-UTHxeTj2Hp1nJ3Dr9xPwF9OXWBLRbf-ZsSzOS4QZHsmWh_Jw/exec';

// true = Hinweis „Gemäß § 19 UStG ohne Umsatzsteuer" bei den Preisen anzeigen.
// Nur einschalten, wenn die Kleinunternehmerregelung wirklich gilt (gleicher Schalter in google-apps-script/Code.gs).
export const KLEINUNTERNEHMER = true;

// Google Tag: GTM-… (Container, enthält Google Ads AW-18611195399), AW-… oder G-…. Leer = kein Tracking und kein Cookie-Hinweis.
// Geladen wird es erst nach Einwilligung des Besuchers (src/analytics.js).
export const GOOGLE_TAG_ID = 'GTM-N6R49238';

// Frühester buchbarer Umzugstermin (Eröffnung). Liegt das Datum in der Vergangenheit, gilt automatisch „ab heute".
export const FIRST_DATE = '2027-01-02';

// Google-Ads-Conversions (send_to aus dem Ereignis-Snippet in Google Ads). Leer = wird nicht gesendet.
export const CONVERSIONS = {
  lead: 'AW-18611195399/3HCcCPyQmtMdEIecwapF', // abgeschickte Anfrage (Danke-Seite)
  whatsapp: 'AW-18611195399/zIpTCIX8mdMdEIecwapF', // Klick auf einen WhatsApp-Link
  phone: 'AW-18611195399/oxwvCIj8mdMdEIecwapF', // Klick auf die Telefonnummer
};

// Firmensitz: Startpunkt der Anfahrt
export const BASE = { name: 'Raunheim', lat: 50.0097, lon: 8.4536 };

// Preislogik des Rechners (alle Werte in Euro, Richtwerte).
export const PRICING = {
  base: 249,              // Grundpauschale (LKW, Team-Einsatz)
  perSqm: 6.9,            // Transport & Tragen je m² Wohnfläche
  includedKm: 15,         // im Grundpreis enthaltene Strecke
  perKm: 1.8,             // je weiterem Kilometer
  includedApproachKm: 25, // Anfahrt ab Firmensitz bis hier kostenlos (Rhein-Main)
  approachPerKm: 1.5,     // je weiterem Anfahrts-Kilometer
  roadFactor: 1.25,       // Luftlinie → geschätzte Straßen-Kilometer
  floorNoLift: 0.05,      // +5 % je Etage ohne Aufzug (je Adresse)
  floorWithLift: 0.01,    // +1 % je Etage mit Aufzug
  packingPerSqm: 3.5,     // Verpackungsservice inkl. Material
  assemblyPerSqm: 2.4,    // Möbel De-/Montage
  parkingZone: 129,       // Halteverbotszone je Adresse
  disposal: 149,          // Entrümpelung / Entsorgung (Pauschale)
  kitchenPerM: 190,       // Küche ab- & aufbauen je laufendem Meter (Markt: Abbau 80–150 + Aufbau 150–300 €/m)
  kitchenMin: 450,        // Mindestpreis Küche (auch kleine Küchen ≈ halber Arbeitstag)
  // Möblierung: Faktor auf alles, was vom Umzugsgut-Volumen abhängt (Tragen, Etagen, Verpackung, Montage)
  fill: { wenig: 0.8, normal: 1, voll: 1.25 },
  // Besondere Gegenstände (Zuschläge innerhalb eines Umzugs)
  piano: 250,             // Klavier/Pianino (Markt: 120–400 € innerorts, mehr bei Etagen)
  washer: 39,             // Waschmaschine sichern & tragen
  bigWardrobe: 89,        // Schrank über 2 m (Zerlegen/Tragen)
  cellar: 129,            // Keller oder Dachboden zusätzlich
  minimum: 299,
};
