# K01.7 – funkční kontrola (částečná)

Výchozí SHA 32e33af5705901fa8b48b90526a97c6b7e44499e, verze aplikace 0.0.024tst.

- 46 doplňkových testů ve V8 s importy simulovanými podle skutečných modulů; 40 prošlo, 6 selhalo pouze kvůli očekávání starého textu 1 m³ místo 1,00 m³.
- Aktualizováno očekávání earth-geometry.test.mjs. Opakováno všech 8 testů tohoto souboru: 8/8 OK. Ostatní 40 výsledků platí pro nezměněný aplikační kód (46 skupin celkem, nikoli jeden nový úplný běh).
- K01.6: dříve 42/42 skupin ve V8, aplikační kód se od té doby nezměnil.
- Statická kontrola 38 přímých odkazů na HTML ID: žádný chybějící.
- Lokální prostředí má Chromium a Playwright, ale přímý přístup ke GitHubu selhal na DNS; skutečný prohlížečový test dosud neproveden. Testy s jednoduchou simulací DOM nenahrazují prohlížeč, responzivitu ani PDF tisk.
- Bez změn běhového kódu či vizuálu. K01.7 zůstává otevřena, K02 pozastavena.

## 0.0.030tst – opakovaná kontrola (14. 12. 2026)

Výchozí SHA 16985bfd0aa82ba83952bfef36093a38c05b8fe8. Všech 16 testovacích souborů, dvě skupiny běhů ve V8 s importy simulovanými podle skutečných modulů: 62/62 a 44/44, celkem 106/106. Pokryty také dílčí rezervy, formát malých nenulových hodnot, výběr tvarů a nové UI logické funkce. Nejde o Node runner ani živý prohlížeč.

Přímé curl požadavky na github.com a dnlnvk.github.io opět skončily chybou DNS (6); pokus o alternativní stažení ZIP také neuspěl. Chromium/Playwright jsou lokálně dostupné, nikoli aktuální zdrojový strom. Přidána opt-in stránka testing/k01-browser.html pro kontrolu ve skutečném prohlížeči uživatele ve dvou šířkách. Syntaxe skriptu ověřena, skutečný běh dosud neproveden. Neaktivuje CI, nic neodesílá a skutečný tisk nespouští. Ruční kontrola dotyku, kopírování a PDF stránkování zůstává otevřená. K01.7 pokračuje; K02 pozastavena. Běhová verze beze změny.
