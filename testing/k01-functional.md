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

## Uživatelský běh v Chrome – 14. 12. 2026

Protokol dodaný uživatelem: 2026-12-14T12:12:26.454Z, Windows 10 x64, Chrome 158.0.0.0. Aplikace 0.0.030tst (kontrola verze v obou rámcích prošla), testovací stránka z commitu 578efbfe09ed976f10cccbcde4a9c92688271dd6.

| Rozsah | OK | NOK |
|---|---:|---:|
| Regresní testy V8 (předchozí kontrola) | 106 | 0 |
| Skutečný Chrome, rámec 1280 px | 26 | 0 |
| Skutečný Chrome, rámec 390 px | 26 | 0 |
| Součet kontrol z různých běhů | 158 | 0 |

Oba rámce: inicializace a verze, šířka a přetečení, neplatné prázdné zadání, kvádr, živý model, dílčí rezerva, přičtený tvar a jediný editor, odečet 0,002 m³ v seznamu a kartě, nepřítomnost rezervy u odečtu, výběr hlavního tvaru, kumulace rezerv, uložení do listu, větší odečet, duplikace a odstranění, nezávislé uložené výpočty, příprava tiskového dokumentu a jeho obsah včetně SVG, plocha, zemní práce a řez, návrat do objemu, motiv a přetečení po naplnění editoru: vše OK.

Výsledek je uživatelský protokol, nikoli vlastní běh asistenta. Mobilní rámec není test Safari ani dotyku. Skutečné stránkování PDF, ovládání dotykem a kopírování aplikace zůstávají k ověření. K01.7 otevřena, K02 pozastavena. Bez změny běhového kódu či verze. #25 (Academy/UI) má vyhrazený rozsah; jeho soubory neměněny.
