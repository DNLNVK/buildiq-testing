# Soukromá BuildIQ Academy

Tato větev připravuje přihlášení jediného vlastníka a úložiště pokroku.
Testy používají simulovaného poskytovatele přihlášení a simulovanou databázi.

- Cloudflare Worker ověřuje přístup ke všem souborům Academy i k API.
- Supabase Auth obsluhuje existující účet vlastníka. Veřejná registrace má být vypnutá.
- Přihlášení přijímá samostatné uživatelské jméno. Skutečný e-mail je uložený v konfiguraci Workeru.
- Cloudflare D1 ukládá profil. API vrátí konflikt, pokud se mezitím změnila verze uloženého profilu.

## Konfigurace testovacího nasazení

Připrav projekt Supabase s jediným uživatelem a vypni veřejnou registraci.
V Cloudflare vytvoř testovací D1 databázi a použij schéma ze `schema.sql`.
Nastav konfiguraci podle `wrangler.example.jsonc` a ulož hodnoty
`AUTH_URL`, `AUTH_PUBLIC_KEY`, `OWNER_ID`, `OWNER_USERNAME` a `OWNER_EMAIL` ve Workeru.
`OWNER_ID` je identifikátor uživatele Supabase. `AUTH_PUBLIC_KEY` je publishable klíč.

Adresář `site` je sestavená distribuce Academy se schválenými aktivy.
Před nasazením napoj ukládání a obnovu profilu v klientu na API. Zápis posílá
`{revision, progress}` metodou PUT na `/api/progress`. Při konfliktu musí klient
stáhnout aktuální revizi a změny sloučit před opakováním zápisu.
Přihlášení trvá po dobu platnosti přístupového tokenu, maximálně jednu hodinu.
Před soukromým používáním ověř přímé adresy statických souborů a stav veřejných kopií včetně zdrojových repozitářů.
