import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkBetaCode } from './beta.ts';
// Csak tesztkulcs (a valódi kulcspártól független, eldobott titkos kulccsal aláírva): ezek a kódok egyik appban sem érvényesek.
const PK = '9b3f0e6da6ec0540cff22cd34ae3cb748c997ce33f669391a8149c53e24931de';
const V = 'MSB1.eyJ1IjoiTUYtVEVTWlQiLCJhIjoibnlpbHZhbm9zIiwiaSI6MTc5ODIwMDAwMCwiZSI6MTgwMDc5MjAwMH0.0yjhE4gYtfRTKtVOdayWHqyFoo3MSDV9oS_q79RDS_Uq7nDFCiQoc5DAMQC7X-uOz37Gg0SLFRqXa9GEe9OYDw';
const AERO = 'MSB1.eyJ1IjoiTUYtVEVTWlQiLCJhIjoiYWVybyIsImkiOjE3OTgyMDAwMDAsImUiOjE4MDA3OTIwMDB9.xAFtxrupLYJgUb2tjisqdRmhp3E07bvtfLbTd6hWhowW_MpheQmg2D2p3p1ZrNqYesYFLPys-GdsVfjPZ_jeCg';
const I = 1798200000, E = I + 30 * 86400, now = I + 3600;
const check = (code: string, need: 'nyilvanos' | 'aero', nowSec: number, last = 0) => checkBetaCode(code, need, nowSec, last, PK);
const reason = async (code: string, need: 'nyilvanos' | 'aero', nowSec: number, last = 0) => { const r = await check(code, need, nowSec, last); return r.ok ? 'ok' : r.reason; };
test('a szerveren aláírt kód érvényes, tördelve is', async () => {
  assert.equal(await reason(V, 'nyilvanos', now), 'ok');
  assert.equal(await reason(` ${V.slice(0, 50)}\n${V.slice(50)} `, 'nyilvanos', now), 'ok');
  const r = await check(V, 'nyilvanos', now); assert.ok(r.ok && r.info.u === 'MF-TESZT' && r.info.e === E);
});
test('lejárat, hamisítás, hatókör, óra-visszaállítás, formátum', async () => {
  assert.equal(await reason(V, 'nyilvanos', E), 'expired');
  assert.equal(await reason(V, 'nyilvanos', E - 1), 'ok');
  const p = V.split('.'); const forged = [p[0], btoa(JSON.stringify({ u: 'X', a: 'aero', i: I, e: E + 9e7 })).replace(/=+$/, ''), p[2]].join('.');
  assert.equal(await reason(forged, 'aero', now), 'signature');
  assert.equal(await reason(V, 'aero', now), 'scope');
  assert.equal(await reason(AERO, 'aero', now), 'ok');
  assert.equal(await reason(AERO, 'nyilvanos', now), 'ok');
  assert.equal(await reason(V, 'nyilvanos', now, now + 5 * 86400), 'clock');
  assert.equal(await reason(V, 'nyilvanos', I - 2 * 86400), 'notyet');
  assert.equal(await reason('MK-123456', 'nyilvanos', now), 'format');
  assert.equal((await checkBetaCode(V, 'nyilvanos', now)).ok, false); // a tesztkód a valódi kulccsal érvénytelen
});
