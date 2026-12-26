// Moisend fejlesztői béta: személyre szóló, 30 napos, aláírt béta-kód ellenőrzése, internet nélkül.
// A kódot a moisend.eu ügyfélfiókja adja ki (regisztracio/beta.php). Forma: MSB1.<adat>.<aláírás> (base64url),
// az aláírás Ed25519; itt csak a nyilvános kulcs van, a titkos a szerveren.
import { verifyAsync } from '@noble/ed25519';

export const BETA_PUBKEY_HEX = 'ad88929e0932dbcab5baddb9ca3dae18bba5e89a39ca4e874164c1442aee502c';
export const BETA_SIGNUP_URL = 'https://moisend.eu/fiok/';
export type BetaScope = 'nyilvanos' | 'aero';
export interface BetaInfo { u: string; a: BetaScope; i: number; e: number }
export type BetaResult =
  | { ok: true; info: BetaInfo }
  | { ok: false; reason: 'format' | 'signature' | 'scope' | 'expired' | 'notyet' | 'clock'; info?: BetaInfo };

const KEY_CODE = 'moisend-beta-kod';
const KEY_SEEN = 'moisend-beta-utolso';
const DAY = 86400;

function b64u(s: string): Uint8Array {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4));
  return Uint8Array.from(b, c => c.charCodeAt(0));
}
const hex = (h: string) => Uint8Array.from(h.match(/../g)!.map(x => parseInt(x, 16)));

/** Tiszta ellenőrzés. need: 'aero' csak AERO-meghívóval nyílik; a nyilvános appokat mindkét kód nyitja.
 *  nowSec: unix idő; lastSeenSec: a legutóbb látott idő (az óra visszaállítása ellen). */
export async function checkBetaCode(code: string, need: BetaScope, nowSec: number, lastSeenSec = 0, pubHex = BETA_PUBKEY_HEX): Promise<BetaResult> {
  const p = code.trim().replace(/\s+/g, '').split('.');
  if (p.length !== 3 || p[0] !== 'MSB1') return { ok: false, reason: 'format' };
  let info: BetaInfo;
  try {
    const okSig = await verifyAsync(b64u(p[2]), new TextEncoder().encode(`${p[0]}.${p[1]}`), hex(pubHex));
    if (!okSig) return { ok: false, reason: 'signature' };
    info = JSON.parse(new TextDecoder().decode(b64u(p[1])));
  } catch { return { ok: false, reason: 'format' }; }
  if (typeof info.e !== 'number' || typeof info.i !== 'number' || (info.a !== 'nyilvanos' && info.a !== 'aero')) return { ok: false, reason: 'format' };
  if (need === 'aero' && info.a !== 'aero') return { ok: false, reason: 'scope', info };
  if (lastSeenSec && nowSec < lastSeenSec - DAY) return { ok: false, reason: 'clock', info };
  if (nowSec < info.i - DAY) return { ok: false, reason: 'notyet', info };
  if (nowSec >= info.e) return { ok: false, reason: 'expired', info };
  return { ok: true, info };
}

const MSG: Record<Exclude<BetaResult, { ok: true }>['reason'], string> = {
  format: 'Ez nem béta-kód. Másold be pontosan, ahogy az ügyfélfiókodban látod.',
  signature: 'Ez a béta-kód nem érvényes.',
  scope: 'Ez a kód ehhez az apphoz nem jogosít: ez meghívásos béta.',
  expired: 'A 30 napos fejlesztői béta lejárt. Köszönjük, hogy kipróbáltad!',
  notyet: 'A gép órája nem stimmel: állítsd be a pontos dátumot.',
  clock: 'A gép órája visszaállítva: állítsd be a pontos dátumot.',
};
const fmt = (s: number) => new Date(s * 1000).toLocaleDateString('hu-HU');

function store(k: string, v?: string): string | null {
  try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { /* */ }
  return null;
}

async function current(need: BetaScope): Promise<BetaResult | null> {
  const code = store(KEY_CODE); if (!code) return null;
  const now = Math.floor(Date.now() / 1000), seen = Number(store(KEY_SEEN) || 0);
  const r = await checkBetaCode(code, need, now, seen);
  if (r.ok) store(KEY_SEEN, String(Math.max(now, seen)));
  return r;
}

