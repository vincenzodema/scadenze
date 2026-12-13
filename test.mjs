// Test della logica: `node test.mjs`. Nessuna dipendenza.
import assert from 'node:assert/strict';
import { daysLeft, status, nextDate, toICS, sanitize } from './logic.js';

const oggi = new Date(2026, 11, 13); // 13 dic 2026

assert.equal(daysLeft('2026-12-13', oggi), 0);
assert.equal(daysLeft('2026-12-20', oggi), 7);
assert.equal(daysLeft('2026-12-10', oggi), -3);
assert.equal(daysLeft('2027-03-28', new Date(2027, 2, 27, 23, 30)), 1); // cambio ora legale

assert.equal(status({ date: '2026-12-10' }, oggi), 'scaduto');
assert.equal(status({ date: '2026-12-18', remind: 7 }, oggi), 'urgente');
assert.equal(status({ date: '2027-01-05', remind: 7 }, oggi), 'presto');
assert.equal(status({ date: '2027-01-05', remind: 30 }, oggi), 'urgente');
assert.equal(status({ date: '2027-06-01' }, oggi), 'ok');

assert.equal(nextDate('2026-01-31', 'mensile'), '2026-02-28');
assert.equal(nextDate('2028-01-31', 'mensile'), '2028-02-29');
assert.equal(nextDate('2026-12-15', 'annuale'), '2027-12-15');
assert.equal(nextDate('2026-11-30', 'trimestrale'), '2027-02-28');
assert.equal(nextDate('2026-05-05', ''), '2026-05-05');

const ics = toICS([{ id: 'a1', name: 'Bollo, auto; Panda', date: '2026-12-31', remind: 10, notes: 'riga1\nriga2' }], oggi);
assert.match(ics, /DTSTART;VALUE=DATE:20261231/);
assert.match(ics, /DTEND;VALUE=DATE:20270101/);
assert.match(ics, /SUMMARY:Scade: Bollo\\, auto\\; Panda/);
assert.match(ics, /TRIGGER:-P10D/);
assert.match(ics, /DESCRIPTION:riga1\\nriga2/);
assert.ok(ics.endsWith('END:VCALENDAR\r\n'));

const pulito = sanitize([
  { id: 'x', name: ' Passaporto ', date: '2030-01-01', cat: 'documenti', remind: '60', repeat: 'decennale' },
  { name: 'data rotta', date: '01/01/2030' },
  { name: '', date: '2030-01-01' },
  { name: 'cat strana', date: '2030-01-01', cat: '__proto__', remind: 9999, repeat: 'boh' },
  null,
]);
assert.equal(pulito.length, 2);
assert.deepEqual(pulito[0], { id: 'x', name: 'Passaporto', date: '2030-01-01', cat: 'documenti', remind: 60, repeat: 'decennale', notes: '' });
assert.equal(pulito[1].cat, 'altro');
assert.equal(pulito[1].remind, 365);
assert.equal(pulito[1].repeat, '');
assert.throws(() => sanitize({}));

console.log('✓ tutti i test passano');
