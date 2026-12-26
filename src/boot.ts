// Indítás. A 30 napos fejlesztői béta-kódot CSAK a hivatalos Moisend-telepítők kérik:
// a CI kiadási buildje VITE_MOISEND_BETA=1-gyel fordít. A forrásból saját maga fordított app kód nélkül fut.
// Böngészőben (pl. a weboldal bemutatója) sincs kódkérés; hivatalos buildben tesztelni a ?beta paraméterrel lehet.
import { betaGate } from './beta';
const official = (import.meta as unknown as { env: Record<string, string | undefined> }).env.VITE_MOISEND_BETA === '1';
const installed = '__TAURI_INTERNALS__' in window || new URLSearchParams(location.search).has('beta');
(async () => { if (official && installed) await betaGate('ENRO'); await import('./main'); })();