/** Az app indítása előtt: ha nincs érvényes kód, teljes képernyős kódkérő; csak érvényes kóddal tér vissza.
 *  Futás közben óránként újraellenőriz, és lejáratkor visszadob a kódkérőre. */
export async function betaGate(app: string, need: BetaScope = 'nyilvanos'): Promise<BetaInfo> {
  let r = await current(need);
  if (!r || !r.ok) r = { ok: true, info: await askCode(app, need, r) };
  setInterval(async () => { const x = await current(need); if (!x || !x.ok) location.reload(); }, 3600_000);
  return r.info;
}

function askCode(app: string, need: BetaScope, prev: BetaResult | null): Promise<BetaInfo> {
  return new Promise(resolve => {
    const wrap = document.createElement('div');
    wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-labelledby', 'betaTitle');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;background:#0f1513;color:#e6ece9;font:16px/1.5 system-ui,sans-serif';
    const box = document.createElement('div');
    box.style.cssText = 'max-width:520px;width:100%;background:#16211e;border:1px solid #2a3632;border-radius:14px;padding:22px';
    const h = document.createElement('h1'); h.id = 'betaTitle'; h.textContent = `🧪 ${app} – fejlesztői béta`; h.style.cssText = 'font-size:22px;margin:0 0 8px';
    const p = document.createElement('p'); p.style.margin = '0 0 12px';
    p.textContent = need === 'aero'
      ? 'Ez meghívásos béta. Írd be a meghívóval kapott béta-kódot.'
      : 'A béta díjmentes, 30 napig használható. A személyes béta-kódodat a moisend.eu ügyfélfiókodban kapod, a „Fejlesztői béta” résznél.';
    const en = document.createElement('p'); en.style.cssText = 'margin:0 0 12px;font-size:13px;color:#9fb0aa';
    en.textContent = 'Developer beta: free for 30 days. Get your personal beta code in your moisend.eu account.';
    const lab = document.createElement('label'); lab.htmlFor = 'betaCode'; lab.textContent = 'Béta-kód'; lab.style.cssText = 'display:block;font-weight:600;margin-bottom:4px';
    const ta = document.createElement('textarea'); ta.id = 'betaCode'; ta.rows = 3; ta.spellcheck = false; ta.autocomplete = 'off';
    ta.style.cssText = 'width:100%;box-sizing:border-box;font:13px ui-monospace,Consolas,monospace;padding:8px;border-radius:8px;border:1px solid #2a3632;background:#0f1513;color:#e6ece9;word-break:break-all';
    const err = document.createElement('p'); err.setAttribute('role', 'alert'); err.style.cssText = 'color:#ff9b8a;min-height:1.5em;margin:8px 0';
    if (prev && !prev.ok) err.textContent = MSG[prev.reason] + (prev.reason === 'expired' && prev.info ? ` (lejárt: ${fmt(prev.info.e)})` : '');
    const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;align-items:center';
    const ok = document.createElement('button'); ok.type = 'button'; ok.textContent = 'Kód megadása';
    ok.style.cssText = 'background:#5fc4ad;color:#0f1513;border:0;border-radius:8px;padding:10px 16px;font-weight:700;cursor:pointer;min-height:44px';
    const link = document.createElement('a'); link.href = BETA_SIGNUP_URL; link.target = '_blank'; link.rel = 'noopener'; link.textContent = 'Béta-kódot kérek (moisend.eu)';
    link.style.color = '#5fc4ad';
    row.append(ok, link);
    box.append(h, p, en, lab, ta, err, row); wrap.append(box); document.body.append(wrap); ta.focus();
    ok.addEventListener('click', async () => {
      const now = Math.floor(Date.now() / 1000), seen = Number(store(KEY_SEEN) || 0);
      const r = await checkBetaCode(ta.value, need, now, seen);
      if (!r.ok) { err.textContent = MSG[r.reason] + (r.reason === 'expired' && r.info ? ` (lejárt: ${fmt(r.info.e)})` : ''); return; }
      store(KEY_CODE, ta.value.trim().replace(/\s+/g, '')); store(KEY_SEEN, String(Math.max(now, seen)));
      wrap.remove(); resolve(r.info);
    });
  });
}
