// Indítás: a telepített (Tauri) változat csak érvényes fejlesztői béta-kóddal indul (30 nap, moisend.eu-fiók).
// Böngészőben (pl. a weboldal bemutatója) nincs kódkérés; tesztelni a ?beta paraméterrel lehet.
import { betaGate } from './beta';
const installed = '__TAURI_INTERNALS__' in window || new URLSearchParams(location.search).has('beta');
(async () => { if (installed) await betaGate('ENRO', 'nyilvanos'); await import('./main'); })();
