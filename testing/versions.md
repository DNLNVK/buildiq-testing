# Testovací vydání BuildIQ

| Verze | Datum | Popis |
|---|---|---|
| `0.0.003tst` | 10. 12. 2026 | Schválený vizuál R4, lokální Geometrie a kubatury, oddělený motiv. Academy a legislativa odkazují do hlavní aplikace; Knihovna je plánovaná. |

Předchozí kandidát `0.0.002tst`: `84744d33bb6f5cdcdd82b4aab6fb53f4b861f649`. Výpočetní jádro K01 i uložené rozpracované výpočty jsou zachovány. Bez nové registrace service workeru a bez změn produkčního repozitáře.

| `0.0.005tst` | 10. 12. 2026 | K01: třísloupcové UI, dynamický geometrický náhled, schematický průhledný podíl odečtů, zachovaný posuvník rezervy. |
| `0.0.006tst` | 11. 12. 2026 | K01: pevný axonometrický náhled, stínování, kóty, ekvivalentní průhledný díl odečtů; odstraněno otáčení. |
| `0.0.007tst` | 11. 12. 2026 | K01: rozměrové výřezy v osách a/b/h, schematické rozmístění bez překrytí, samostatné znázornění neumístitelných odečtů; součet a výpočet beze změny. |
| `0.0.008tst` | 11. 12. 2026 | K01: součet délkových rozměrů odečtů po osách, schematické zmenšení a průhledný původní obrys; matematický součet ploch/objemů nezměněn. |

V 0.0.008tst jsou nulové rozměry u odečtů povoleny; hlavní tvar stále vyžaduje kladné rozměry. Náhled není výpočet čistého objemu.

| `0.0.009tst` | 11. 12. 2026 | Sloučení vizuálu geometrie s výpočty zemních prací; obnovení regresní ochrany. |
| `0.0.010tst` | 11. 12. 2026 | Zemní práce: šest dynamických axonometrických modelů, technický řez, kóty, barevná paleta zeminy; společný registr vývoje. Výpočetní jádro nezměněno. Issue #1. |

| `0.0.011tst` | 11. 12. 2026 | K01.5: dočasná relace, reset při opuštění, výpočtový list a tisk PDF se SVG. Issue #2. |
| `0.0.012tst` | 11. 12. 2026 | K01: UI-GEO-01, živé výchozí modely všech 16 tvarů, nezadané kóty bez hodnot, reakce na každý platný vstup; výpočty a dočasný list/PDF zachovány. Issue #3. |
| `0.0.013tst` | 11. 12. 2026 | K01: UI-GEO-02, technické kóty vně projekce, skutečné referenční body válce/kužele a zemních prací, vynášecí čáry, šikmé popisky a kontrola kolizí. Issue #4. |
| `0.0.014tst` | 11. 12. 2026 | K01: rozbalovací šipka a IQ hover odečtů; zemní práce – průhledný úsek podle součtu objemů v poměru k délce. Issue #5. |
| `0.0.015tst` | 11. 12. 2026 | K01: samostatné skicované SVG ikony režimů, IQ hover/focus a stabilní indikátor aktivní záložky; pravidlo dvou pokusů o GitHub přístup. Issue #6. |
| `0.0.016tst` | 11. 12. 2026 | K01: ikona bagru, UI-GEO-03 – poměrové výseče kruhových tvarů a výkopů; ostatní tvary včetně násypu odečítají po osách. Issue #7. |

| `0.0.017tst` | 11. 12. 2026 | K01.4: samostatné výpočtové jádro devíti betonových konstrukcí, volitelné bedněné plochy, samostatné odečty a rezerva. UI zatím nepřipojeno. Issue #8. |

| `0.0.018tst` | 11. 12. 2026 | K01.4: kvádr/krychle a obdélník/čtverec sjednoceny v UI včetně odečtů, volitelné povrchy těles a PDF. Issue #9. |

| `0.0.019tst` | 11. 12. 2026 | K01.4: odstraněny volitelné povrchy z UI a exportu; sjednocené tvary a výpočetní moduly zachovány. Issue #10. |

| `0.0.020tst` | 11. 12. 2026 | K01.10: sčítání geometrických tvarů, samostatné živé modely, výpočtový postup a PDF. Issue #12. |

| `0.0.021tst` | 11. 12. 2026 | K01: PDF – vstupy, výpočet a náhled každého tvaru pohromadě; souhrn na konci. Issue #13. |
| `0.0.022tst` | 11. 12. 2026 | K01: schválený PDF koncept B / BuildIQ Signature, samostatné proporcionální náhledy a číselné kóty, skutečný souhrn, světlý tisk, pravidlo druhého pokusu po prodlevě. Issue #14. |

| `0.0.023tst` | 11. 12. 2026 | K01: jednotné zobrazení výsledků na dvě desetinná místa v UI a Signature PDF, vstupy a aritmetika zachovány. Issue #15. |

| `0.0.024tst` | 11. 12. 2026 | K01.6: matematická a numerická kontrola, oprava tolerance úplného odečtu, audit. Issue #16. |

| `0.0.025tst` | 11. 12. 2026 | K01: UI-INT-01 – jednotný IQ hover/focus a rozbalovací šipky, klikatelné náhledy jednotlivých tvarů, přepínání hlavního modelu a editoru; celkový výpočet a PDF zachovány. 46 regresních scénářů a předchozí simulace editoru; živý prohlížeč neověřen. Issue #18 / PR #19. |
| `0.0.026tst` | 11. 12. 2026 | K01: UI-INT-02 – jeden editor, výměnný náhled bez duplicit, zelený rám hlavního tvaru, kompaktní přidávání tvarů a odečtů. Issue #20. |

| `0.0.027tst` | 11. 12. 2026 | K01: volitelné dílčí rezervy kladných tvarů, globální rezerva z čisté hodnoty včetně dílčích rezerv, UI/copy/PDF. Issue #21. |
| `0.0.028tst` | 11. 12. 2026 | K01: klikací textový přehled, názvy Přípočet/Odečet, neutrální select, jednotné jezdce rezerv; hodnoty položek včetně dílčí rezervy (bez celkové), zachování PDF. Issue #22. |
| `0.0.029tst` | 11. 12. 2026 | UI-NAV-01: společná horní navigace bez oříznutých názvů, responsivní mezery a typografie. Lokální Chromium: 15 šířek na izolované hlavičce. Issue #23. |

| `0.0.030tst` | 11. 12. 2026 | K01: malé nenulové hodnoty se nezobrazují jako nula, jednotně v UI a PDF. Issue #24. |
| `0.0.031tst` | 14. 12. 2026 | Academy: úplná lokální kopie v0.97.0 (609 otázek, 60 kapitol), Editorial UI, vyhledávání kapitol, oddělený profil, společná navigace. Issue #25. |
| `0.0.032tst` | 14. 12. 2026 | Academy: pravý studijní panel podle reference, kruhový postup, série dnů, rychlé odkazy, denní cíl, živá data bez změny výukových pravidel. Issue #26. |

| `0.0.033tst` | 14. 12. 2026 | K01: hlavní tvar samostatně, desktop přípočty a odečty ve sloupcích, mobil záložky s počty, znaménka vlevo. Issue #27. |
| `0.0.034tst` | 15. 12. 2026 | K01: odebrání přípočtu nebo odečtu přímo z přehledu tvarů při zachování zobrazení množství. Issue #28. |
