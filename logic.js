// Logica pura (niente DOM): usata dall'app e dai test in node.

export const CATEGORIE = {
  documenti: '🪪 Documenti',
  auto: '🚗 Auto',
  casa: '🏠 Casa e bollette',
  salute: '💊 Salute',
  abbonamenti: '🔁 Abbonamenti',
  garanzie: '🧾 Garanzie',
  cibo: '🥫 Cibo',
  altro: '📌 Altro',
};

export const RIPETIZIONI = { '': 'Una volta', mensile: 'Ogni mese', trimestrale: 'Ogni 3 mesi', semestrale: 'Ogni 6 mesi', annuale: 'Ogni anno', biennale: 'Ogni 2 anni', decennale: 'Ogni 10 anni' };
const MESI = { mensile: 1, trimestrale: 3, semestrale: 6, annuale: 12, biennale: 24, decennale: 120 };

// Date come stringhe 'YYYY-MM-DD' interpretate in ora locale, così niente sfasamenti di fuso.
export function parseDate(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function fmtISO(date) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

export function daysLeft(dateStr, today = new Date()) {
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((parseDate(dateStr) - t) / 86400000);
}

export function status(item, today = new Date()) {
  const d = daysLeft(item.date, today);
  if (d < 0) return 'scaduto';
  if (d <= (item.remind ?? 7)) return 'urgente';
  if (d <= 30) return 'presto';
  return 'ok';
}

// Prossima scadenza di un elemento ricorrente; il giorno viene limitato a fine mese (31 gen + 1 mese = 28/29 feb).
export function nextDate(dateStr, repeat) {
  const months = MESI[repeat];
  if (!months) return dateStr;
  const d = parseDate(dateStr);
  const target = new Date(d.getFullYear(), d.getMonth() + months, 1);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(d.getDate(), last));
  return fmtISO(target);
}

const esc = (s) => String(s).replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n');

// File .ics con un evento per scadenza e un promemoria N giorni prima: le notifiche le dà il calendario del telefono.
export function toICS(items, now = new Date()) {
  const stamp = now.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const ev = items.map((it) => {
    const end = new Date(parseDate(it.date));
    end.setDate(end.getDate() + 1);
    return [
      'BEGIN:VEVENT',
      `UID:${it.id}@scadenze`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${it.date.replace(/-/g, '')}`,
      `DTEND;VALUE=DATE:${fmtISO(end).replace(/-/g, '')}`,
      `SUMMARY:${esc('Scade: ' + it.name)}`,
      it.notes ? `DESCRIPTION:${esc(it.notes)}` : null,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${esc(it.name + ' scade tra ' + (it.remind ?? 7) + ' giorni')}`,
      `TRIGGER:-P${it.remind ?? 7}D`,
      'END:VALARM',
      'END:VEVENT',
    ].filter(Boolean).join('\r\n');
  });
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Scadenze//IT', 'CALSCALE:GREGORIAN', ...ev, 'END:VCALENDAR'].join('\r\n') + '\r\n';
}

// Validazione all'import di un backup: è un file esterno, quindi non ci si fida.
export function sanitize(list) {
  if (!Array.isArray(list)) throw new Error('Il file non contiene una lista di scadenze');
  return list
    .filter((x) => x && typeof x.name === 'string' && x.name.trim() && /^\d{4}-\d{2}-\d{2}$/.test(x.date))
    .map((x) => ({
      id: typeof x.id === 'string' && x.id ? x.id.slice(0, 64) : crypto.randomUUID(),
      name: x.name.trim().slice(0, 120),
      date: x.date,
      cat: Object.hasOwn(CATEGORIE, x.cat) ? x.cat : 'altro',
      remind: Number.isFinite(+x.remind) ? Math.max(0, Math.min(365, Math.round(+x.remind))) : 7,
      repeat: Object.hasOwn(MESI, x.repeat) ? x.repeat : '',
      notes: typeof x.notes === 'string' ? x.notes.slice(0, 1000) : '',
    }));
}
