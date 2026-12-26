# ENRO telepítése (fejlesztői béta, v0.2.0)

A telepítők a GitHubon, a **Releases** alatt vannak: https://github.com/Labzo/ENRO/releases (az „ENRO … (fejlesztői béta)” kiadás). A béta nincs digitálisan aláírva, a rendszer figyelmeztethet.

## Windows 10/11
1. Töltsd le: `ENRO_0.2.0_x64-setup.exe` (vagy `ENRO_0.2.0_x64_hu-HU.msi`).
2. SmartScreen-figyelmeztetésnél: **További információ → Futtatás mindenképp**.
3. Indítás: Start menü → **ENRO**.

## Android (telefon, tablet; arm64, Android 7 vagy újabb)
1. Töltsd le a telefonra: `ENRO_0.2.0_android-arm64.apk`.
2. Nyisd meg. Ha a telefon rákérdez, engedélyezd a böngészőnek az **ismeretlen forrásból való telepítést**.
3. Play Protect-figyelmeztetésnél: **Telepítés mindenképp**.

## Ubuntu / Moisend Zygota (x86-64)
```
sudo apt install ./ENRO_0.2.0_amd64.deb
```
vagy telepítés nélkül: `chmod +x ENRO_0.2.0_amd64.AppImage && ./ENRO_0.2.0_amd64.AppImage`

## Fedora
```
sudo dnf install ./ENRO-0.2.0-1.x86_64.rpm
```

## Böngészőben, telepítés nélkül
`npm ci`, majd `npm run dev`, és nyisd meg: http://localhost:5173

Az ENRO nem kér fiókot, és a játékállás a gépen marad.

## Béta-kód (első indítás)
Első indításkor az app béta-kódot kér. Díjmentesen kapod: lépj be a https://moisend.eu/fiok/ oldalon (vagy regisztrálj), és a „Fejlesztői béta” résznél kattints a „Jelentkezem” gombra. Másold be a kódot, és kattints a „Kód megadása” gombra. A kód 30 napig érvényes, internet nélkül is működik.

A béta-kódot csak a hivatalos Moisend-telepítők kérik. Ha a nyílt forráskódból saját magad fordítod az appot (npm run tauri build), az kód nélkül, korlátlanul fut.
